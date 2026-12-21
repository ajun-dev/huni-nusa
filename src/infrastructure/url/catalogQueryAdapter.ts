import { DEFAULT_FILTERS } from "@/domain/property/catalogEngine";
import type { PropertyFilters } from "@/domain/property/types";
import { sortOptionSchema } from "@/infrastructure/validation/propertySchemas";

export function readFiltersFromUrl(search: string): PropertyFilters {
  const params = new URLSearchParams(search);
  const sortRaw = params.get("urut");
  const sortParsed = sortOptionSchema.safeParse(sortRaw);
  const minKt = Number(params.get("kt") ?? 0);
  const maxHarga = Number(params.get("maks") ?? DEFAULT_FILTERS.maxPriceIdr);

  return {
    location: params.get("lokasi") ?? DEFAULT_FILTERS.location,
    type: params.get("tipe") ?? DEFAULT_FILTERS.type,
    certificate: params.get("sertifikat") ?? DEFAULT_FILTERS.certificate,
    minBedrooms: Number.isFinite(minKt) && minKt >= 0 ? Math.min(minKt, 6) : 0,
    maxPriceIdr:
      Number.isFinite(maxHarga) && maxHarga >= 1_000_000_000
        ? maxHarga
        : DEFAULT_FILTERS.maxPriceIdr,
    query: params.get("q") ?? "",
    sort: sortParsed.success ? sortParsed.data : DEFAULT_FILTERS.sort,
  };
}

export function syncFiltersToUrl(filters: PropertyFilters): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams();
  if (filters.location !== "semua") params.set("lokasi", filters.location);
  if (filters.type !== "semua") params.set("tipe", filters.type);
  if (filters.certificate !== "semua") {
    params.set("sertifikat", filters.certificate);
  }
  if (filters.minBedrooms > 0) params.set("kt", String(filters.minBedrooms));
  if (filters.maxPriceIdr !== DEFAULT_FILTERS.maxPriceIdr) {
    params.set("maks", String(filters.maxPriceIdr));
  }
  if (filters.query.trim().length > 0) params.set("q", filters.query.trim());
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set("urut", filters.sort);

  const qs = params.toString();
  const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(null, "", nextUrl);
}
