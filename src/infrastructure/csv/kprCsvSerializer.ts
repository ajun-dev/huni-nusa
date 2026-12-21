import type { KprInput, KprSimulationResult } from "@/domain/property/types";

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function neutralizeCsvFormulaCell(raw: string | number): string {
  const str = String(raw);
  const safe = FORMULA_PREFIX_RE.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function serializeKprSummaryToCsv(
  propertyTitle: string,
  input: KprInput,
  result: KprSimulationResult,
): string {
  const lines: string[] = [];
  const pushRow = (cells: readonly (string | number)[]) => {
    lines.push(cells.map(neutralizeCsvFormulaCell).join(","));
  };

  pushRow(["Ringkasan Simulasi KPR HuniNusa", propertyTitle]);
  pushRow(["Harga Properti (IDR)", input.propertyPriceIdr]);
  pushRow(["Uang Muka (%)", `${input.downPaymentPercent}%`]);
  pushRow(["Pokok Pinjaman (IDR)", result.loanPrincipalIdr]);
  pushRow(["Cicilan Masa Fixed (IDR/bln)", result.fixedMonthlyPaymentIdr]);
  pushRow(["Cicilan Masa Floating (IDR/bln)", result.floatingMonthlyPaymentIdr]);
  pushRow(["Total Bunga (IDR)", result.totalInterestIdr]);
  pushRow([
    "Estimasi Kas Awal Cash-to-Close (IDR)",
    result.closingCosts.totalCashToCloseIdr,
  ]);
  lines.push("");
  pushRow([
    "Tahun",
    "Fase Bunga",
    "Suku Bunga (%)",
    "Bayar Pokok Tahunan (IDR)",
    "Bayar Bunga Tahunan (IDR)",
    "Sisa Pinjaman Akhir Tahun (IDR)",
  ]);

  for (const row of result.annualSchedule) {
    pushRow([
      row.year,
      row.phase === "fixed" ? "Fixed" : "Floating",
      row.appliedRatePercent,
      row.principalPaidIdr,
      row.interestPaidIdr,
      row.endingBalanceIdr,
    ]);
  }

  return `${lines.join("\r\n")}\r\n`;
}
