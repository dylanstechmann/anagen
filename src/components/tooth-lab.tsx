import { useMemo, useState } from "react";
import { adviseTooth, type ToothState } from "@/lib/tooth-advice.mjs";
import { tissueOptions } from "@/lib/tooth-data";
import { cn } from "@/lib/utils";

type Key = keyof typeof tissueOptions;

const TISSUE_LABELS: Record<Key, string> = {
  enamel: "Enamel",
  pulp: "Pulp",
  pdl: "Periodontal ligament (PDL)",
  bone: "Alveolar bone",
  gingiva: "Gingiva",
};

const defaults: ToothState = {
  enamel: "crazed",
  pulp: "dead",
  pdl: "dry",
  bone: "ok",
  gingiva: "scar",
};

export function ToothLab() {
  const [state, setState] = useState<ToothState>(defaults);
  const rec = useMemo(() => adviseTooth(state), [state]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <p className="text-xs font-medium uppercase tracking-widest text-muted">
          Tissue status
        </p>
        {(Object.keys(tissueOptions) as Key[]).map((key) => (
          <fieldset key={key}>
            <legend className="text-sm text-fg">{TISSUE_LABELS[key]}</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tissueOptions[key].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={state[key] === opt.id}
                  onClick={() => setState((s) => ({ ...s, [key]: opt.id }))}
                  className={cn(
                    "min-h-10 rounded-lg border px-3 text-sm transition-colors duration-150",
                    state[key] === opt.id
                      ? "border-fg bg-fg text-bg"
                      : "border-border text-muted hover:bg-raised hover:text-fg",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-muted">
          What the model would do
        </p>
        <div aria-live="polite" aria-atomic="true">
          <h2 className="mt-3 font-display text-3xl tracking-tight">{rec.title}</h2>
          <p className="mt-4 text-base leading-relaxed text-muted">{rec.body}</p>
          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            <Note label="Sequence" value={rec.path} />
            <Note label="Germ" value={rec.germ} />
            <Note label="Original organ" value={rec.original} />
          </dl>
        </div>
        <p className="mt-6 text-sm leading-relaxed text-faint">
          Teaching tool. Not a diagnosis, not a surgical plan, not a reason to
          delay emergency care after avulsion.
        </p>
      </div>
    </div>
  );
}

function Note({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3">
      <dt className="text-xs text-faint">{label}</dt>
      <dd className="mt-1 text-sm leading-snug text-fg">{value}</dd>
    </div>
  );
}
