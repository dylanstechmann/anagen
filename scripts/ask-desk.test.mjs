import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  DEFAULT_XAI_MODEL,
  SYSTEM,
  checkDeskAccess,
  createRateLimiter,
  isLoopbackHost,
  isLoopbackIp,
  resolveModel,
  runAskDesk,
  validateAskPrompt,
} from "../src/lib/ask-desk-core.mjs";

const root = process.cwd();

test("validateAskPrompt enforces non-empty trimmed 8..500 character bounds", () => {
  assert.throws(() => validateAskPrompt(null), /Ask a fuller question/);
  assert.throws(() => validateAskPrompt({}), /Ask a fuller question/);
  assert.throws(() => validateAskPrompt({ prompt: 123 }), /Ask a fuller question/);
  assert.throws(() => validateAskPrompt({ prompt: "   too   " }), /Ask a fuller question/);
  assert.throws(() => validateAskPrompt({ prompt: "x".repeat(501) }), /under 500 characters/);

  assert.deepEqual(validateAskPrompt({ prompt: "  Why does DHT spare the occipital donor?  " }), {
    prompt: "Why does DHT spare the occipital donor?",
  });
});

test("checkDeskAccess enforces loopback TCP peer IP + Host, blocks Host-header spoofing, and supports ASK_DESK_ENABLED opt-in", () => {
  for (const ip of ["127.0.0.1", "::1", "::ffff:127.0.0.1"]) {
    assert.equal(isLoopbackIp(ip), true, `expected loopback IP for ${ip}`);
  }
  for (const badIp of [null, undefined, "", "203.0.113.9", "10.0.0.5", "192.168.1.10"]) {
    assert.equal(isLoopbackIp(badIp), false, `expected non-loopback IP for ${String(badIp)}`);
  }

  for (const host of [
    "localhost",
    "localhost:8080",
    "127.0.0.1",
    "127.0.0.1:3000",
    "::1",
    "[::1]",
    "[::1]:8080",
  ]) {
    assert.equal(isLoopbackHost(host), true, `expected loopback host for ${host}`);
    // Local dev with default empty env ({}) + loopback peerIp is allowed
    assert.equal(checkDeskAccess({ host, peerIp: "127.0.0.1", env: {} }).allowed, true);
    assert.equal(
      checkDeskAccess({ host, peerIp: "::1", env: { NODE_ENV: "development" } }).allowed,
      true,
    );
    // Spoofed Host: localhost from remote peer IP or missing peer IP MUST fail closed with enum reasons
    const remoteSpoof = checkDeskAccess({
      host,
      peerIp: "203.0.113.9",
      env: { NODE_ENV: "development" },
    });
    assert.equal(remoteSpoof.allowed, false);
    assert.equal(remoteSpoof.reason, "non_loopback_peer");

    const missingPeer = checkDeskAccess({ host, env: { NODE_ENV: "development" } });
    assert.equal(missingPeer.allowed, false);
    assert.equal(missingPeer.reason, "missing_peer_ip");

    // Production blocks loopback unless explicitly opted in
    const prodBlocked = checkDeskAccess({
      host,
      peerIp: "127.0.0.1",
      env: { NODE_ENV: "production" },
    });
    assert.equal(prodBlocked.allowed, false);
    assert.equal(prodBlocked.reason, "production_disabled");
    // ASK_DESK_ENABLED trims & ignores case for "true", rejects "1"/"false"
    assert.equal(
      checkDeskAccess({
        host,
        peerIp: "203.0.113.9",
        env: { NODE_ENV: "production", ASK_DESK_ENABLED: " TRUE " },
      }).allowed,
      true,
    );
    assert.equal(
      checkDeskAccess({
        host,
        peerIp: "203.0.113.9",
        env: { NODE_ENV: "production", ASK_DESK_ENABLED: "1" },
      }).allowed,
      false,
    );
    assert.equal(
      checkDeskAccess({
        host,
        peerIp: "203.0.113.9",
        env: { NODE_ENV: "production", ASK_DESK_ENABLED: "false" },
      }).allowed,
      false,
    );
  }

  for (const badHost of [
    null,
    undefined,
    "",
    "example.com",
    "127.0.0.1.evil.com",
    "user@localhost",
    "localhost/path",
    "localhost:bad",
  ]) {
    assert.equal(isLoopbackHost(badHost), false, `expected non-loopback for ${String(badHost)}`);
    assert.equal(
      checkDeskAccess({ host: badHost, peerIp: "127.0.0.1", env: { NODE_ENV: "development" } })
        .allowed,
      false,
    );
  }

  const askDeskTs = readFileSync(join(root, "src/lib/ask-desk.ts"), "utf8");
  assert.match(askDeskTs, /await import\(\s*"@tanstack\/react-start\/server"\s*,?\s*\)/);
  assert.match(askDeskTs, /getRequestHost\(\{\s*xForwardedHost:\s*false\s*\}\)/);
  assert.match(askDeskTs, /getRequestIP\(\{\s*xForwardedFor:\s*false\s*\}\)/);
  assert.match(askDeskTs, /getRequest\(\)\.signal/);
});

test("createRateLimiter enforces sliding window, max concurrency limits, and explicit denial reasons", () => {
  let nowMs = 1_000;
  const limiter = createRateLimiter({
    maxRequests: 3,
    windowMs: 10_000,
    maxConcurrent: 2,
    now: () => nowMs,
  });

  const s1 = limiter.tryAcquire();
  assert.equal(s1.allowed, true);
  const s2 = limiter.tryAcquire();
  assert.equal(s2.allowed, true);

  const concBlocked = limiter.tryAcquire();
  assert.deepEqual(concBlocked, { allowed: false, reason: "concurrency_limit" });

  // Release idempotently
  s1.release();
  s1.release();
  const s3 = limiter.tryAcquire();
  assert.equal(s3.allowed, true);
  s2.release();
  s3.release();

  const rateBlocked = limiter.tryAcquire();
  assert.deepEqual(rateBlocked, { allowed: false, reason: "rate_limit" });

  nowMs += 10_000;
  const s4 = limiter.tryAcquire();
  assert.equal(s4.allowed, true);
  s4.release();

  // Per-key partitioning prevents one peerIp from starving another, and bounds stored keys
  const perIpLimiter = createRateLimiter({
    maxRequests: 1,
    windowMs: 60_000,
    maxConcurrent: 1,
    maxKeys: 2,
    now: () => nowMs,
  });
  const a1 = perIpLimiter.tryAcquire("198.51.100.1");
  assert.equal(a1.allowed, true);
  assert.deepEqual(perIpLimiter.tryAcquire("198.51.100.1"), {
    allowed: false,
    reason: "concurrency_limit",
  });
  const b1 = perIpLimiter.tryAcquire("198.51.100.2");
  assert.equal(b1.allowed, true);
  a1.release();
  b1.release();
  // Third key triggers bounded LRU eviction: oldest key (198.51.100.1) is evicted,
  // while more recent key (198.51.100.2) remains rate-limited.
  const c1 = perIpLimiter.tryAcquire("198.51.100.3");
  assert.equal(c1.allowed, true);
  c1.release();
  assert.deepEqual(perIpLimiter.tryAcquire("198.51.100.2"), {
    allowed: false,
    reason: "rate_limit",
  });
  const aAfterEvict = perIpLimiter.tryAcquire("198.51.100.1");
  assert.equal(aAfterEvict.allowed, true, "oldest key should have been evicted by maxKeys LRU");
  aAfterEvict.release();
});

test("resolveModel uses XAI_MODEL env override and defaults to current model", () => {
  assert.equal(resolveModel({}), DEFAULT_XAI_MODEL);
  assert.equal(resolveModel({ XAI_MODEL: "   " }), DEFAULT_XAI_MODEL);
  assert.equal(resolveModel({ XAI_MODEL: " grok-4.9-test " }), "grok-4.9-test");
});

test("runAskDesk enforces access, logging, timeouts, structured errors, and concurrency slot release on failure", async () => {
  const secretKey = "xai-fake-secret-test-token-987654";
  const secretPrompt = "Sensitive patient-like prompt question about PP405";
  const logs = [];
  const logger = {
    error: (prefix, payload) => logs.push({ level: "error", prefix, payload }),
    warn: (prefix, payload) => logs.push({ level: "warn", prefix, payload }),
  };

  // 1. Remote peer IP spoofing Host: localhost does not call fetch
  let fetchCalled = false;
  const denied = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost:8080",
    peerIp: "203.0.113.5",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () => {
      fetchCalled = true;
      throw new Error("should not run");
    },
  });
  assert.equal(denied.ok, false);
  assert.match(denied.error, /disabled/);
  assert.equal(logs[0].payload.event, "access_denied");
  assert.equal(logs[0].payload.reason, "non_loopback_peer");
  assert.equal(JSON.stringify(logs).includes("203.0.113.5"), false);
  assert.equal(fetchCalled, false);

  // 2. Missing API key logs warning and returns offline without calling fetch
  logs.length = 0;
  const offline = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost:8080",
    peerIp: "127.0.0.1",
    env: {},
    logger,
    fetchImpl: async () => {
      fetchCalled = true;
      throw new Error("should not run");
    },
  });
  assert.equal(offline.ok, false);
  assert.match(offline.error, /offline/);
  assert.equal(fetchCalled, false);
  assert.equal(logs[0].payload.event, "missing_api_key");

  // 3. Successful call passes AbortSignal, Bearer auth, and XAI_MODEL override
  let capturedInit = null;
  let capturedUrl = null;
  const success = await runAskDesk({
    prompt: secretPrompt,
    host: "127.0.0.1:8080",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey, XAI_MODEL: "grok-test-override" },
    logger,
    fetchImpl: async (url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return new Response(
        JSON.stringify({ choices: [{ message: { content: "  Answer text.  " } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    },
  });
  assert.deepEqual(success, { ok: true, text: "Answer text." });
  assert.equal(capturedUrl, "https://api.x.ai/v1/chat/completions");
  assert.ok(capturedInit.signal instanceof AbortSignal);
  assert.equal(capturedInit.headers.Authorization, `Bearer ${secretKey}`);
  assert.equal(JSON.parse(capturedInit.body).model, "grok-test-override");

  // 4. TimeoutError & non-timeout network TypeError (with cause.code) + slot release on throw
  logs.length = 0;
  const singleSlotLimiter = createRateLimiter({ maxRequests: 10, maxConcurrent: 1 });
  const timedOut = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    rateLimiter: singleSlotLimiter,
    logger,
    fetchImpl: async () => {
      const err = new Error("timed out");
      err.name = "TimeoutError";
      throw err;
    },
  });
  assert.equal(timedOut.ok, false);
  assert.match(timedOut.error, /timed out/i);
  assert.equal(logs[0].payload.event, "upstream_request_failed");
  assert.equal(logs[0].payload.code, "TimeoutError");
  assert.equal(typeof logs[0].payload.durationMs, "number");
  assert.equal(typeof logs[0].payload.timeoutMs, "number");

  // Slot MUST have been released after rejecting fetchImpl above
  logs.length = 0;
  const netFail = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    rateLimiter: singleSlotLimiter,
    logger,
    fetchImpl: async () => {
      const err = new TypeError("fetch failed");
      err.cause = { code: "ENOTFOUND" };
      throw err;
    },
  });
  assert.equal(netFail.ok, false);
  assert.match(netFail.error, /could not reach/);
  assert.equal(logs[0].payload.causeCode, "ENOTFOUND");

  // 5. Invalid JSON emits distinct upstream_invalid_json; mid-body AbortError reports timeout
  logs.length = 0;
  const badJson = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () =>
      new Response("not-json{", {
        status: 200,
        headers: { "content-type": "text/html", "x-request-id": "req-123" },
      }),
  });
  assert.equal(badJson.ok, false);
  assert.match(badJson.error, /unreadable response/);
  assert.equal(logs[0].payload.event, "upstream_invalid_json");
  assert.equal(logs[0].payload.requestId, "req-123");

  logs.length = 0;
  const streamAbort = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      headers: new Headers(),
      async json() {
        const err = new Error("aborted mid-body");
        err.name = "AbortError";
        throw err;
      },
    }),
  });
  assert.equal(streamAbort.ok, false);
  assert.match(streamAbort.error, /timed out/i);

  // 6. !res.ok logs only structured allowlisted fields (never echoing user prompt or API keys)
  logs.length = 0;
  const httpErr = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          error: {
            type: "rate_limit_error",
            code: "too_many_requests",
            message: `Rejected ${secretPrompt} Bearer ${secretKey}`,
          },
        }),
        { status: 429, headers: { "x-request-id": "req-429", "retry-after": "30" } },
      ),
  });
  assert.equal(httpErr.ok, false);
  assert.equal(logs.length, 1);
  assert.equal(logs[0].payload.event, "upstream_http_error");
  assert.equal(logs[0].payload.status, 429);
  assert.equal(logs[0].payload.upstreamType, "rate_limit_error");
  assert.equal(logs[0].payload.upstreamCode, "too_many_requests");
  assert.equal(logs[0].payload.requestId, "req-429");
  assert.equal(logs[0].payload.retryAfter, "30");
  assert.equal(JSON.stringify(logs).includes(secretKey), false);
  assert.equal(JSON.stringify(logs).includes(secretPrompt), false);

  // 6b. Hostile/oversized/secret-bearing headers & error fields sanitize to null; HTTP-date Retry-After,
  // problem+json contentType, numeric error.code, top-level xAI { code, error }, and >8 KiB stream cap + cancel
  logs.length = 0;
  const hostileErr = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          error: {
            type: `bad type\n${secretKey}`,
            code: 429,
          },
        }),
        {
          status: 503,
          headers: {
            "content-type": "application/problem+json; charset=utf-8",
            "x-request-id": `req ${secretKey} with spaces`,
            "retry-after": "Wed, 21 Oct 2026 07:28:00 GMT",
          },
        },
      ),
  });
  assert.equal(hostileErr.ok, false);
  assert.equal(logs[0].payload.contentType, "application/problem+json");
  assert.equal(logs[0].payload.upstreamType, null);
  assert.equal(logs[0].payload.upstreamCode, "429");
  assert.equal(logs[0].payload.requestId, null);
  assert.equal(logs[0].payload.retryAfter, "2026-10-21T07:28:00.000Z");
  assert.equal(JSON.stringify(logs).includes(secretKey), false);

  // Top-level xAI { code, error } JSON format
  logs.length = 0;
  await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({ code: "Client specified an invalid argument", error: secretPrompt }),
        {
          status: 400,
        },
      ),
  });
  assert.equal(logs[0].payload.upstreamCode, null);
  assert.equal(JSON.stringify(logs).includes(secretPrompt), false);

  logs.length = 0;
  await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () =>
      new Response(JSON.stringify({ code: "invalid_argument", error: secretPrompt }), {
        status: 400,
      }),
  });
  assert.equal(logs[0].payload.upstreamCode, "invalid_argument");
  assert.equal(JSON.stringify(logs).includes(secretPrompt), false);

  // Oversized streaming >8 KiB error body stops at 8 KiB and cancels reader
  logs.length = 0;
  let chunksRead = 0;
  let cancelled = false;
  const bigChunk = new Uint8Array(4096).fill(65);
  const bigStream = new ReadableStream({
    pull(controller) {
      chunksRead += 1;
      if (chunksRead <= 10) controller.enqueue(bigChunk);
      else controller.close();
    },
    cancel() {
      cancelled = true;
    },
  });
  await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () =>
      new Response(bigStream, { status: 502, headers: { "content-type": "text/html" } }),
  });
  assert.equal(cancelled, true, "oversized upstream error stream must be cancelled");
  assert.ok(chunksRead <= 3, `expected bounded reads (<=3 chunks), got ${chunksRead}`);
  assert.equal(logs[0].payload.contentType, "text/html");

  // Mid-body socket reset in res.json() logs upstream_request_failed with causeCode (not upstream_invalid_json)
  logs.length = 0;
  const midBodyReset = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      headers: new Headers({ "x-request-id": "req-reset" }),
      async json() {
        const err = new TypeError("terminated");
        err.cause = { code: "UND_ERR_SOCKET" };
        throw err;
      },
    }),
  });
  assert.equal(midBodyReset.ok, false);
  assert.match(midBodyReset.error, /could not reach/);
  assert.equal(logs[0].payload.event, "upstream_request_failed");
  assert.equal(logs[0].payload.causeCode, "UND_ERR_SOCKET");

  // Caller disconnect AbortSignal aborts upstream fetch and releases concurrency slot immediately
  logs.length = 0;
  const abortController = new AbortController();
  const abortSlotLimiter = createRateLimiter({ maxRequests: 10, maxConcurrent: 1 });
  let upstreamAborted = false;
  const abortedCall = runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    rateLimiter: abortSlotLimiter,
    logger,
    signal: abortController.signal,
    fetchImpl: (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener("abort", () => {
          upstreamAborted = true;
          const err = new Error("aborted");
          err.name = "AbortError";
          reject(err);
        });
      }),
  });
  abortController.abort("client-gone");
  const abortedRes = await abortedCall;
  assert.equal(abortedRes.ok, false);
  assert.equal(upstreamAborted, true);
  assert.equal(logs[0].payload.event, "upstream_request_aborted");
  const reacquired = abortSlotLimiter.tryAcquire("127.0.0.1");
  assert.equal(reacquired.allowed, true, "concurrency slot must be released after caller abort");
  reacquired.release();

  // Pre-aborted signal short-circuits before consuming rate-limit budget or calling fetchImpl
  logs.length = 0;
  const preAborted = new AbortController();
  preAborted.abort("already-gone");
  const budgetLimiter = createRateLimiter({ maxRequests: 1, maxConcurrent: 1 });
  let preAbortFetchCalled = false;
  const preAbortRes = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    rateLimiter: budgetLimiter,
    logger,
    signal: preAborted.signal,
    fetchImpl: async () => {
      preAbortFetchCalled = true;
      throw new Error("should not call fetch");
    },
  });
  assert.deepEqual(preAbortRes, { ok: false, error: "Request cancelled." });
  assert.equal(preAbortFetchCalled, false);
  assert.equal(logs[0].payload.event, "upstream_request_aborted");
  const budgetAfterPreAbort = budgetLimiter.tryAcquire("127.0.0.1");
  assert.equal(
    budgetAfterPreAbort.allowed,
    true,
    "pre-aborted request must not consume rate-limit slot",
  );
  budgetAfterPreAbort.release();

  // Mid-body caller abort inside res.json() logs upstream_request_aborted (not timeout)
  logs.length = 0;
  const midBodyAbort = new AbortController();
  const midBodyRes = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    signal: midBodyAbort.signal,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      headers: new Headers({ "x-request-id": "req-mid-abort" }),
      async json() {
        midBodyAbort.abort("navigated-away");
        const err = new Error("aborted");
        err.name = "AbortError";
        throw err;
      },
    }),
  });
  assert.deepEqual(midBodyRes, { ok: false, error: "Request cancelled." });
  assert.equal(logs[0].payload.event, "upstream_request_aborted");

  // 7. Empty reply logs structured upstream_empty_reply
  logs.length = 0;
  const emptyReply = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    logger,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({ choices: [{ finish_reason: "length", message: { content: "   " } }] }),
        { status: 200, headers: { "x-request-id": "req-empty" } },
      ),
  });
  assert.deepEqual(emptyReply, { ok: false, error: "Empty reply." });
  assert.equal(logs[0].payload.event, "upstream_empty_reply");
  assert.equal(logs[0].payload.finishReason, "length");
  assert.equal(logs[0].payload.requestId, "req-empty");

  // 8. Concurrent throttling via runAskDesk logs rate_limited with concurrency_limit reason
  logs.length = 0;
  const sharedLimiter = createRateLimiter({ maxRequests: 10, maxConcurrent: 1 });
  let releaseFirst;
  const firstInFlight = runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    rateLimiter: sharedLimiter,
    logger,
    fetchImpl: () =>
      new Promise((resolve) => {
        releaseFirst = () =>
          resolve(
            new Response(JSON.stringify({ choices: [{ message: { content: "done" } }] }), {
              status: 200,
            }),
          );
      }),
  });
  const throttled = await runAskDesk({
    prompt: secretPrompt,
    host: "localhost",
    peerIp: "127.0.0.1",
    env: { XAI_API_KEY: secretKey },
    rateLimiter: sharedLimiter,
    logger,
    fetchImpl: async () => {
      throw new Error("should be throttled");
    },
  });
  assert.equal(throttled.ok, false);
  assert.match(throttled.error, /Too many questions/);
  assert.equal(logs[0].payload.event, "rate_limited");
  assert.equal(logs[0].payload.reason, "concurrency_limit");
  releaseFirst();
  assert.deepEqual(await firstInFlight, { ok: true, text: "done" });
});

test("SYSTEM prompt dynamically includes canonical trial/program dates and reconciled facts", () => {
  for (const token of [
    "NCT05910450",
    "NCT05914805",
    "NCT07819435",
    "NCT06972264",
    "NCT06527365",
    "NCT07146022",
    "Study 207 had no placebo group",
    "NCT06118866",
    "NCT07317544",
    "ABS-201",
    "NCT06622824",
    "acceptance is not approval",
    "NCT06692465",
    "NCT07327359",
    "No human hair-count result has been reported",
    "NCT05802173",
    "enrolled its first participant in June 2026",
    "519 men",
    "deuruxolitinib",
    "Upadacitinib is approved for it in the EU",
    "short of the 50% it planned for",
    "cementum",
    "NCT07302581",
    "NCT07618195",
    "NCT03491267",
    "enrollment closed",
    "no confirmed first-in-human date",
    "hair records reviewed through 2027-01-02",
    "tooth records reviewed through 2027-01-02",
    "NCT01226459",
    "NDA 020788",
    "NCT07273799",
    "NCT07580521",
    "4,000–6,500",
    "NCT00734708",
    "REGROTH Dental Kit",
    "1.34 mm",
    "95.2%",
    "19.53%",
    "February 2027",
    "Periotest",
    "agent-run public-dataset reanalysis; not clinical proof",
    "GSE212301",
    "scalp-marker-check",
    "GSE129611",
    "GSE327337",
    "pdl-markers.json",
    "62,409 QC cells",
    "43,167 cells",
    "PDL fibroblasts (8,462 cells)",
    "POSTN, COL1A1, COL3A1, and CTSK",
    "PTGS2 peaks in the Pressure day 3 library",
    "n = 1 library with no donor IDs",
    "GSE184749",
    "AMP-303",
    "ET-02",
    "Wound-induced hair follicle neogenesis (WIHN)",
    "Autologous dermal sheath cup cell therapy (S-DSC)",
    "NCT01286649",
    "Orthodontic tooth movement and retention",
    "47 retention RCTs",
    "+16.80 hairs/cm²",
    "+11.94 hairs/cm²",
    "no sexual adverse events observed",
  ]) {
    assert.ok(SYSTEM.includes(token), `SYSTEM prompt missing ${token}`);
  }
  assert.equal(SYSTEM.includes("aimed late 2026"), false);
  assert.equal(SYSTEM.includes("aimed around late 2026"), false);
});
