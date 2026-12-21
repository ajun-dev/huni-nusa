export type PropertyType = "Rumah Tapak" | "Townhouse" | "Vila" | "Apartemen";

export type CertificateType = "SHM" | "HGB";

export type ArchStyle = "courtyard" | "japandi" | "villa" | "loft";

export type SortOption = "price-per-sqm-asc" | "price-asc" | "price-desc" | "land-desc";

export type AffordabilityTier = "aman" | "waspada" | "tinggi";

export interface PropertyItem {
  readonly id: string;
  readonly title: string;
  readonly location: string;
  readonly district: string;
  readonly type: PropertyType;
  readonly certificate: CertificateType;
  readonly priceIdr: number;
  readonly landAreaSqm: number;
  readonly buildingAreaSqm: number;
  readonly bedrooms: number;
  readonly bathrooms: number;
  readonly carport: number;
  readonly orientation: string;
  readonly electricityVa: number;
  readonly yearBuilt: number;
  readonly archStyle: ArchStyle;
  readonly features: readonly string[];
  readonly description: string;
}

export interface PropertyCatalog {
  readonly version: string;
  readonly updatedAt: string;
  readonly properties: readonly PropertyItem[];
}

export interface PropertyFilters {
  readonly location: string;
  readonly type: string;
  readonly certificate: string;
  readonly minBedrooms: number;
  readonly maxPriceIdr: number;
  readonly query: string;
  readonly sort: SortOption;
}

export interface KprInput {
  readonly propertyPriceIdr: number;
  readonly downPaymentPercent: number;
  readonly tenorYears: number;
  readonly fixedYears: number;
  readonly fixedRatePercent: number;
  readonly floatingRatePercent: number;
  readonly monthlyIncomeIdr: number;
}

export interface ClosingCostBreakdown {
  readonly downPaymentIdr: number;
  readonly bphtbTaxIdr: number;
  readonly notaryAjbIdr: number;
  readonly bankProvisionIdr: number;
  readonly totalCashToCloseIdr: number;
}

export interface AnnualAmortizationRow {
  readonly year: number;
  readonly phase: "fixed" | "floating";
  readonly appliedRatePercent: number;
  readonly principalPaidIdr: number;
  readonly interestPaidIdr: number;
  readonly endingBalanceIdr: number;
}

export interface AffordabilityAssessment {
  readonly ratioPercent: number;
  readonly tier: AffordabilityTier;
  readonly label: string;
}

export interface KprSimulationResult {
  readonly loanPrincipalIdr: number;
  readonly fixedMonthlyPaymentIdr: number;
  readonly floatingMonthlyPaymentIdr: number;
  readonly totalPaymentIdr: number;
  readonly totalInterestIdr: number;
  readonly closingCosts: ClosingCostBreakdown;
  readonly fixedAffordability: AffordabilityAssessment;
  readonly floatingAffordability: AffordabilityAssessment;
  readonly annualSchedule: readonly AnnualAmortizationRow[];
}

export interface VisitBooking {
  readonly id: string;
  readonly code: string;
  readonly propertyId: string;
  readonly propertyTitle: string;
  readonly visitorName: string;
  readonly phoneNumber: string;
  readonly dateIso: string;
  readonly timeSlotWib: string;
  readonly notes: string;
}

export interface WorkspaceState {
  readonly savedIds: readonly string[];
  readonly compareIds: readonly string[];
  readonly bookings: readonly VisitBooking[];
}

export interface ProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail?: string | undefined;
  readonly instance?: string | undefined;
}
