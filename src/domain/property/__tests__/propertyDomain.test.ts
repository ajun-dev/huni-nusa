import { describe, expect, it } from "vitest";
import {
  calculatePricePerSqm,
  DEFAULT_FILTERS,
  evaluateComparisonWinners,
  filterAndSortProperties,
} from "@/domain/property/catalogEngine";
import {
  calculateFixedFloatingMortgage,
  estimateClosingCosts,
  evaluateAffordabilityRatio,
  formatCompactIdr,
  formatIdr,
} from "@/domain/property/kprEngine";
import {
  neutralizeCsvFormulaCell,
  serializeKprSummaryToCsv,
} from "@/infrastructure/csv/kprCsvSerializer";
import { FALLBACK_PROPERTY_CATALOG } from "@/infrastructure/network/fallbackCatalog";

describe("Domain — Fixed + Floating KPR Annuity Engine", () => {
  it("computes realistic Fixed vs Floating payments and amortizes balance to zero", () => {
    const result = calculateFixedFloatingMortgage({
      propertyPriceIdr: 2_850_000_000,
      downPaymentPercent: 20,
      tenorYears: 20,
      fixedYears: 3,
      fixedRatePercent: 5.75,
      floatingRatePercent: 11.25,
      monthlyIncomeIdr: 60_000_000,
    });

    expect(result.loanPrincipalIdr).toBe(2_280_000_000);
    expect(result.fixedMonthlyPaymentIdr).toBeGreaterThan(15_000_000);
    expect(result.floatingMonthlyPaymentIdr).toBeGreaterThan(
      result.fixedMonthlyPaymentIdr,
    );
    expect(result.annualSchedule).toHaveLength(20);
    expect(result.annualSchedule[0]?.phase).toBe("fixed");
    expect(result.annualSchedule[3]?.phase).toBe("floating");
    expect(result.annualSchedule[19]?.endingBalanceIdr).toBe(0);
    expect(result.fixedAffordability.tier).toBe("aman");
  });

  it("estimates upfront BPHTB (5% above Rp80M NPOPTKP), notary, and bank provision", () => {
    const costs = estimateClosingCosts(2_850_000_000, 20);
    expect(costs.downPaymentIdr).toBe(570_000_000);
    expect(costs.bphtbTaxIdr).toBe(138_500_000);
    expect(costs.totalCashToCloseIdr).toBe(
      costs.downPaymentIdr +
        costs.bphtbTaxIdr +
        costs.notaryAjbIdr +
        costs.bankProvisionIdr,
    );
  });

  it("classifies DSR affordability tiers and formats IDR cleanly", () => {
    expect(evaluateAffordabilityRatio(12_000_000, 50_000_000).tier).toBe("aman");
    expect(evaluateAffordabilityRatio(18_000_000, 50_000_000).tier).toBe("waspada");
    expect(evaluateAffordabilityRatio(24_000_000, 50_000_000).tier).toBe("tinggi");
    expect(formatIdr(2_850_000_000)).toBe("Rp2.850.000.000");
    expect(formatCompactIdr(2_850_000_000)).toBe("Rp2,85 M");
  });
});

describe("Domain — Catalog Filtering, Sorting & Comparison Winners", () => {
  it("filters by location & SHM and flags comparison winners accurately", () => {
    const bsd = filterAndSortProperties(FALLBACK_PROPERTY_CATALOG.properties, {
      ...DEFAULT_FILTERS,
      location: "BSD City",
      certificate: "SHM",
    });
    expect(bsd.length).toBe(1);
    expect(bsd[0]?.id).toBe("rumah-halaman-teduh-bsd");
    if (!bsd[0]) throw new Error("Expected BSD property");
    expect(calculatePricePerSqm(bsd[0])).toBe(19_791_667);

    const winners = evaluateComparisonWinners(
      FALLBACK_PROPERTY_CATALOG.properties.slice(0, 3),
    );
    expect(winners.lowestPriceId).toBe("townhouse-paviliun-bintaro");
    expect(winners.lowestPricePerSqmId).toBe("rumah-halaman-teduh-bsd");
    expect(winners.largestLandId).toBe("vila-batu-kemang");
  });
});

describe("Infrastructure — OWASP CSV Formula Injection Neutralization", () => {
  it("neutralizes spreadsheet formula prefixes per OWASP guidance", () => {
    expect(neutralizeCsvFormulaCell("=SUM(A1:A10)")).toBe("'=SUM(A1:A10)");
    expect(neutralizeCsvFormulaCell("+cmd|' /C calc'!A0")).toBe("'+cmd|' /C calc'!A0");
    const csv = serializeKprSummaryToCsv(
      "=EVIL()",
      {
        propertyPriceIdr: 1_500_000_000,
        downPaymentPercent: 20,
        tenorYears: 10,
        fixedYears: 2,
        fixedRatePercent: 5.5,
        floatingRatePercent: 10.5,
        monthlyIncomeIdr: 40_000_000,
      },
      calculateFixedFloatingMortgage({
        propertyPriceIdr: 1_500_000_000,
        downPaymentPercent: 20,
        tenorYears: 10,
        fixedYears: 2,
        fixedRatePercent: 5.5,
        floatingRatePercent: 10.5,
        monthlyIncomeIdr: 40_000_000,
      }),
    );
    expect(csv).toContain("'=EVIL()");
    expect(csv).toContain("Tahun,Fase Bunga");
  });
});
