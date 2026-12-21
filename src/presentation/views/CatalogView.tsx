import { calculatePricePerSqm } from "@/domain/property/catalogEngine";
import {
  calculateAnnuityPayment,
  formatCompactIdr,
  formatIdr,
} from "@/domain/property/kprEngine";
import type {
  PropertyFilters,
  PropertyItem,
  SortOption,
} from "@/domain/property/types";
import { ArchitecturalElevationSvg } from "@/presentation/components/ArchitecturalIllustration";
import { CompareTray } from "@/presentation/components/CompareTray";

const LOCATIONS = [
  "BSD City",
  "Bintaro Jaya",
  "Kemang",
  "Bandung Utara",
  "Canggu",
  "Yogyakarta",
] as const;

const PROPERTY_TYPES = ["Rumah Tapak", "Townhouse", "Vila", "Apartemen"] as const;

interface CatalogViewProps {
  readonly allProperties: readonly PropertyItem[];
  readonly filteredProperties: readonly PropertyItem[];
  readonly filters: PropertyFilters;
  readonly savedIds: readonly string[];
  readonly compareIds: readonly string[];
  readonly onChangeFilter: <K extends keyof PropertyFilters>(
    key: K,
    value: PropertyFilters[K],
  ) => void;
  readonly onResetFilters: () => void;
  readonly onSelectProperty: (propertyId: string) => void;
  readonly onToggleSave: (propertyId: string) => void;
  readonly onToggleCompare: (propertyId: string) => void;
  readonly onOpenCompare: () => void;
}

export function CatalogView({
  allProperties,
  filteredProperties,
  filters,
  savedIds,
  compareIds,
  onChangeFilter,
  onResetFilters,
  onSelectProperty,
  onToggleSave,
  onToggleCompare,
  onOpenCompare,
}: CatalogViewProps) {
  const comparedItems = allProperties.filter((p) => compareIds.includes(p.id));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#191816] sm:text-3xl">
            Eksplorasi Hunian Arsitektur
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            12 hunian terkurasi di 6 kawasan pilihan Indonesia dengan spesifikasi
            teknis, harga per m², dan sertifikat SHM/HGB transparan.
          </p>
        </div>
        <span className="tabular-nums rounded-full bg-[#EBF3EF] px-3.5 py-1.5 text-xs font-semibold text-[#234E3F]">
          Menampilkan {filteredProperties.length} dari {allProperties.length} properti
        </span>
      </div>

      {/* URL-Synced Editorial Filter Bar */}
      <section
        aria-label="Filter pencarian hunian"
        className="mt-6 rounded-2xl border border-[#E4DFD5] bg-white p-4 shadow-[0_1px_3px_rgba(25,24,22,0.04)]"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label
              htmlFor="filter-search"
              className="mb-1 block text-xs font-medium text-[#57534E]"
            >
              Cari Kawasan / Fitur
            </label>
            <input
              id="filter-search"
              type="search"
              value={filters.query}
              onChange={(e) => onChangeFilter("query", e.target.value)}
              placeholder="Misal: taman, BSD, kolam"
              className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="filter-location"
              className="mb-1 block text-xs font-medium text-[#57534E]"
            >
              Lokasi
            </label>
            <select
              id="filter-location"
              value={filters.location}
              onChange={(e) => onChangeFilter("location", e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
            >
              <option value="semua">Semua Kawasan (6)</option>
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-type"
              className="mb-1 block text-xs font-medium text-[#57534E]"
            >
              Tipe Hunian
            </label>
            <select
              id="filter-type"
              value={filters.type}
              onChange={(e) => onChangeFilter("type", e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
            >
              <option value="semua">Semua Tipe</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-cert"
              className="mb-1 block text-xs font-medium text-[#57534E]"
            >
              Sertifikat
            </label>
            <select
              id="filter-cert"
              value={filters.certificate}
              onChange={(e) => onChangeFilter("certificate", e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
            >
              <option value="semua">SHM &amp; HGB</option>
              <option value="SHM">SHM Saja</option>
              <option value="HGB">HGB Saja</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-bedrooms"
              className="mb-1 block text-xs font-medium text-[#57534E]"
            >
              Min. Kamar Tidur
            </label>
            <select
              id="filter-bedrooms"
              value={filters.minBedrooms}
              onChange={(e) => onChangeFilter("minBedrooms", Number(e.target.value))}
              className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
            >
              <option value={0}>Semua (2+ KT)</option>
              <option value={3}>Minimal 3 KT</option>
              <option value={4}>Minimal 4 KT</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-sort"
              className="mb-1 block text-xs font-medium text-[#57534E]"
            >
              Urutkan
            </label>
            <select
              id="filter-sort"
              value={filters.sort}
              onChange={(e) => onChangeFilter("sort", e.target.value as SortOption)}
              className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
            >
              <option value="price-per-sqm-asc">Harga/m² Terendah</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
              <option value="land-desc">Luas Tanah Terbesar</option>
            </select>
          </div>
        </div>
      </section>

      {/* Catalog Grid or Empty State */}
      {filteredProperties.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-[#E4DFD5] bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-[#191816]">
            Belum ada hunian yang cocok dengan filter ini
          </h2>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Coba longgarkan pilihan lokasi, sertifikat, atau kata kunci pencarian Anda.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 min-h-11 rounded-xl bg-[#234E3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3C30]"
          >
            Atur Ulang Semua Filter
          </button>
        </section>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProperties.map((item) => {
            const isCompared = compareIds.includes(item.id);
            const isSaved = savedIds.includes(item.id);
            const perSqm = calculatePricePerSqm(item);
            const estMonthly = calculateAnnuityPayment(
              Math.round(item.priceIdr * 0.8),
              5.75,
              240,
            );

            return (
              <article
                key={item.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white transition-all ${
                  isCompared
                    ? "border-[#234E3F] ring-1 ring-[#234E3F]"
                    : "border-[#E4DFD5] hover:border-[#CEC7B9]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProperty(item.id)}
                  aria-label={`Lihat detail hunian ${item.title}`}
                  className="aspect-[2/1] w-full overflow-hidden bg-[#EFECE6] text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#234E3F]"
                >
                  <ArchitecturalElevationSvg
                    style={item.archStyle}
                    title={item.title}
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#57534E]">
                        {item.location} · {item.type}
                      </span>
                      <span className="rounded-md bg-[#F9F2E4] px-2 py-0.5 text-[11px] font-semibold text-[#8A6220]">
                        {item.certificate}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProperty(item.id)}
                      className="mt-1.5 text-left text-lg font-bold text-[#191816] hover:text-[#234E3F]"
                    >
                      {item.title}
                    </button>

                    <p className="tabular-nums mt-1 text-xs text-[#57534E]">
                      LT {item.landAreaSqm} m² · LB {item.buildingAreaSqm} m² ·{" "}
                      {item.bedrooms} KT · {item.bathrooms} KM
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#EFECE6] pt-4">
                    <p className="tabular-nums text-base font-bold text-[#191816]">
                      {formatIdr(item.priceIdr)}
                    </p>
                    <p className="tabular-nums mt-0.5 text-xs text-[#57534E]">
                      {formatCompactIdr(perSqm)}/m² · KPR ~
                      {formatCompactIdr(estMonthly)}/bln
                    </p>

                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleCompare(item.id)}
                        aria-pressed={isCompared}
                        className={`min-h-10 flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                          isCompared
                            ? "bg-[#234E3F] text-white"
                            : "bg-[#EBF3EF] text-[#234E3F] hover:bg-[#D2E3DB]"
                        }`}
                      >
                        {isCompared ? "✓ Dibandingkan" : "+ Bandingkan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(item.id)}
                        aria-pressed={isSaved}
                        className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          isSaved
                            ? "border-[#8A6220] bg-[#F9F2E4] text-[#8A6220]"
                            : "border-[#E4DFD5] bg-white text-[#57534E] hover:text-[#191816]"
                        }`}
                      >
                        {isSaved ? "Tersimpan" : "Simpan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectProperty(item.id)}
                        className="min-h-10 rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-xs font-semibold text-[#191816] hover:bg-[#EFECE6]"
                      >
                        Detail →
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <CompareTray
        items={comparedItems}
        onRemove={onToggleCompare}
        onOpenCompare={onOpenCompare}
      />
    </div>
  );
}
