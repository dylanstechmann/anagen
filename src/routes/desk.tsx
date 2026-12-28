import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AppShell, PageHead } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { askDesk } from "@/lib/ask-desk";
import { deskPrompts } from "@/lib/data";
import { toothDeskPrompts } from "@/lib/tooth-data";

export const Route = createFileRoute("/desk")({
  validateSearch: (search: Record<string, unknown>): { organ?: "hair" | "tooth" } => ({
    organ:
      search.organ === "tooth"
        ? "tooth"
        : search.organ === "hair"
          ? "hair"
          : undefined,
  }),
  component: DeskPage,
});

const CLIENT_TIMEOUT_MS = 20_000;

function DeskPage() {
  const { organ } = Route.useSearch();
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort("unmount");
    };
  }, []);

  async function submit(next?: string) {
    const q = (next ?? prompt).trim();
    if (q.length < 8 || pending || inFlightRef.current) return;
    inFlightRef.current = true;
    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const timer = window.setTimeout(() => {
      timedOut = true;
      controller.abort("timeout");
    }, CLIENT_TIMEOUT_MS);

    setPending(true);
    setError(null);
    setAnswer(null);
    setPrompt(q);
    try {
      const res = await askDesk({ data: { prompt: q }, signal: controller.signal });
      if (!mountedRef.current) return;
      if (res.ok) setAnswer(res.text);
      else setError(res.error);
    } catch {
      if (!mountedRef.current) return;
      setError(
        timedOut
          ? "The desk timed out waiting for a response. Try again."
          : "The desk did not answer. Try again.",
      );
    } finally {
      window.clearTimeout(timer);
      if (abortRef.current === controller) abortRef.current = null;
      inFlightRef.current = false;
      if (mountedRef.current) setPending(false);
    }
  }

  return (
    <AppShell organ={organ ?? "hair"}>
      <PageHead
        kicker="Desk"
        title="Ask a precise question."
        lede="Hair or tooth. One question at a time. The desk is a research assistant, not a clinic."
      />

      <div className="pb-12">
        <p className="text-xs uppercase tracking-widest text-faint">Hair</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {deskPrompts.map((p) => (
            <PromptChip
              key={p}
              p={p}
              disabled={pending}
              onClick={() => void submit(p)}
            />
          ))}
        </div>
        <p className="mt-5 text-xs uppercase tracking-widest text-faint">Tooth</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {toothDeskPrompts.map((p) => (
            <PromptChip
              key={p}
              p={p}
              disabled={pending}
              onClick={() => void submit(p)}
            />
          ))}
        </div>

        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label htmlFor="q" className="text-sm text-muted">
            Question
          </label>
          <textarea
            id="q"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            maxLength={500}
            aria-describedby="q-hint"
            placeholder="e.g. After thermal necrosis of the ridge, what has to happen before a tooth germ can erupt?"
            className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-base text-fg placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <p id="q-hint" className="text-xs text-faint">
              Min 8 characters · {prompt.length}/500
            </p>
            <Button type="submit" disabled={pending || prompt.trim().length < 8}>
              {pending ? "Reading…" : "Ask the desk"}
            </Button>
          </div>
        </form>

        {error ? (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-muted"
          >
            {error}
          </p>
        ) : null}

        <div aria-live="polite" className="mt-6">
          {pending ? (
            <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-muted">
              Reading your question…
            </p>
          ) : answer ? (
            <article className="whitespace-pre-wrap rounded-2xl border border-border bg-surface p-5 text-sm leading-relaxed text-fg sm:p-7">
              {answer}
            </article>
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}

function PromptChip({
  p,
  disabled,
  onClick,
}: {
  p: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="min-h-10 rounded-full border border-border px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-raised hover:text-fg disabled:cursor-not-allowed disabled:opacity-50"
    >
      {p}
    </button>
  );
}
