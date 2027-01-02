import { createFileRoute } from "@tanstack/react-router";
import { PageHead } from "@/components/shell";
import { TrialCompare } from "@/components/trial-compare";
import {
  TOOTH_COMPARE_ITEMS,
  TOOTH_COMPARE_PRESETS,
  validateCompareSearch,
} from "@/lib/compare-data";

export const Route = createFileRoute("/tooth/compare")({
  validateSearch: (search: Record<string, unknown>) =>
    validateCompareSearch(search, TOOTH_COMPARE_ITEMS),
  component: ToothComparePage,
});

function ToothComparePage() {
  const { a, b } = Route.useSearch();
  const navigate = Route.useNavigate();

  function handleSelectPair(nextA: string, nextB: string) {
    void navigate({
      search: { a: nextA, b: nextB },
      replace: true,
    });
  }

  return (
    <>
      <PageHead
        kicker="Tooth · Compare"
        title="Compare dental evidence."
        lede="Compare established clinical benchmarks alongside investigational tooth-germ, antibody, and periodontal ligament programs, with individual review dates and primary sources."
      />
      <TrialCompare
        organ="tooth"
        items={TOOTH_COMPARE_ITEMS}
        presets={TOOTH_COMPARE_PRESETS}
        selectedA={a}
        selectedB={b}
        onSelectPair={handleSelectPair}
      />
    </>
  );
}
