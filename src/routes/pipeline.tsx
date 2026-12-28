import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHead } from "@/components/shell";
import { horizonLabel, pipeline } from "@/lib/data";

export const Route = createFileRoute("/pipeline")({ component: PipelinePage });

function PipelinePage() {
  return (
    <AppShell>
      <PageHead
        kicker="Volume III"
        title="What is actually in humans."
        lede="These are programs with protocols, phases, and reported clinical outcomes. The August 2026 map is a baseline; each reviewed row carries its own date and sources."
      />

      <ol className="relative ml-3 space-y-4 border-l border-border pb-12 sm:ml-4">
        {pipeline.map((item) => (
          <li key={item.id} className="pl-8 sm:pl-10">
            <span className="absolute -left-[5px] mt-6 size-2.5 rounded-full bg-fg" />
            <article className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-xs text-faint">
                  {item.year} · {item.phase}
                </p>
                <p className="text-xs text-muted">
                  {horizonLabel(item.horizon)} · {item.status ?? item.statusLabel ?? "unverified"}
                </p>
              </div>
              <h2 className="mt-2 font-display text-2xl tracking-tight">{item.name}</h2>
              <p className="text-sm text-muted">{item.org}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted">{item.mechanism}</p>
              <p className="mt-3 text-sm leading-relaxed text-fg">{item.signal}</p>
              <p className="mt-3 text-sm leading-relaxed text-faint">{item.why}</p>
              {item.milestones?.map((milestone) => (
                <p
                  key={`${milestone.study}-${milestone.sourceDate}`}
                  className="mt-2 text-xs leading-relaxed text-faint"
                >
                  Study {milestone.study}: {milestone.status} · source update {milestone.sourceDate} · {milestone.outcome}
                </p>
              ))}
              <div className="mt-3 text-xs leading-relaxed text-faint">
                {item.review ? (
                  <>
                    Reviewed on {item.review.date} · Sources:{" "}
                    {item.review.sources.map((source, index) => (
                      <span key={source.url}>
                        {index > 0 ? ", " : ""}
                        <a
                          href={source.url}
                          className="underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {source.label}
                          {source.sourceDate ? ` (${source.sourceDate})` : ""}
                        </a>
                      </span>
                    ))}
                    {item.registryIds?.length ? (
                      <span>
                        {" "}
                        · Registry:{" "}
                        {item.registryIds.map((trial, index) => (
                          <span key={trial.id}>
                            {index > 0 ? ", " : ""}
                            <a
                              href={trial.url}
                              className="underline"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Study {trial.study} ({trial.id})
                            </a>
                          </span>
                        ))}
                      </span>
                    ) : null}
                    {item.sourceStatus ? <span> · {item.sourceStatus}</span> : null}
                  </>
                ) : (
                  <span>Unverified · no linked source or review date is attached to this record.</span>
                )}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </AppShell>
  );
}
