import { useCallback, useState } from "react";
import type { PropertyWorkspaceRepository } from "@/domain/property/ports";
import type { VisitBooking, WorkspaceState } from "@/domain/property/types";
import { visitBookingInputSchema } from "@/infrastructure/validation/propertySchemas";

const MAX_COMPARE_ITEMS = 3;

function createBookingCode(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return `#HN-2026-${1000 + (hash % 9000)}`;
}

export interface BookingSubmitPayload {
  readonly propertyId: string;
  readonly propertyTitle: string;
  readonly visitorName: string;
  readonly phoneNumber: string;
  readonly dateIso: string;
  readonly timeSlotWib: string;
  readonly notes: string;
}

export interface UsePropertyWorkspaceResult {
  readonly workspace: WorkspaceState;
  readonly toggleSaved: (propertyId: string) => void;
  readonly toggleCompare: (propertyId: string) => {
    ok: boolean;
    message?: string;
  };
  readonly clearCompare: () => void;
  readonly createBooking: (payload: BookingSubmitPayload) => {
    ok: boolean;
    booking?: VisitBooking;
    errorMessage?: string;
  };
}

export function usePropertyWorkspace(
  repository: PropertyWorkspaceRepository,
): UsePropertyWorkspaceResult {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => repository.read());

  const persist = useCallback(
    (updater: (prev: WorkspaceState) => WorkspaceState) => {
      setWorkspace((prev) => {
        const next = updater(prev);
        repository.write(next);
        return next;
      });
    },
    [repository],
  );

  const toggleSaved = useCallback(
    (propertyId: string) => {
      persist((prev) => {
        const exists = prev.savedIds.includes(propertyId);
        return {
          ...prev,
          savedIds: exists
            ? prev.savedIds.filter((id) => id !== propertyId)
            : [propertyId, ...prev.savedIds],
        };
      });
    },
    [persist],
  );

  const toggleCompare = useCallback(
    (propertyId: string): { ok: boolean; message?: string } => {
      const exists = workspace.compareIds.includes(propertyId);
      if (!exists && workspace.compareIds.length >= MAX_COMPARE_ITEMS) {
        return {
          ok: false,
          message:
            "Maksimal 3 properti dapat dibandingkan sekaligus. Hapus salah satu untuk mengganti.",
        };
      }
      persist((prev) => ({
        ...prev,
        compareIds: prev.compareIds.includes(propertyId)
          ? prev.compareIds.filter((id) => id !== propertyId)
          : [...prev.compareIds, propertyId],
      }));
      return { ok: true };
    },
    [workspace.compareIds, persist],
  );

  const clearCompare = useCallback(() => {
    persist((prev) => ({ ...prev, compareIds: [] }));
  }, [persist]);

  const createBooking = useCallback(
    (payload: BookingSubmitPayload) => {
      const parsed = visitBookingInputSchema.safeParse(payload);
      if (!parsed.success) {
        return {
          ok: false,
          errorMessage:
            parsed.error.issues[0]?.message ?? "Periksa kembali data survei.",
        };
      }
      const booking: VisitBooking = {
        id: `visit-${Date.now()}`,
        code: createBookingCode(
          `${payload.propertyId}-${payload.visitorName}-${workspace.bookings.length + 1}`,
        ),
        propertyId: parsed.data.propertyId,
        propertyTitle: payload.propertyTitle,
        visitorName: parsed.data.visitorName,
        phoneNumber: parsed.data.phoneNumber,
        dateIso: parsed.data.dateIso,
        timeSlotWib: parsed.data.timeSlotWib,
        notes: parsed.data.notes,
      };
      persist((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
      }));
      return { ok: true, booking };
    },
    [workspace.bookings.length, persist],
  );

  return {
    workspace,
    toggleSaved,
    toggleCompare,
    clearCompare,
    createBooking,
  };
}
