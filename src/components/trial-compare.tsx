import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, ExternalLink, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatCompareStatus,
  resolveCompareSelection,
  safeHttpsUrl,
  swapSelection,
  type CompareItem,
  type CompareOrgan,
  type ComparePreset,
} from "@/lib/compare-data";
import { cn } from "@/lib/utils";

type TrialCompareProps = {
  organ: CompareOrgan;
  items: readonly CompareItem[];
  presets: readonly ComparePreset[];
  selectedA?: string;
  selectedB?: string;
  onSelectPair: (a: string, b: string) => void;
};

export function TrialCompare({
  organ,
  items,
  presets,
  selectedA,
  selectedB,
  onSelectPair,
}: TrialCompareProps) {
  const selection = resolveCompareSelection(items, presets, selectedA, selectedB);
  const presetsStripRef = useRef<HTMLDivElement | null>(null);
  const [stripFade, setStripFade] = useState(false);

  useEffect(() => {
    const node = presetsStripRef.current;
    if (!node) return;
    const syncFade = () => {
      const hasOverflow = node.scrollWidth > node.clientWidth + 2;
      const atEnd = !hasOverflow || node.scrollLeft + node.clientWidth >= node.scrollWidth - 4;
      setStripFade(hasOverflow && !atEnd);
    };
    syncFade();
    node.addEventListener("scroll", syncFade, { passive: true });
    window.addEventListener("resize", syncFade);
    return () => {
      node.removeEventListener("scroll", syncFade);
      window.removeEventListener("resize", syncFade);
    };
  }, [presets.length]);

  const selectAId = `${organ}-compare-select-a`;
  const selectBId = `${organ}-compare-select-b`;
  const defaultPreset = presets[0];

  function handleSwap() {
    const swapped = swapSelection({ a: selection.a, b: selection.b });
    onSelectPair(swapped.a, swapped.b);
  }

  return (
    <section
      aria-label={`${organ === "tooth" ? "Tooth" : "Hair"} side-by-side comparison`}
      className="pb-14"
    >
      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
        {presets.length > 0 ? (
          <div className="mb-4 sm:mb-5">
            <div className="relative">
              <div
                ref={presetsStripRef}
                role="group"
                aria-label="Quick comparison pairs"
                className="scroll-hide flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
              >
                <span className="shrink-0 pr-1 font-mono text-[11px] uppercase tracking-wider text-faint">
                  Quick pairs
                </span>
                {presets.map((preset) => {
                  const isActive = selection.activePreset?.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSelectPair(preset.a, preset.b)}
                      className={cn(
                        "inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition-colors duration-150",
                        isActive
                          ? "border-fg bg-fg font-medium text-bg"
                          : "border-border bg-bg text-muted hover:border-fg/60 hover:text-fg",
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              {stripFade ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-surface to-transparent sm:hidden"
                />
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end">
          <div className="grid min-w-0 gap-1.5">
            <label
              htmlFor={selectAId}
              className="font-mono text-[11px] uppercase tracking-wider text-faint"
            >
              Candidate A
            </label>
            <select
              id={selectAId}
              value={selection.a}
              onChange={(event) => onSelectPair(event.target.value, selection.b)}
              className="min-h-11 w-full min-w-0 max-w-full truncate rounded-xl border border-border bg-bg px-3 py-2 text-sm text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.sponsor})
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSwap}
            aria-label="Swap Candidate A and Candidate B"
            className="min-h-11 w-full whitespace-nowrap font-mono text-xs sm:w-auto"
          >
            <ArrowLeftRight className="size-3.5" aria-hidden="true" />
            Swap A / B
          </Button>

          <div className="grid min-w-0 gap-1.5">
            <label
              htmlFor={selectBId}
              className="font-mono text-[11px] uppercase tracking-wider text-faint"
            >
              Candidate B
            </label>
            <select
              id={selectBId}
              value={selection.b}
              onChange={(event) => onSelectPair(selection.a, event.target.value)}
              className="min-h-11 w-full min-w-0 max-w-full truncate rounded-xl border border-border bg-bg px-3 py-2 text-sm text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.sponsor})
                </option>
              ))}
            </select>
          </div>
        </div>

        {selection.isSameItem ? (
          <div
            role="status"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/35 bg-amber-300/10 px-4 py-3 text-sm text-fg"
          >
            <p className="leading-relaxed">
              Candidate A and Candidate B currently show the same record (
              <span className="font-medium">{selection.itemA.name}</span>). Select a different
              record or a Quick Pair to compare two programs side by side.
            </p>
            {defaultPreset ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSelectPair(defaultPreset.a, defaultPreset.b)}
                className="min-h-9 shrink-0 font-mono text-xs"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset pair
              </Button>
            ) : null}
          </div>
        ) : null}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <CompareCard slot="Candidate A" item={selection.itemA} />
          <CompareCard slot="Candidate B" item={selection.itemB} />
        </div>

        <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-faint">
          Each record reflects the design, population, comparator, and endpoints of its own study.
          Side-by-side layout aids reading primary sources and is not a cross-trial ranking or
          clinical advice.
        </p>
      </div>
    </section>
  );
}

function CompareCard({ slot, item }: { slot: string; item: CompareItem }) {
  const statusText = formatCompareStatus(item.status);
  const validSources = item.review.sources
    .map((source) => {
      const href = safeHttpsUrl(source.url);
      return href ? { ...source, href } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  const validRegistry = item.registryIds
    .map((entry) => {
      const href = safeHttpsUrl(entry.url);
      return href ? { ...entry, href } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-bg p-5 break-words sm:p-6">
      <header className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-faint">{slot}</span>
          <span className="rounded-md border border-amber-300/30 bg-amber-300/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-amber-200">
            {item.horizonLabel}
          </span>
          {statusText ? (
            <span className="rounded-md border border-border bg-raised px-2 py-0.5 font-mono text-[11px] text-muted">
              {statusText}
            </span>
          ) : null}
        </div>
        <h2 className="mt-2.5 font-display text-2xl tracking-tight text-fg sm:text-3xl">
          {item.name}
        </h2>
        <p className="mt-1 text-sm text-muted">{item.sponsor}</p>
        <p className="mt-2.5 font-mono text-xs leading-relaxed text-faint">
          {item.year ? (
            <>
              <span className="whitespace-nowrap">{item.year}</span> ·{" "}
            </>
          ) : null}
          {item.phase}
        </p>
      </header>

      <div className="divide-y divide-border">
        <CompareSection label="Target & mechanism" first>
          <p className="text-sm font-medium leading-relaxed text-fg">{item.target}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.mechanism}</p>
        </CompareSection>

        <CompareSection label="Human evidence summary">
          <p className="text-sm leading-relaxed text-fg">{item.evidence}</p>
          {item.sourceStatus ? (
            <p className="mt-2 text-xs leading-relaxed text-faint">{item.sourceStatus}</p>
          ) : null}
        </CompareSection>

        <CompareSection label="Key limitations & ceiling">
          <p className="text-sm leading-relaxed text-muted">{item.limits}</p>
        </CompareSection>

        {item.timeline ? (
          <CompareSection label="Timeline & horizon">
            <p className="text-sm leading-relaxed text-muted">{item.timeline}</p>
          </CompareSection>
        ) : null}

        {item.milestones.length > 0 ? (
          <CompareSection label="Milestones">
            <ul className="space-y-2.5 border-l-2 border-border pl-3">
              {item.milestones.map((milestone) => {
                const milestoneStatus = formatCompareStatus(milestone.status);
                const head = [
                  milestone.sourceDate,
                  milestone.study,
                  milestone.phase,
                  milestoneStatus,
                ]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <li key={`${milestone.study}-${milestone.sourceDate}-${milestone.status}`}>
                    <p className="font-mono text-[11px] text-fg">{head}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{milestone.outcome}</p>
                  </li>
                );
              })}
            </ul>
          </CompareSection>
        ) : null}

        {validRegistry.length > 0 ? (
          <CompareSection label="Registry records">
            <div className="flex flex-wrap gap-1.5">
              {validRegistry.map((trial) => (
                <a
                  key={`${trial.study}-${trial.id}`}
                  href={trial.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-fg/60 hover:text-fg"
                >
                  <span>
                    {trial.study} · {trial.id}
                  </span>
                  <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </CompareSection>
        ) : null}

        <CompareSection label="Review & primary sources">
          <p className="text-xs leading-relaxed text-faint">
            Reviewed on{" "}
            <span className="whitespace-nowrap font-mono text-fg">{item.review.date}</span>
          </p>
          {validSources.length > 0 ? (
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-faint">
              {validSources.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-border underline-offset-2 transition-colors hover:text-fg hover:decoration-fg"
                  >
                    {source.label}
                  </a>
                  {source.sourceDate ? (
                    <span className="whitespace-nowrap"> ({source.sourceDate})</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs text-faint">
              No primary source URL is attached to this record.
            </p>
          )}
        </CompareSection>
      </div>
    </article>
  );
}

function CompareSection({
  label,
  first = false,
  children,
}: {
  label: string;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0", first ? "pb-3.5" : "py-3.5 last:pb-0")}>
      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-faint">{label}</p>
      {children}
    </div>
  );
}
