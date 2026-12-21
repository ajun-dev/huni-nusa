import { useEffect, useMemo, useState } from "react";
import { usePropertyCatalog } from "@/application/usePropertyCatalog";
import { usePropertyWorkspace } from "@/application/usePropertyWorkspace";
import {
  DEFAULT_FILTERS,
  filterAndSortProperties,
} from "@/domain/property/catalogEngine";
import type {
  PropertyCatalogRepository,
  PropertyWorkspaceRepository,
} from "@/domain/property/ports";
import type { PropertyFilters } from "@/domain/property/types";
import { HttpPropertyCatalogRepository } from "@/infrastructure/network/httpPropertyCatalogRepository";
import { LocalStorageWorkspaceRepository } from "@/infrastructure/storage/localWorkspaceRepository";
import {
  readFiltersFromUrl,
  syncFiltersToUrl,
} from "@/infrastructure/url/catalogQueryAdapter";
import { ErrorBoundary } from "@/presentation/components/ErrorBoundary";
import { SurveyModal } from "@/presentation/components/SurveyModal";
import { TopNav, type ActiveViewTab } from "@/presentation/components/TopNav";
import { CatalogView } from "@/presentation/views/CatalogView";
import { CompareView } from "@/presentation/views/CompareView";
import { KprSimulatorView } from "@/presentation/views/KprSimulatorView";
import { LegalCostsGuideView } from "@/presentation/views/LegalCostsGuideView";
import { PropertyDetailView } from "@/presentation/views/PropertyDetailView";
import { SavedVisitsView } from "@/presentation/views/SavedVisitsView";

const defaultCatalogRepo = new HttpPropertyCatalogRepository();
const defaultWorkspaceRepo = new LocalStorageWorkspaceRepository();

interface HuniNusaAppProps {
  readonly catalogRepo?: PropertyCatalogRepository;
  readonly workspaceRepo?: PropertyWorkspaceRepository;
}

function CatalogSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat katalog hunian arsitektur"
      className="grid grid-cols-1 gap-6 md:grid-cols-3"
    >
      {[1, 2, 3].map((k) => (
        <div key={k} className="h-96 animate-pulse rounded-2xl bg-[#E4DFD5]" />
      ))}
    </div>
  );
}

export function HuniNusaApp({
  catalogRepo = defaultCatalogRepo,
  workspaceRepo = defaultWorkspaceRepo,
}: HuniNusaAppProps) {
  const [activeTab, setActiveTab] = useState<ActiveViewTab>("eksplorasi");
  const [detailPropertyId, setDetailPropertyId] = useState<string | null>(null);
  const [kprPropertyId, setKprPropertyId] = useState<string>("rumah-halaman-teduh-bsd");
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [filters, setFilters] = useState<PropertyFilters>(() =>
    readFiltersFromUrl(typeof window !== "undefined" ? window.location.search : ""),
  );

  const { catalog, isLoading, warning } = usePropertyCatalog(catalogRepo);
  const ws = usePropertyWorkspace(workspaceRepo);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncFiltersToUrl(filters);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [filters]);

  const allProperties = useMemo(() => catalog?.properties ?? [], [catalog]);

  const filteredProperties = useMemo(
    () => filterAndSortProperties(allProperties, filters),
    [allProperties, filters],
  );

  const comparedProperties = useMemo(
    () => allProperties.filter((p) => ws.workspace.compareIds.includes(p.id)),
    [allProperties, ws.workspace.compareIds],
  );

  const savedProperties = useMemo(
    () => allProperties.filter((p) => ws.workspace.savedIds.includes(p.id)),
    [allProperties, ws.workspace.savedIds],
  );

  const detailProperty = useMemo(
    () =>
      detailPropertyId
        ? (allProperties.find((p) => p.id === detailPropertyId) ?? null)
        : null,
    [allProperties, detailPropertyId],
  );

  const handleChangeFilter = <K extends keyof PropertyFilters>(
    key: K,
    value: PropertyFilters[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleToggleCompare = (propertyId: string) => {
    const res = ws.toggleCompare(propertyId);
    if (!res.ok && res.message) setNotice(res.message);
  };

  const handleTabSwitch = (tab: ActiveViewTab) => {
    setActiveTab(tab);
    setDetailPropertyId(null);
  };

  const handleSimulateFromProperty = (propertyId: string) => {
    setKprPropertyId(propertyId);
    setDetailPropertyId(null);
    setActiveTab("kpr");
  };

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[#F7F5F1] text-[#191816]">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#234E3F] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Lewati ke konten utama
        </a>

        <TopNav
          activeTab={activeTab}
          compareCount={ws.workspace.compareIds.length}
          savedCount={ws.workspace.savedIds.length}
          onSelectTab={handleTabSwitch}
          onOpenSurvey={() => setIsSurveyOpen(true)}
        />

        <main
          id="konten-utama"
          className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-10"
        >
          {warning && (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-xs font-medium text-[#B45309]"
            >
              {warning.title}: {warning.detail}
            </div>
          )}

          {notice && (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#D2E3DB] bg-[#EBF3EF] px-4 py-3 text-sm font-medium text-[#234E3F]"
            >
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Tutup pemberitahuan"
                className="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[#D2E3DB]"
              >
                Tutup
              </button>
            </div>
          )}

          {isLoading ? (
            <CatalogSkeleton />
          ) : detailProperty ? (
            <PropertyDetailView
              property={detailProperty}
              isSaved={ws.workspace.savedIds.includes(detailProperty.id)}
              isCompared={ws.workspace.compareIds.includes(detailProperty.id)}
              onBack={() => setDetailPropertyId(null)}
              onToggleSave={() => ws.toggleSaved(detailProperty.id)}
              onToggleCompare={() => handleToggleCompare(detailProperty.id)}
              onSimulateKpr={() => handleSimulateFromProperty(detailProperty.id)}
              onOpenSurvey={() => setIsSurveyOpen(true)}
              onOpenGuide={() => {
                setDetailPropertyId(null);
                setActiveTab("panduan");
              }}
            />
          ) : (
            <>
              {activeTab === "eksplorasi" && (
                <CatalogView
                  allProperties={allProperties}
                  filteredProperties={filteredProperties}
                  filters={filters}
                  savedIds={ws.workspace.savedIds}
                  compareIds={ws.workspace.compareIds}
                  onChangeFilter={handleChangeFilter}
                  onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                  onSelectProperty={(id) => setDetailPropertyId(id)}
                  onToggleSave={ws.toggleSaved}
                  onToggleCompare={handleToggleCompare}
                  onOpenCompare={() => setActiveTab("bandingkan")}
                />
              )}

              {activeTab === "bandingkan" && (
                <CompareView
                  items={comparedProperties}
                  onRemove={handleToggleCompare}
                  onClearAll={ws.clearCompare}
                  onSimulateKpr={handleSimulateFromProperty}
                  onBackToCatalog={() => setActiveTab("eksplorasi")}
                />
              )}

              {activeTab === "kpr" && (
                <KprSimulatorView
                  key={kprPropertyId}
                  properties={allProperties}
                  selectedPropertyId={kprPropertyId}
                  onSelectProperty={setKprPropertyId}
                  onExportNotice={setNotice}
                />
              )}

              {activeTab === "tersimpan" && (
                <SavedVisitsView
                  savedProperties={savedProperties}
                  bookings={ws.workspace.bookings}
                  onSelectProperty={(id) => setDetailPropertyId(id)}
                  onToggleSave={ws.toggleSaved}
                  onOpenSurvey={() => setIsSurveyOpen(true)}
                  onGoToCatalog={() => setActiveTab("eksplorasi")}
                />
              )}

              {activeTab === "panduan" && (
                <LegalCostsGuideView
                  sampleProperty={
                    allProperties.find((p) => p.id === kprPropertyId) ??
                    allProperties[0]
                  }
                  onOpenKpr={() => setActiveTab("kpr")}
                />
              )}
            </>
          )}
        </main>

        <footer className="border-t border-[#E4DFD5] bg-white py-4">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 text-xs text-[#57534E] sm:px-6 lg:px-10">
            <span>
              HuniNusa v1.0.0 · Eksplorasi Hunian Arsitektur &amp; Simulasi KPR
              Transparan
            </span>
            <span>
              Simulasi edukatif frontend lokal · Data tidak dikirim ke pihak ketiga
            </span>
          </div>
        </footer>

        <SurveyModal
          isOpen={isSurveyOpen}
          properties={allProperties}
          defaultPropertyId={
            detailProperty?.id ?? allProperties[0]?.id ?? "rumah-halaman-teduh-bsd"
          }
          onClose={() => setIsSurveyOpen(false)}
          onSubmit={(payload) => {
            const res = ws.createBooking(payload);
            if (res.ok && res.booking) {
              setNotice(
                `Jadwal survei ${res.booking.code} untuk ${res.booking.propertyTitle} (${res.booking.dateIso} · ${res.booking.timeSlotWib}) tersimpan.`,
              );
              setDetailPropertyId(null);
              setActiveTab("tersimpan");
            }
            return res;
          }}
        />
      </div>
    </ErrorBoundary>
  );
}

export default HuniNusaApp;
