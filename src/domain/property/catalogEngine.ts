import type { PropertyFilters, PropertyItem } from "./types";

export const DEFAULT_FILTERS: PropertyFilters = {
  location: "semua",
  type: "semua",
  certificate: "semua",
  minBedrooms: 0,
  maxPriceIdr: 6_000_000_000,
  query: "",
  sort: "price-per-sqm-asc",
};

export function calculatePricePerSqm(property: PropertyItem): number {
  if (property.landAreaSqm <= 0) return 0;
  return Math.round(property.priceIdr / property.landAreaSqm);
}

export function filterAndSortProperties(
  properties: readonly PropertyItem[],
  filters: PropertyFilters,
): readonly PropertyItem[] {
  const q = filters.query.trim().toLowerCase();

  const filtered = properties.filter((item) => {
    if (filters.location !== "semua" && item.location !== filters.location) {
      return false;
    }
    if (filters.type !== "semua" && item.type !== filters.type) {
      return false;
    }
    if (filters.certificate !== "semua" && item.certificate !== filters.certificate) {
      return false;
    }
    if (item.bedrooms < filters.minBedrooms) return false;
    if (item.priceIdr > filters.maxPriceIdr) return false;
    if (q.length > 0) {
      const hay =
        `${item.title} ${item.location} ${item.district} ${item.type} ${item.features.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "price-asc":
        return a.priceIdr - b.priceIdr;
      case "price-desc":
        return b.priceIdr - a.priceIdr;
      case "land-desc":
        return b.landAreaSqm - a.landAreaSqm;
      case "price-per-sqm-asc":
      default:
        return calculatePricePerSqm(a) - calculatePricePerSqm(b);
    }
  });
}

export interface ComparisonWinners {
  readonly lowestPriceId: string | null;
  readonly lowestPricePerSqmId: string | null;
  readonly largestLandId: string | null;
  readonly largestBuildingId: string | null;
}

export function evaluateComparisonWinners(
  items: readonly PropertyItem[],
): ComparisonWinners {
  if (items.length < 2) {
    return {
      lowestPriceId: null,
      lowestPricePerSqmId: null,
      largestLandId: null,
      largestBuildingId: null,
    };
  }

  const byPrice = [...items].sort((a, b) => a.priceIdr - b.priceIdr);
  const bySqm = [...items].sort(
    (a, b) => calculatePricePerSqm(a) - calculatePricePerSqm(b),
  );
  const byLand = [...items].sort((a, b) => b.landAreaSqm - a.landAreaSqm);
  const byBuild = [...items].sort((a, b) => b.buildingAreaSqm - a.buildingAreaSqm);

  return {
    lowestPriceId: byPrice[0]?.id ?? null,
    lowestPricePerSqmId: bySqm[0]?.id ?? null,
    largestLandId: byLand[0]?.id ?? null,
    largestBuildingId: byBuild[0]?.id ?? null,
  };
}
