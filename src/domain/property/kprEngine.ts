import type {
  AffordabilityAssessment,
  AnnualAmortizationRow,
  ClosingCostBreakdown,
  KprInput,
  KprSimulationResult,
} from "./types";

const MONTHS_PER_YEAR = 12;
const BPHTB_RATE = 0.05;
const NPOPTKP_EXEMPTION_IDR = 80_000_000;
const NOTARY_AJB_RATE = 0.0075;
const BANK_PROVISION_RATE = 0.01;
const SAFE_DSR_PERCENT = 30;
const CAUTION_DSR_PERCENT = 40;
const ONE_BILLION = 1_000_000_000;
const ONE_MILLION = 1_000_000;

export function formatIdr(amountIdr: number): string {
  const rounded = Math.round(amountIdr);
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  return rounded < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function formatCompactIdr(amountIdr: number): string {
  if (amountIdr >= ONE_BILLION) {
    const val = (amountIdr / ONE_BILLION).toFixed(2).replace(".", ",");
    return `Rp${val} M`;
  }
  const val = (amountIdr / ONE_MILLION).toFixed(1).replace(".", ",");
  return `Rp${val} jt`;
}

export function calculateAnnuityPayment(
  principalIdr: number,
  annualRatePercent: number,
  months: number,
): number {
  if (principalIdr <= 0 || months <= 0) return 0;
  const monthlyRate = annualRatePercent / 100 / MONTHS_PER_YEAR;
  if (monthlyRate <= 0) return Math.round(principalIdr / months);
  const factor = Math.pow(1 + monthlyRate, months);
  return Math.round((principalIdr * monthlyRate * factor) / (factor - 1));
}

export function estimateClosingCosts(
  priceIdr: number,
  downPaymentPercent: number,
): ClosingCostBreakdown {
  const downPaymentIdr = Math.round((priceIdr * downPaymentPercent) / 100);
  const loanPrincipalIdr = Math.max(0, priceIdr - downPaymentIdr);
  const taxableBase = Math.max(0, priceIdr - NPOPTKP_EXEMPTION_IDR);
  const bphtbTaxIdr = Math.round(taxableBase * BPHTB_RATE);
  const notaryAjbIdr = Math.round(priceIdr * NOTARY_AJB_RATE);
  const bankProvisionIdr = Math.round(loanPrincipalIdr * BANK_PROVISION_RATE);
  return {
    downPaymentIdr,
    bphtbTaxIdr,
    notaryAjbIdr,
    bankProvisionIdr,
    totalCashToCloseIdr: downPaymentIdr + bphtbTaxIdr + notaryAjbIdr + bankProvisionIdr,
  };
}

export function evaluateAffordabilityRatio(
  monthlyPaymentIdr: number,
  monthlyIncomeIdr: number,
): AffordabilityAssessment {
  if (monthlyIncomeIdr <= 0) {
    return { ratioPercent: 0, tier: "aman", label: "Isi penghasilan" };
  }
  const ratioPercent = Number(
    ((monthlyPaymentIdr / monthlyIncomeIdr) * 100).toFixed(1),
  );
  if (ratioPercent <= SAFE_DSR_PERCENT) {
    return { ratioPercent, tier: "aman", label: "Aman ≤ 30% DSR" };
  }
  if (ratioPercent <= CAUTION_DSR_PERCENT) {
    return { ratioPercent, tier: "waspada", label: "Waspada 31–40%" };
  }
  return { ratioPercent, tier: "tinggi", label: "Tinggi > 40% DSR" };
}

export function buildAnnualAmortizationSchedule(input: KprInput): {
  readonly fixedMonthlyPaymentIdr: number;
  readonly floatingMonthlyPaymentIdr: number;
  readonly annualSchedule: readonly AnnualAmortizationRow[];
  readonly totalInterestIdr: number;
  readonly totalPaymentIdr: number;
} {
  const totalMonths = input.tenorYears * MONTHS_PER_YEAR;
  const fixedMonths = Math.min(input.fixedYears * MONTHS_PER_YEAR, totalMonths);
  const downPaymentIdr = Math.round(
    (input.propertyPriceIdr * input.downPaymentPercent) / 100,
  );
  let balance = Math.max(0, input.propertyPriceIdr - downPaymentIdr);

  const fixedMonthly = calculateAnnuityPayment(
    balance,
    input.fixedRatePercent,
    totalMonths,
  );
  let floatingMonthly = fixedMonthly;
  let totalInterestIdr = 0;
  let totalPaymentIdr = 0;
  const annualSchedule: AnnualAmortizationRow[] = [];

  for (let yr = 1; yr <= input.tenorYears; yr += 1) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    const isFixedYear = yr <= input.fixedYears;

    for (let m = 1; m <= MONTHS_PER_YEAR; m += 1) {
      const monthIndex = (yr - 1) * MONTHS_PER_YEAR + m;
      if (monthIndex === fixedMonths + 1 && balance > 0) {
        const remainingMonths = totalMonths - fixedMonths;
        floatingMonthly = calculateAnnuityPayment(
          balance,
          input.floatingRatePercent,
          remainingMonths,
        );
      }
      const isFixedMonth = monthIndex <= fixedMonths;
      const rate = isFixedMonth ? input.fixedRatePercent : input.floatingRatePercent;
      const monthlyRate = rate / 100 / MONTHS_PER_YEAR;
      const interest = Math.round(balance * monthlyRate);
      const targetPayment = isFixedMonth ? fixedMonthly : floatingMonthly;
      const principal =
        monthIndex === totalMonths
          ? balance
          : Math.min(balance, Math.max(0, targetPayment - interest));

      balance = Math.max(0, balance - principal);
      yearPrincipal += principal;
      yearInterest += interest;
      totalInterestIdr += interest;
      totalPaymentIdr += principal + interest;
    }

    annualSchedule.push({
      year: yr,
      phase: isFixedYear ? "fixed" : "floating",
      appliedRatePercent: isFixedYear
        ? input.fixedRatePercent
        : input.floatingRatePercent,
      principalPaidIdr: yearPrincipal,
      interestPaidIdr: yearInterest,
      endingBalanceIdr: balance,
    });
  }

  return {
    fixedMonthlyPaymentIdr: fixedMonthly,
    floatingMonthlyPaymentIdr: floatingMonthly,
    annualSchedule,
    totalInterestIdr,
    totalPaymentIdr,
  };
}

export function calculateFixedFloatingMortgage(input: KprInput): KprSimulationResult {
  const closingCosts = estimateClosingCosts(
    input.propertyPriceIdr,
    input.downPaymentPercent,
  );
  const loanPrincipalIdr = Math.max(
    0,
    input.propertyPriceIdr - closingCosts.downPaymentIdr,
  );
  const schedule = buildAnnualAmortizationSchedule(input);

  return {
    loanPrincipalIdr,
    fixedMonthlyPaymentIdr: schedule.fixedMonthlyPaymentIdr,
    floatingMonthlyPaymentIdr: schedule.floatingMonthlyPaymentIdr,
    totalPaymentIdr: schedule.totalPaymentIdr,
    totalInterestIdr: schedule.totalInterestIdr,
    closingCosts,
    fixedAffordability: evaluateAffordabilityRatio(
      schedule.fixedMonthlyPaymentIdr,
      input.monthlyIncomeIdr,
    ),
    floatingAffordability: evaluateAffordabilityRatio(
      schedule.floatingMonthlyPaymentIdr,
      input.monthlyIncomeIdr,
    ),
    annualSchedule: schedule.annualSchedule,
  };
}
