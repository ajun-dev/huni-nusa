import { calculatePricePerSqm } from "@/domain/property/catalogEngine";
import {
  calculateFixedFloatingMortgage,
  formatCompactIdr,
  formatIdr,
} from "@/domain/property/kprEngine";
import type { PropertyItem } from "@/domain/property/types";
import { AffordabilityBadge } from "@/presentation/components/AffordabilityBadge";
import {
  ArchitecturalElevationSvg,
  BlueprintFloorplanSvg,
} from "@/presentation/components/ArchitecturalIllustration";

interface PropertyDetailViewProps {
  readonly property: PropertyItem;
  readonly isSaved: boolean;
  readonly isCompared: boolean;
  readonly onBack: () => void;
  readonly onToggleSave: () => void;
  readonly onToggleCompare: () => void;
  readonly onSimulateKpr: () => void;
  readonly onOpenSurvey: () => void;
  readonly onOpenGuide: () => void;
}

export function PropertyDetailView({
  property,
  isSaved,
  isCompared,
  onBack,
  onToggleSave,
  onToggleCompare,
  onSimulateKpr,
  onOpenSurvey,
  onOpenGuide,
}: PropertyDetailViewProps) {
  const perSqm = calculatePricePerSqm(property);
  const quickKpr = calculateFixedFloatingMortgage({
    propertyPriceIdr: property.priceIdr,
    downPaymentPercent: 20,
    tenorYears: 20,
    fixedYears: 3,
    fixedRatePercent: 5.75,
    floatingRatePercent: 11.25,
    monthlyIncomeIdr: 55_000_000,
  });

  const specs = [
    ["Luas Tanah (LT)", `${property.landAreaSqm} m²`],
    ["Luas Bangunan (LB)", `${property.buildingAreaSqm} m²`],
    ["Kamar Tidur", `${property.bedrooms} KT`],
    ["Kamar Mandi", `${property.bathrooms} KM`],
    ["Sertifikat", property.certificate],
    ["Orientasi Fasad", `Hadap ${property.orientation}`],
    [
      "Daya Listrik",
      `${new Intl.NumberFormat("id-ID").format(property.electricityVa)} VA`,
    ],
    ["Carport", `${property.carport} Mobil`],
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-11 rounded-xl border border-[#CEC7B9] bg-white px-4 py-2 text-sm font-semibold text-[#191816] hover:bg-[#EFECE6]"
          >
            ← Katalog Hunian
          </button>
          <div>
            <h1 className="text-xl font-bold text-[#191816] sm:text-2xl">
              {property.title}
            </h1>
            <p className="text-xs text-[#57534E]">
              {property.district} · {property.type} · Sertifikat {property.certificate}{" "}
              · Bangun {property.yearBuilt}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onToggleCompare}
            className={`min-h-11 rounded-xl px-4 py-2 text-xs font-semibold ${
              isCompared
                ? "bg-[#234E3F] text-white"
                : "border border-[#D2E3DB] bg-[#EBF3EF] text-[#234E3F]"
            }`}
          >
            {isCompared ? "✓ Dalam Perbandingan" : "+ Bandingkan"}
          </button>
          <button
            type="button"
            onClick={onToggleSave}
            className={`min-h-11 rounded-xl border px-4 py-2 text-xs font-semibold ${
              isSaved
                ? "border-[#8A6220] bg-[#F9F2E4] text-[#8A6220]"
                : "border-[#E4DFD5] bg-white text-[#57534E]"
            }`}
          >
            {isSaved ? "Tersimpan" : "Simpan Hunian"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Facade Elevation + Blueprint Floorplan + Tech Specs */}
        <div className="space-y-5 lg:col-span-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <section className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold text-[#191816]">
                Tampak Fasad Arsitektur
              </h2>
              <div className="aspect-[2/1] overflow-hidden rounded-xl bg-[#EFECE6]">
                <ArchitecturalElevationSvg
                  style={property.archStyle}
                  title={property.title}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold text-[#191816]">
                Denah Lantai Dasar (Skala Skematik)
              </h2>
              <div className="aspect-[19/11] overflow-hidden rounded-xl bg-[#FAF8F4]">
                <BlueprintFloorplanSvg property={property} />
              </div>
            </section>
          </div>

          <section className="rounded-2xl border border-[#E4DFD5] bg-white p-6">
            <h2 className="text-lg font-bold text-[#191816]">
              Spesifikasi Teknis &amp; Legalitas
            </h2>

            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {specs.map(([label, val]) => (
                <div key={label} className="rounded-xl bg-[#F7F5F1] p-3.5">
                  <dt className="text-xs text-[#57534E]">{label}</dt>
                  <dd className="tabular-nums mt-1 text-sm font-bold text-[#191816]">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-5 text-sm leading-relaxed text-[#57534E]">
              {property.description}
            </p>

            <ul className="mt-4 flex flex-wrap gap-2">
              {property.features.map((feat) => (
                <li
                  key={feat}
                  className="rounded-lg bg-[#EBF3EF] px-3 py-1 text-xs font-semibold text-[#234E3F]"
                >
                  {feat}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right: Price, Quick KPR Card, Cash-to-Close & Actions */}
        <aside className="space-y-4 lg:col-span-4">
          <section className="rounded-2xl border border-[#E4DFD5] bg-white p-5">
            <p className="text-xs font-semibold text-[#57534E]">
              Harga Penawaran Resmi
            </p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#191816]">
              {formatIdr(property.priceIdr)}
            </p>
            <p className="tabular-nums mt-1.5 text-xs leading-relaxed text-[#57534E]">
              {formatIdr(perSqm)} / m² tanah · Estimasi kas awal (DP 20% + BPHTB 5% +
              AJB):{" "}
              <strong className="text-[#191816]">
                {formatCompactIdr(quickKpr.closingCosts.totalCashToCloseIdr)}
              </strong>
            </p>
          </section>

          <section className="rounded-2xl border border-[#E4DFD5] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#57534E]">
                Estimasi Cicilan Masa Fixed
              </p>
              <AffordabilityBadge assessment={quickKpr.fixedAffordability} />
            </div>
            <p className="tabular-nums mt-2 text-2xl font-bold text-[#191816]">
              {formatIdr(quickKpr.fixedMonthlyPaymentIdr)}
              <span className="text-sm font-medium text-[#57534E]">/bln</span>
            </p>
            <p className="tabular-nums mt-1 text-xs text-[#57534E]">
              DP 20% · Tenor 20 thn · Fixed 5,75% (3 thn) · Floating{" "}
              {formatCompactIdr(quickKpr.floatingMonthlyPaymentIdr)}/bln
            </p>
          </section>

          <section className="space-y-2.5 rounded-2xl border border-[#E4DFD5] bg-white p-5">
            <button
              type="button"
              onClick={onSimulateKpr}
              className="min-h-11 w-full rounded-xl bg-[#234E3F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3C30]"
            >
              Simulasikan KPR Properti Ini →
            </button>
            <button
              type="button"
              onClick={onOpenSurvey}
              className="min-h-11 w-full rounded-xl border border-[#CEC7B9] bg-white px-4 py-2.5 text-sm font-semibold text-[#191816] hover:bg-[#F7F5F1]"
            >
              Jadwalkan Survei Lokasi (WIB)
            </button>
            <button
              type="button"
              onClick={onOpenGuide}
              className="min-h-11 w-full rounded-xl border border-[#D2E3DB] bg-[#EBF3EF] px-4 py-2.5 text-sm font-semibold text-[#234E3F] hover:bg-[#D2E3DB]"
            >
              Lihat Rincian BPHTB &amp; Legalitas →
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
