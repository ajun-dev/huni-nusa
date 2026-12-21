import type { PropertyWorkspaceRepository } from "@/domain/property/ports";
import type { WorkspaceState } from "@/domain/property/types";
import { workspaceStateSchema } from "@/infrastructure/validation/propertySchemas";

const STORAGE_KEY = "huni_nusa_workspace_v1";

export const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  savedIds: ["rumah-halaman-teduh-bsd", "townhouse-paviliun-bintaro"],
  compareIds: ["rumah-halaman-teduh-bsd", "townhouse-paviliun-bintaro"],
  bookings: [
    {
      id: "visit-seed-1",
      code: "#HN-2026-4812",
      propertyId: "rumah-halaman-teduh-bsd",
      propertyTitle: "Rumah Halaman Teduh BSD",
      visitorName: "Arjuna Dwi Wijaksono",
      phoneNumber: "0851-7430-4536",
      dateIso: "2026-12-26",
      timeSlotWib: "10:00 WIB",
      notes: "Ingin melihat pencahayaan ruang keluarga dan area taman dalam.",
    },
  ],
};

export class LocalStorageWorkspaceRepository implements PropertyWorkspaceRepository {
  read(): WorkspaceState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return INITIAL_WORKSPACE_STATE;
      const parsed = workspaceStateSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : INITIAL_WORKSPACE_STATE;
    } catch {
      return INITIAL_WORKSPACE_STATE;
    }
  }

  write(state: WorkspaceState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore private browsing storage quota errors gracefully
    }
  }
}

export class InMemoryWorkspaceRepository implements PropertyWorkspaceRepository {
  private state: WorkspaceState;

  constructor(initial: WorkspaceState = INITIAL_WORKSPACE_STATE) {
    this.state = initial;
  }

  read(): WorkspaceState {
    return this.state;
  }

  write(state: WorkspaceState): void {
    this.state = state;
  }
}
