import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { HuniNusaApp } from "@/App";
import type { PropertyCatalogRepository } from "@/domain/property/ports";
import { FALLBACK_PROPERTY_CATALOG } from "@/infrastructure/network/fallbackCatalog";
import { InMemoryWorkspaceRepository } from "@/infrastructure/storage/localWorkspaceRepository";

function createStaticCatalogRepo(): PropertyCatalogRepository {
  return {
    async load() {
      return { catalog: FALLBACK_PROPERTY_CATALOG, source: "api" };
    },
  };
}

describe("HuniNusaApp — End-to-End Explorer, Compare, KPR & Survey Flows", () => {
  it("filters catalog, opens 3-home comparison matrix, and launches KPR simulator", async () => {
    const user = userEvent.setup();
    render(
      <HuniNusaApp
        catalogRepo={createStaticCatalogRepo()}
        workspaceRepo={new InMemoryWorkspaceRepository()}
      />,
    );

    expect(
      await screen.findByRole("heading", {
        name: /Eksplorasi Hunian Arsitektur/i,
      }),
    ).toBeInTheDocument();

    // Filter by BSD City
    await user.selectOptions(
      screen.getByRole("combobox", { name: /Lokasi/i }),
      "BSD City",
    );
    expect(
      screen.getByRole("button", { name: /^Rumah Halaman Teduh BSD$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Sky Loft Taman BSD$/i }),
    ).toBeInTheDocument();

    // Reset to all locations, open Compare view
    await user.selectOptions(
      screen.getByRole("combobox", { name: /Lokasi/i }),
      "semua",
    );
    await user.click(screen.getByRole("button", { name: /Bandingkan Sekarang →/i }));
    expect(
      await screen.findByRole("heading", {
        name: /Bandingkan Properti Side-by-Side/i,
      }),
    ).toBeInTheDocument();

    // Launch KPR Simulator from comparison matrix
    const kprButtons = screen.getAllByRole("button", {
      name: /Simulasikan KPR →/i,
    });
    const firstKprBtn = kprButtons[0];
    if (!firstKprBtn) throw new Error("Expected Simulasikan KPR button");
    await user.click(firstKprBtn);

    expect(
      await screen.findByRole("heading", {
        name: /Kalkulator KPR Transparan/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Jadwal Amortisasi Tahunan/i)).toBeInTheDocument();
  });

  it("validates and saves a simulated Site Visit booking in Tersimpan view", async () => {
    const user = userEvent.setup();
    render(
      <HuniNusaApp
        catalogRepo={createStaticCatalogRepo()}
        workspaceRepo={new InMemoryWorkspaceRepository()}
      />,
    );

    await screen.findByRole("heading", {
      name: /Eksplorasi Hunian Arsitektur/i,
    });

    await user.click(screen.getByRole("button", { name: /^Jadwalkan Survei$/i }));
    const dialog = screen.getByRole("dialog", {
      name: /Jadwalkan Survei Lokasi/i,
    });

    await user.type(within(dialog).getByLabelText(/Nama Lengkap/i), "Budi Santoso");
    await user.type(within(dialog).getByLabelText(/Nomor HP/i), "0812-9988-7766");
    await user.click(
      within(dialog).getByRole("button", {
        name: /Konfirmasi Jadwal Survei →/i,
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: /Jadwal Survei & Hunian Tersimpan/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Budi Santoso/i)).toBeInTheDocument();
  });
});
