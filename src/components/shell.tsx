import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { AS_OF_SHORT } from "@/lib/data";
import { TOOTH_AS_OF_SHORT } from "@/lib/tooth-data";

type NavItem =
  | {
      to:
        | "/"
        | "/biology"
        | "/stack"
        | "/pipeline"
        | "/compare"
        | "/ceiling"
        | "/lab"
        | "/tooth"
        | "/tooth/organ"
        | "/tooth/stack"
        | "/tooth/pipeline"
        | "/tooth/compare"
        | "/tooth/lab";
      label: string;
      search?: undefined;
    }
  | {
      to: "/desk";
      label: string;
      search?: { organ?: "hair" | "tooth" };
    };

const HAIR_NAV: readonly NavItem[] = [
  { to: "/", label: "Atlas" },
  { to: "/biology", label: "Organ" },
  { to: "/stack", label: "Stack" },
  { to: "/pipeline", label: "Pipeline" },
  { to: "/compare", label: "Compare" },
  { to: "/ceiling", label: "Ceiling" },
  { to: "/lab", label: "Lab" },
  { to: "/desk", label: "Desk" },
];

const TOOTH_NAV: readonly NavItem[] = [
  { to: "/tooth", label: "Atlas" },
  { to: "/tooth/organ", label: "Organ" },
  { to: "/tooth/stack", label: "Stack" },
  { to: "/tooth/pipeline", label: "Pipeline" },
  { to: "/tooth/compare", label: "Compare" },
  { to: "/tooth/lab", label: "Lab" },
  { to: "/desk", search: { organ: "tooth" }, label: "Desk" },
];

export function AppShell({
  children,
  organ = "hair",
}: {
  children: ReactNode;
  organ?: "hair" | "tooth";
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const mode = organ === "tooth" || pathname.startsWith("/tooth") ? "tooth" : "hair";
  const NAV = mode === "tooth" ? TOOTH_NAV : HAIR_NAV;

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5 sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-3">
          <Link
            to="/"
            className="shrink-0 whitespace-nowrap font-display text-xl tracking-tight text-fg"
          >
            Anagen
          </Link>
          <div className="flex shrink-0 rounded-lg border border-border p-0.5">
            <Link
              to="/"
              aria-current={mode === "hair" ? "true" : undefined}
              className={cn(
                "inline-flex min-h-8 items-center whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium sm:min-h-9 sm:py-1.5",
                mode === "hair" ? "bg-raised text-fg" : "text-muted hover:text-fg",
              )}
            >
              Hair
            </Link>
            <Link
              to="/tooth"
              aria-current={mode === "tooth" ? "true" : undefined}
              className={cn(
                "inline-flex min-h-8 items-center whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium sm:min-h-9 sm:py-1.5",
                mode === "tooth" ? "bg-raised text-fg" : "text-muted hover:text-fg",
              )}
            >
              Tooth
            </Link>
          </div>
          <nav
            className="scroll-hide order-last -mx-1 flex w-full min-w-0 flex-nowrap items-center gap-1 overflow-x-auto px-1 py-0.5 sm:order-none sm:mx-0 sm:w-auto sm:flex-1 sm:py-1"
            aria-label="Atlas"
          >
            {NAV.map((item) => {
              const active =
                item.to === "/" || item.to === "/tooth"
                  ? pathname === item.to
                  : pathname === item.to || pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  search={item.search}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition-colors duration-150",
                    active
                      ? "bg-raised text-fg"
                      : "text-muted hover:bg-raised/70 hover:text-fg",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <p className="hidden shrink-0 whitespace-nowrap text-xs text-faint tabular-nums xl:block">
            {mode === "tooth" ? TOOTH_AS_OF_SHORT : AS_OF_SHORT}
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 sm:px-6">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="border-t border-border pt-6 text-sm text-faint">
          {mode === "tooth"
            ? "Research education, not dental advice. A bioengineered germ is not a treatment you can book. Trauma, implants, and orthodontics belong with a clinician."
            : "Research education, not medical advice. No protocol here is a prescription. Hair loss has several diseases; androgenetic alopecia is only one of them."}
        </div>
      </footer>
    </div>
  );
}

export function PageHead({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: string;
  lede: string;
}) {
  return (
    <header className="stagger-in max-w-3xl py-10 sm:py-14">
      <p className="text-xs font-medium uppercase tracking-widest text-muted">
        {kicker}
      </p>
      <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-fg sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
        {lede}
      </p>
    </header>
  );
}
