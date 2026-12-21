import { useEffect, useState } from "react";
import type { PropertyCatalogRepository } from "@/domain/property/ports";
import type { ProblemDetails, PropertyCatalog } from "@/domain/property/types";

export interface UsePropertyCatalogState {
  readonly catalog: PropertyCatalog | null;
  readonly isLoading: boolean;
  readonly warning: ProblemDetails | null;
}

export function usePropertyCatalog(
  repository: PropertyCatalogRepository,
): UsePropertyCatalogState {
  const [state, setState] = useState<UsePropertyCatalogState>({
    catalog: null,
    isLoading: true,
    warning: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    repository
      .load(controller.signal)
      .then((res) => {
        if (!mounted) return;
        setState({
          catalog: res.catalog,
          isLoading: false,
          warning: res.warning ?? null,
        });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (!mounted) return;
        setState({
          catalog: null,
          isLoading: false,
          warning: {
            type: "https://huni-nusa.vercel.app/problems/load-error",
            title: "Gagal memuat katalog properti",
            status: 500,
            detail: "Terjadi kendala saat mengambil daftar hunian.",
          },
        });
      });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [repository]);

  return state;
}
