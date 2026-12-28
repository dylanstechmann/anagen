import { createServerFn } from "@tanstack/react-start";
import { createRateLimiter, runAskDesk, validateAskPrompt } from "./ask-desk-core.mjs";

const deskRateLimiter = createRateLimiter();

export const askDesk = createServerFn({ method: "POST" })
  .validator((input: unknown) => validateAskPrompt(input))
  .handler(async ({ data }) => {
    const { getRequest, getRequestHost, getRequestIP } = await import(
      "@tanstack/react-start/server"
    );
    const host = getRequestHost({ xForwardedHost: false });
    const peerIp = getRequestIP({ xForwardedFor: false });
    const signal = getRequest().signal;
    return runAskDesk({
      prompt: data.prompt,
      host,
      peerIp,
      env: process.env,
      rateLimiter: deskRateLimiter,
      signal,
    });
  });
