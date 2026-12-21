import type {
  CatalogLoadResult,
  PropertyCatalogRepository,
} from "@/domain/property/ports";
import type { ProblemDetails } from "@/domain/property/types";
import { propertyCatalogSchema } from "@/infrastructure/validation/propertySchemas";
import { FALLBACK_PROPERTY_CATALOG } from "./fallbackCatalog";

const DEFAULT_ENDPOINT = "/api/v1/properties.json";

function buildProblem(
  status: number,
  title: string,
  detail: string,
  instance: string,
): ProblemDetails {
  return {
    type: "https://huni-nusa.vercel.app/problems/catalog-unavailable",
    title,
    status,
    detail,
    instance,
  };
}

export class HttpPropertyCatalogRepository implements PropertyCatalogRepository {
  private readonly endpoint: string;

  constructor(endpoint = DEFAULT_ENDPOINT) {
    this.endpoint = endpoint;
  }

  async load(signal?: AbortSignal): Promise<CatalogLoadResult> {
    try {
      const init: RequestInit = {
        headers: { Accept: "application/json" },
        ...(signal ? { signal } : {}),
      };
      const res = await fetch(this.endpoint, init);
      if (!res.ok) {
        return {
          catalog: FALLBACK_PROPERTY_CATALOG,
          source: "fallback",
          warning: buildProblem(
            res.status,
            "Katalog utama tidak terjangkau",
            `Endpoint mengembalikan status HTTP ${res.status}. Menampilkan salinan katalog lokal.`,
            this.endpoint,
          ),
        };
      }

      const raw: unknown = await res.json();
      const parsed = propertyCatalogSchema.safeParse(raw);
      if (!parsed.success) {
        return {
          catalog: FALLBACK_PROPERTY_CATALOG,
          source: "fallback",
          warning: buildProblem(
            422,
            "Format katalog tidak valid",
            "Data properti gagal validasi skema Zod. Menampilkan katalog cadangan.",
            this.endpoint,
          ),
        };
      }

      return { catalog: parsed.data, source: "api" };
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }
      return {
        catalog: FALLBACK_PROPERTY_CATALOG,
        source: "fallback",
        warning: buildProblem(
          503,
          "Mode offline aktif",
          "Gagal memuat data terbaru. Aplikasi tetap berjalan memakai katalog lokal.",
          this.endpoint,
        ),
      };
    }
  }
}
