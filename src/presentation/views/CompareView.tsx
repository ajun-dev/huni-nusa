import {
  calculatePricePerSqm,
  evaluateComparisonWinners,
} from "@/domain/property/catalogEngine";
import {
  calculateAnnuityPayment,
  formatCompactIdr,
  formatIdr,
} from "@/domain/property/kprEngine";
import type { PropertyItem } from "@/domain/property/types";

interface CompareViewProps {
  readonly items: readonly PropertyItem[];
  readonly onRemove: (propertyId: string) => void;
  readonly onClearAll: () => void;
  readonly onSimulateKpr: (propertyId: string) => void;
  readonly onBackToCatalog: () => void;
}

export function CompareView({
  items,
  onRemove,
  onClearAll,
  onSimulateKpr,
  onBackToCatalog,
}: CompareViewProps) {
  if (items.length === 0) {
    return (
      <section className="rounded-2xl border border-[#E4DFD5] bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-[#191816]">
          Belum ada properti yang dibandingkan
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          Pilih hingga 3 properti dari halaman Eksplorasi untuk membandingkan harga/m²,
          luas tanah, legalitas, dan cicilan KPR secara berdampingan.
        </p>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="mt-5 min-h-11 rounded-xl bg-[#234E3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3C30]"
        >
          Pilih Properti di Katalog →
        </button>
      </section>
    );
  }

  const winners = evaluateComparisonWinners(items);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#191816]">
            Bandingkan Properti Side-by-Side ({items.length}/3)
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Sorotan hijau sage menandai nilai paling optimal di setiap parameter
            evaluasi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="min-h-11 rounded-xl border border-[#CEC7B9] bg-white px-4 py-2 text-xs font-semibold text-[#191816] hover:bg-[#EFECE6]"
          >
            + Tambah / Ubah Pilihan
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-11 rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-4 py-2 text-xs font-semibold text-[#57534E] hover:text-[#191816]"
          >
            Kosongkan
          </button>
        </div>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-[#E4DFD5] bg-white p-5 shadow-[0_1px_3px_rgba(25,24,22,0.04)]">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E4DFD5] bg-[#F7F5F1]">
              <th className="w-52 rounded-l-xl px-4 py-3.5 text-xs font-semibold text-[#57534E]">
                Parameter Evaluasi
              </th>
              {items.map((item) => (
                <th key={item.id} className="px-4 py-3.5 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#191816]">{item.title}</p>
                      <p className="mt-0.5 text-xs font-normal text-[#57534E]">
                        {item.location} · {item.type}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Hapus ${item.title}`}
                      className="rounded-md px-2 py-1 text-xs text-[#57534E] hover:bg-[#EFECE6] hover:text-[#191816]"
                    >
                      ✕
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE6]">
            <tr>
              <th className="px-4 py-3.5 font-semibold text-[#57534E]">
                Harga Resmi (IDR)
              </th>
              {items.map((item) => {
                const win = item.id === winners.lowestPriceId;
                return (
                  <td key={item.id} className="tabular-nums px-4 py-3.5">
                    <span
                      className={
                        win
                          ? "inline-block rounded-lg bg-[#EBF3EF] px-2.5 py-1 font-bold text-[#234E3F]"
                          : "font-semibold text-[#191816]"
                      }
                    >
                      {formatIdr(item.priceIdr)}
                      {win ? " (Terendah)" : ""}
                    </span>
                  </td>
                );
              })}
            </tr>

            <tr>
              <th className="px-4 py-3.5 font-semibold text-[#57534E]">
                Harga per m² Tanah
              </th>
              {items.map((item) => {
                const win = item.id === winners.lowestPricePerSqmId;
                return (
                  <td key={item.id} className="tabular-nums px-4 py-3.5">
                    <span
                      className={
                        win
                          ? "inline-block rounded-lg bg-[#EBF3EF] px-2.5 py-1 font-bold text-[#234E3F]"
                          : "text-[#191816]"
                      }
                    >
                      {formatCompactIdr(calculatePricePerSqm(item))}/m²
                      {win ? " (Terbaik)" : ""}
                    </span>
                  </td>
                );
              })}
            </tr>

            <tr>
              <th className="px-4 py-3.5 font-semibold text-[#57534E]">
                Luas Tanah (LT)
              </th>
              {items.map((item) => {
                const win = item.id === winners.largestLandId;
                return (
                  <td key={item.id} className="tabular-nums px-4 py-3.5">
                    <span
                      className={
                        win
                          ? "inline-block rounded-lg bg-[#EBF3EF] px-2.5 py-1 font-bold text-[#234E3F]"
                          : "text-[#191816]"
                      }
                    >
                      {item.landAreaSqm} m²{win ? " (Terluas)" : ""}
                    </span>
                  </td>
                );
              })}
            </tr>

            <tr>
              <th className="px-4 py-3.5 font-semibold text-[#57534E]">
                Luas Bangunan (LB)
              </th>
              {items.map((item) => {
                const win = item.id === winners.largestBuildingId;
                return (
                  <td key={item.id} className="tabular-nums px-4 py-3.5">
                    <span
                      className={
                        win
                          ? "inline-block rounded-lg bg-[#EBF3EF] px-2.5 py-1 font-bold text-[#234E3F]"
                          : "text-[#191816]"
                      }
                    >
                      {item.buildingAreaSqm} m²{win ? " (Terluas)" : ""}
                    </span>
                  </td>
                );
              })}
            </tr>

            <tr>
              <th className="px-4 py-3.5 font-semibold text-[#57534E]">
                Kamar &amp; Sertifikat
              </th>
              {items.map((item) => (
                <td key={item.id} className="tabular-nums px-4 py-3.5">
                  {item.bedrooms} KT · {item.bathrooms} KM · {item.certificate}
                </td>
              ))}
            </tr>

            <tr>
              <th className="px-4 py-3.5 font-semibold text-[#57534E]">
                Listrik &amp; Orientasi
              </th>
              {items.map((item) => (
                <td key={item.id} className="tabular-nums px-4 py-3.5">
                  {new Intl.NumberFormat("id-ID").format(item.electricityVa)} VA · Hadap{" "}
                  {item.orientation}
                </td>
              ))}
            </tr>

            <tr>
              <th className="px-4 py-3.5 font-semibold text-[#57534E]">
                Estimasi KPR (Fixed 20 thn)
              </th>
              {items.map((item) => {
                const monthly = calculateAnnuityPayment(
                  Math.round(item.priceIdr * 0.8),
                  5.75,
                  240,
                );
                return (
                  <td
                    key={item.id}
                    className="tabular-nums px-4 py-3.5 font-semibold text-[#191816]"
                  >
                    {formatIdr(monthly)}/bln
                  </td>
                );
              })}
            </tr>

            <tr>
              <th className="px-4 py-4 font-semibold text-[#57534E]">Aksi Cepat</th>
              {items.map((item) => (
                <td key={item.id} className="px-4 py-4">
                  <button
                    type="button"
                    onClick={() => onSimulateKpr(item.id)}
                    className="min-h-10 rounded-xl bg-[#234E3F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A3C30]"
                  >
                    Simulasikan KPR →
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
