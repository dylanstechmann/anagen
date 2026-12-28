export function AnatomyHotspot({
  cx,
  cy,
  id,
  label,
  active,
  onSelect,
}: {
  cx: number;
  cy: number;
  id: string;
  label: string;
  active: string;
  onSelect: (id: string) => void;
}) {
  const is = active === id;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={is}
      className="group cursor-pointer focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
      onClick={() => onSelect(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(id);
        }
      }}
    >
      <circle cx={cx} cy={cy} r={16} fill="transparent" />
      <circle
        cx={cx}
        cy={cy}
        r={14}
        fill="none"
        stroke="var(--color-ring)"
        strokeWidth={2}
        className="opacity-0 group-focus-visible:opacity-100"
      />
      <circle cx={cx} cy={cy} r={is ? 11 : 9} fill="var(--color-bg)" opacity="0.9" />
      <circle
        cx={cx}
        cy={cy}
        r={is ? 7 : 5.5}
        fill={is ? "var(--color-fg)" : "var(--color-muted)"}
      />
    </g>
  );
}
