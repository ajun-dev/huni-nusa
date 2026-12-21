import type { ProblemDetails, PropertyCatalog, WorkspaceState } from "./types";

export interface CatalogLoadResult {
  readonly catalog: PropertyCatalog;
  readonly source: "api" | "fallback";
  readonly warning?: ProblemDetails | undefined;
}

export interface PropertyCatalogRepository {
  load(signal?: AbortSignal): Promise<CatalogLoadResult>;
}

export interface PropertyWorkspaceRepository {
  read(): WorkspaceState;
  write(state: WorkspaceState): void;
}
