import { useMemo, useState } from "react";
import { HairField } from "@/components/hair-field";
import {
  computeDensityModel,
  DEFAULT_PARITY_DRAWS,
  DEFAULT_PARITY_HALF_WIDTH,
  DEFAULT_PARITY_SEED,
  DEFAULT_PARITY_TERMS,
  NORWOOD_STAGES,
  PARITY_TERMS,
  ROI_CM2,
  runNeogenesisParitySweep,
  YOUNG_DENSITY,
  type NorwoodStageNumber,
  type ParityTermKey,
} from "@/lib/density-model.mjs";
import { cn } from "@/lib/utils";

const PARITY_PRESETS: readonly {
  id: string;
  label: string;
  values: Readonly<Record<ParityTermKey, number>>;
}[] = [
  {
    id: "baseline",
    label: "Illustrative baseline",
    values: DEFAULT_PARITY_TERMS,
  },
  {
    id: "throughput-only",
    label: "High throughput only",
    values: {
      throughput: 0.95,
      take: 0.45,
      patterning: 0.4,
      maturation: 0.3,
      cycling: 0.25,
    },
  },
  {
    id: "balanced-high",
    label: "All five at 85%",
    values: {
      throughput: 0.85,
      take: 0.85,
      patterning: 0.85,
      maturation: 0.85,
      cycling: 0.85,
    },
  },
];

function formatParityPercent(value: number) {
  const pct = value * 100;
  if (pct === 0) return "0.0%";
  if (pct < 10) return `${pct.toFixed(2)}%`;
  return `${pct.toFixed(1)}%`;
}

export function DensityLab() {
  const [stage, setStage] = useState<NorwoodStageNumber>(5);
  const [rescueNowShare, setRescueNowShare] = useState(0.38);
  const [pipelineRescueShare, setPipelineRescueShare] = useState(0.62);
  const [multiplyFactor, setMultiplyFactor] = useState(1.8);
  const [inventFactor, setInventFactor] = useState(1.35);

  const [parityTerms, setParityTerms] = useState<Record<ParityTermKey, number>>({
    ...DEFAULT_PARITY_TERMS,
  });
  const [parityHalfWidth, setParityHalfWidth] = useState(DEFAULT_PARITY_HALF_WIDTH);

  const model = useMemo(
    () =>
      computeDensityModel({
        stage,
        rescueNowShare,
        pipelineRescueShare,
        multiplyFactor,
        inventFactor,
      }),
    [stage, rescueNowShare, pipelineRescueShare, multiplyFactor, inventFactor],
  );
  const { row } = model;

  const paritySweep = useMemo(
    () =>
      runNeogenesisParitySweep({
        terms: parityTerms,
        halfWidth: parityHalfWidth,
        seed: DEFAULT_PARITY_SEED,
        draws: DEFAULT_PARITY_DRAWS,
        referenceDensity: model.original,
      }),
    [parityTerms, parityHalfWidth, model.original],
  );

  const chart = [
    { name: "Visible", v: model.visible },
    { name: "Rescue", v: model.rescueNow },
    { name: "Pipeline", v: model.rescuePipeline },
    { name: "Multiply", v: model.multiply },
    { name: "Invent", v: model.invent },
    { name: "Youth", v: model.original },
  ];
  const max = Math.max(...chart.map((item) => item.v));

  const termLabelByKey = useMemo(
    () => new Map(PARITY_TERMS.map((term) => [term.key, term.shortLabel])),
    [],
  );

  const bottleneckSummary =
    paritySweep.dominantBottlenecks.length === 0
      ? "None (all five terms at 100%)"
      : paritySweep.dominantBottlenecks
          .map((key) => termLabelByKey.get(key) ?? key)
          .join(", ");

  const topDriver = paritySweep.sensitivity[0];
  const p10Pct = Math.min(100, Math.max(0, paritySweep.p10 * 100));
  const p50Pct = Math.min(100, Math.max(0, paritySweep.p50 * 100));
  const p90Pct = Math.min(100, Math.max(0, paritySweep.p90 * 100));
  const pointPct = Math.min(100, Math.max(0, paritySweep.pointEstimate * 100));
  const bandWidthPct = Math.max(0.75, p90Pct - p10Pct);

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            Norwood map
          </p>
          <div className="mt-4 grid grid-cols-7 gap-1.5" role="group" aria-label="Norwood stage">
            {NORWOOD_STAGES.map((n) => (
              <button
                key={n.stage}
                type="button"
                aria-pressed={stage === n.stage}
                aria-label={`Stage ${n.label} — ${n.title}`}
                onClick={() => setStage(n.stage)}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center rounded-lg border text-sm transition-colors duration-150",
                  stage === n.stage
                    ? "border-fg bg-fg text-bg"
                    : "border-border text-muted hover:bg-raised hover:text-fg",
                )}
              >
                <span className="font-mono text-xs">{n.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">
            Stage {row.label} — {row.title}. Teaching scenario for a {ROI_CM2} cm² crown
            field with an assumed youthful reference of {YOUNG_DENSITY} hairs/cm².
          </p>
          <div className="mt-5 h-44 overflow-hidden rounded-xl border border-border bg-bg text-fg">
            <HairField
              density={row.visible * 0.92 + 0.05}
              caliber={0.45 + row.visible * 0.55}
              seed={stage * 11}
            />
          </div>
        </div>

        <div className="min-w-0">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Visible now" value={model.visible} unit="/cm²" />
            <Stat label="Dormant organ" value={model.dormant} unit="/cm²" />
            <Stat label="Likely gone" value={model.gone} unit="/cm²" />
            <Stat label="Rescue scenario" value={model.rescueNow} unit="/cm²" hint="assumed" />
            <Stat label="Multiply scenario" value={model.multiply} unit="/cm²" hint="assumed" />
            <Stat
              label="Invent vs youth"
              value={model.massInvent}
              unit="%"
              hint="theoretical"
            />
          </dl>
          <section className="mt-6 rounded-xl border border-border bg-surface p-4" aria-label="Scenario assumptions">
            <h2 className="text-sm font-semibold text-fg">Illustrative assumptions</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              These controls are teaching inputs, not measured response rates or treatment forecasts.
            </p>
            <ScenarioSlider label="Dormant share rescued · current scenario" value={rescueNowShare} min={0} max={1} onChange={setRescueNowShare} />
            <ScenarioSlider label="Dormant share rescued · pipeline scenario" value={pipelineRescueShare} min={0} max={1} onChange={setPipelineRescueShare} />
            <ScenarioSlider label="Multiply scenario factor" value={multiplyFactor} min={1} max={2} step={0.05} onChange={setMultiplyFactor} suffix="×" />
            <ScenarioSlider label="Invent scenario vs reference" value={inventFactor} min={1} max={1.5} step={0.05} onChange={setInventFactor} suffix="×" />
          </section>
          <ul className="mt-6 space-y-2.5">
            {chart.map((rowBar) => (
              <li
                key={rowBar.name}
                className="grid grid-cols-[5.5rem_minmax(0,1fr)_3.25rem] items-center gap-3"
              >
                <span className="text-xs text-muted">{rowBar.name}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-raised">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.round((rowBar.v / max) * 100)}%` }}
                  />
                </div>
                <span className="text-right font-mono text-xs tabular-nums text-faint">
                  {rowBar.v}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-prose text-sm leading-relaxed text-muted">
            Sensitivity spans from these controls are {model.rescueRange[0]}–{model.rescueRange[1]} hairs/cm² for
            rescue, {model.multiplyRange[0]}–{model.multiplyRange[1]} for multiply, and{" "}
            {model.inventRange[0]}–{model.inventRange[1]} for invent. These are arithmetic
            scenario bounds, not expected outcomes. No treatment response is predicted.
          </p>
        </div>
      </div>

      <section
        aria-labelledby="parity-envelope-heading"
        className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
      >
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            Neogenesis parity product
          </p>
          <h2 id="parity-envelope-heading" className="mt-1 text-lg font-semibold text-fg">
            5-term neogenesis parity &amp; uncertainty envelope
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Illustrative arithmetic model, not a clinical forecast. Multiplies{" "}
            <span className="font-mono text-fg">
              throughput × take × patterning × maturation × cycling
            </span>{" "}
            across {paritySweep.draws.toLocaleString("en-US")} deterministic triangular draws (seed{" "}
            {paritySweep.seed}) to show how serial bottlenecks compound.
          </p>
          <div
            className="mt-3 flex flex-wrap gap-1.5"
            role="group"
            aria-label="Illustrative parity presets"
          >
            {PARITY_PRESETS.map((preset) => {
              const active = PARITY_TERMS.every(
                (t) => Math.abs(parityTerms[t.key] - preset.values[t.key]) < 1e-6,
              );
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setParityTerms({ ...preset.values })}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs transition-colors duration-150",
                    active
                      ? "border-fg bg-fg text-bg"
                      : "border-border text-muted hover:bg-raised hover:text-fg",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0 rounded-xl border border-border bg-bg/50 p-4">
            <p className="text-xs font-medium text-fg">Five multiplicative terms (illustrative)</p>
            {PARITY_TERMS.map((term) => (
              <ScenarioSlider
                key={term.key}
                label={term.label}
                value={parityTerms[term.key]}
                min={0}
                max={1}
                step={0.01}
                onChange={(nextValue) =>
                  setParityTerms((prev) => ({ ...prev, [term.key]: nextValue }))
                }
              />
            ))}
            <div className="mt-4 border-t border-border pt-3">
              <ScenarioSlider
                label="Per-term triangular uncertainty (±half-width)"
                value={parityHalfWidth}
                min={0}
                max={0.3}
                step={0.01}
                onChange={setParityHalfWidth}
                prefix="±"
              />
            </div>
          </div>

          <div className="min-w-0 space-y-4">
            <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <ParityStat label="Point parity" value={formatParityPercent(paritySweep.pointEstimate)} />
              <ParityStat label="P10 (low)" value={formatParityPercent(paritySweep.p10)} />
              <ParityStat label="P50 (median)" value={formatParityPercent(paritySweep.p50)} />
              <ParityStat label="P90 (high)" value={formatParityPercent(paritySweep.p90)} />
            </dl>

            <div className="rounded-xl border border-border bg-bg/50 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-fg">P10–P50–P90 envelope (0–100% scale)</span>
                <span className="font-mono tabular-nums text-muted">
                  ~{paritySweep.effectiveDensity.toFixed(1)} /cm² point ·{" "}
                  {paritySweep.effectiveDensityEnvelope.p10.toFixed(1)}–
                  {paritySweep.effectiveDensityEnvelope.p90.toFixed(1)} /cm² P10–P90
                </span>
              </div>
              <div
                className="relative mt-3 h-3 overflow-hidden rounded-full bg-raised"
                role="img"
                aria-label={`Parity envelope from P10 ${formatParityPercent(paritySweep.p10)} through P50 ${formatParityPercent(paritySweep.p50)} to P90 ${formatParityPercent(paritySweep.p90)}`}
              >
                <div
                  className="absolute top-0 bottom-0 rounded-full bg-fg/35"
                  style={{
                    left: `${p10Pct}%`,
                    width: `${Math.min(100 - p10Pct, bandWidthPct)}%`,
                  }}
                />
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-fg"
                  style={{ left: `${Math.min(99.5, p50Pct)}%` }}
                  title={`P50: ${formatParityPercent(paritySweep.p50)}`}
                />
                <div
                  className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-bg bg-fg"
                  style={{ left: `${pointPct}%` }}
                  title={`Point estimate: ${formatParityPercent(paritySweep.pointEstimate)}`}
                />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[11px] tabular-nums text-faint">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-bg/50 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs font-medium text-fg">Dominant bottleneck &amp; sensitivity</p>
                <p className="text-xs text-muted">
                  Limiting term:{" "}
                  <span className="font-mono text-fg">{bottleneckSummary}</span>
                </p>
              </div>
              <ul className="mt-3 space-y-2">
                {paritySweep.sensitivity.map((item) => {
                  const sharePct = Math.round(item.varianceShare * 100);
                  const barPct =
                    parityHalfWidth > 0 ? sharePct : Math.round(item.mode * 100);
                  return (
                    <li
                      key={item.key}
                      className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.25rem] items-center gap-2.5"
                    >
                      <span className="truncate text-xs text-muted">
                        {item.shortLabel}
                        {item.isPointBottleneck ? " · min" : ""}
                      </span>
                      <div className="h-2 overflow-hidden rounded-full bg-raised">
                        <div className="bar-fill" style={{ width: `${barPct}%` }} />
                      </div>
                      <span className="text-right font-mono text-xs tabular-nums text-faint">
                        {parityHalfWidth > 0 ? `${sharePct}%` : `${Math.round(item.mode * 100)}%`}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {parityHalfWidth > 0 && topDriver
                  ? `Top uncertainty driver: ${topDriver.label} (${Math.round(topDriver.varianceShare * 100)}% linearized variance share across draws).`
                  : "Set a non-zero half-width to inspect uncertainty variance shares across terms."}{" "}
                Illustrative arithmetic model, not a clinical forecast.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ScenarioSlider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  suffix = "%",
  prefix = "",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  suffix?: string;
  prefix?: string;
}) {
  const shown =
    suffix === "%"
      ? `${prefix}${Math.round(value * 100)}%`
      : `${prefix}${value.toFixed(2)}${suffix}`;
  return (
    <label className="mt-3 block text-xs text-muted">
      <span className="flex justify-between gap-4">
        <span>{label}</span>
        <span aria-hidden="true" className="font-mono text-fg">
          {shown}
        </span>
      </span>
      <input
        className="mt-2 w-full accent-current"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function ParityStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-bg/50 px-3 py-2.5">
      <dt className="text-[11px] text-faint">{label}</dt>
      <dd className="mt-1 font-mono text-base tabular-nums text-fg">{value}</dd>
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
  hint,
}: {
  label: string;
  value: number;
  unit: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3">
      <dt className="text-xs text-faint">
        {label}
        {hint ? ` · ${hint}` : ""}
      </dt>
      <dd className="mt-1 font-mono text-xl tabular-nums text-fg">
        {value}
        <span className="ml-1 text-xs text-muted">{unit}</span>
      </dd>
    </div>
  );
}
