import type { AffordabilityAssessment } from "@/domain/property/types";

const TIER_STYLES = {
  aman: { pill: "bg-[#E8F5EC] text-[#166534]", dot: "bg-[#166534]" },
  waspada: { pill: "bg-[#FEF3C7] text-[#B45309]", dot: "bg-[#B45309]" },
  tinggi: { pill: "bg-[#FEECEE] text-[#B91C1C]", dot: "bg-[#B91C1C]" },
} as const;

interface AffordabilityBadgeProps {
  readonly assessment: AffordabilityAssessment;
}

export function AffordabilityBadge({ assessment }: AffordabilityBadgeProps) {
  const styles = TIER_STYLES[assessment.tier];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles.pill}`}
    >
      <span className={`h-2 w-2 rounded-full ${styles.dot}`} aria-hidden="true" />
      <span className="tabular-nums">
        {assessment.ratioPercent > 0
          ? `${assessment.ratioPercent}% · ${assessment.label}`
          : assessment.label}
      </span>
    </span>
  );
}
