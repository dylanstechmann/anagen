import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHead } from "@/components/shell";
import { TrialCompare } from "@/components/trial-compare";
import {
  HAIR_COMPARE_ITEMS,
  HAIR_COMPARE_PRESETS,
  validateCompareSearch,
} from "@/lib/compare-data";

export const Route = createFileRoute("/compare")({
  validateSearch: (search: Record<string, unknown>) =>
    validateCompareSearch(search, HAIR_COMPARE_ITEMS),
  component: HairComparePage,
});

function HairComparePage() {
  const { a, b } = Route.useSearch();
  const navigate = Route.useNavigate();

  function handleSelectPair(nextA: string, nextB: string) {
    void navigate({
      search: { a: nextA, b: nextB },
      replace: true,
    });
  }

  return (
    <AppShell>
      <PageHead
        kicker="Head-to-head comparison"
        title="Compare hair evidence."
        lede="Read two reviewed records side by side across biological targets, clinical stages, limitations, milestones, and primary sources. Each result applies to the population and comparator in its own trial."
      />
      <TrialCompare
        organ="hair"
        items={HAIR_COMPARE_ITEMS}
        presets={HAIR_COMPARE_PRESETS}
        selectedA={a}
        selectedB={b}
        onSelectPair={handleSelectPair}
      />
    </AppShell>
  );
}
