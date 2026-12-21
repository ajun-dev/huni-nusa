import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  calculateFixedFloatingMortgage,
  formatCompactIdr,
  formatIdr,
} from "@/domain/property/kprEngine";
import type { KprInput, PropertyItem } from "@/domain/property/types";
import { serializeKprSummaryToCsv } from "@/infrastructure/csv/kprCsvSerializer";
import { AffordabilityBadge } from "@/presentation/components/AffordabilityBadge";

interface KprSimulatorViewProps {
  readonly properties: readonly PropertyItem[];
  readonly selectedPropertyId: string;
  readonly onSelectProperty: (propertyId: string) => void;
  readonly onExportNotice: (message: string) => void;
}

export function KprSimulatorView({
  properties,
  selectedPropertyId,
  onSelectProperty,
  onExportNotice,
}: KprSimulatorViewProps) {
  const chosen = properties.find((p) => p.id === selectedPropertyId) ?? properties[0];

  const [propertyPriceIdr, setPropertyPriceIdr] = useState<number>(
    chosen?.priceIdr ?? 2_850_000_000,
  );
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
  const [tenorYears, setTenorYears] = useState<number>(20);
  const [fixedYears, setFixedYears] = useState<number>(3);
  const [fixedRatePercent, setFixedRatePercent] = useState<number>(5.75);
  const [floatingRatePercent, setFloatingRatePercent] = useState<number>(11.25);
  const [monthlyIncomeIdr, setMonthlyIncomeIdr] = useState<number>(60_000_000);
  const [showAllYears, setShowAllYears] = useState<boolean>(false);

  const handlePropertySwitch = (nextId: string) => {
    onSelectProperty(nextId);
    const nextProp = properties.find((p) => p.id === nextId);
    if (nextProp) setPropertyPriceIdr(nextProp.priceIdr);
  };

  const kprInput: KprInput = useMemo(
    () => ({
      propertyPriceIdr,
      downPaymentPercent,
      tenorYears,
      fixedYears: Math.min(fixedYears, tenorYears),
      fixedRatePercent,
      floatingRatePercent,
      monthlyIncomeIdr,
    }),
    [
      propertyPriceIdr,
      downPaymentPercent,
      tenorYears,
      fixedYears,
      fixedRatePercent,
      floatingRatePercent,
      monthlyIncomeIdr,
    ],
  );

  const result = useMemo(() => calculateFixedFloatingMortgage(kprInput), [kprInput]);

  const chartData = useMemo(
    () =>
      result.annualSchedule.map((row) => ({
        name: `Thn ${row.year}`,
        Pokok: Math.round(row.principalPaidIdr / 1_000_000),
        Bunga: Math.round(row.interestPaidIdr / 1_000_000),
      })),
    [result.annualSchedule],
  );

  const handleExportCsv = () => {
    const csv = serializeKprSummaryToCsv(
      chosen?.title ?? "Simulasi KPR HuniNusa",
      kprInput,
      result,
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `simulasi-kpr-${chosen?.id ?? "huninusa"}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    onExportNotice(
      "Ringkasan simulasi KPR dan tabel amortisasi berhasil diekspor ke CSV.",
    );
  };

  const displayedRows = showAllYears
    ? result.annualSchedule
    : result.annualSchedule.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#191816]">
            Kalkulator KPR Transparan (Fixed + Floating)
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Simulasi anuitas penuh mencakup cicilan masa fixed, lonjakan floating, rasio
            keterjangkauan DSR, dan estimasi kas awal cash-to-close.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-11 rounded-xl border border-[#CEC7B9] bg-white px-4 py-2 text-sm font-semibold text-[#191816] hover:bg-[#EFECE6]"
        >
          Ekspor Ringkasan CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Inputs (4 cols) */}
        <section
          aria-label="Parameter simulasi KPR"
          className="space-y-4 rounded-2xl border border-[#E4DFD5] bg-white p-5 lg:col-span-4"
        >
          <h2 className="text-base font-bold text-[#191816]">Parameter Simulasi</h2>

          <div>
            <label
              htmlFor="kpr-property-select"
              className="mb-1 block text-xs font-semibold text-[#57534E]"
            >
              Ambil Harga dari Katalog
            </label>
            <select
              id="kpr-property-select"
              value={chosen?.id ?? ""}
              onChange={(e) => handlePropertySwitch(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816]"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({formatCompactIdr(p.priceIdr)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="kpr-price" className="font-semibold text-[#57534E]">
                Harga Properti
              </label>
              <span className="tabular-nums font-bold text-[#234E3F]">
                {formatIdr(propertyPriceIdr)}
              </span>
            </div>
            <input
              id="kpr-price"
              type="range"
              min={500_000_000}
              max={7_000_000_000}
              step={50_000_000}
              value={propertyPriceIdr}
              onChange={(e) => setPropertyPriceIdr(Number(e.target.value))}
              className="mt-2 w-full accent-[#234E3F]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="kpr-dp" className="font-semibold text-[#57534E]">
                Uang Muka (DP {downPaymentPercent}%)
              </label>
              <span className="tabular-nums font-bold text-[#191816]">
                {formatCompactIdr(result.closingCosts.downPaymentIdr)}
              </span>
            </div>
            <input
              id="kpr-dp"
              type="range"
              min={10}
              max={50}
              step={5}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="mt-2 w-full accent-[#234E3F]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="kpr-tenor"
                className="mb-1 block text-xs font-semibold text-[#57534E]"
              >
                Tenor (Tahun)
              </label>
              <input
                id="kpr-tenor"
                type="number"
                min={5}
                max={25}
                value={tenorYears}
                onChange={(e) =>
                  setTenorYears(Math.max(5, Math.min(25, Number(e.target.value))))
                }
                className="tabular-nums min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816]"
              />
            </div>

            <div>
              <label
                htmlFor="kpr-fixed-years"
                className="mb-1 block text-xs font-semibold text-[#57534E]"
              >
                Masa Fixed (Thn)
              </label>
              <input
                id="kpr-fixed-years"
                type="number"
                min={1}
                max={5}
                value={fixedYears}
                onChange={(e) =>
                  setFixedYears(Math.max(1, Math.min(5, Number(e.target.value))))
                }
                className="tabular-nums min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="kpr-fixed-rate"
                className="mb-1 block text-xs font-semibold text-[#57534E]"
              >
                Bunga Fixed (%)
              </label>
              <input
                id="kpr-fixed-rate"
                type="number"
                step={0.25}
                min={2}
                max={15}
                value={fixedRatePercent}
                onChange={(e) =>
                  setFixedRatePercent(Math.max(2, Number(e.target.value)))
                }
                className="tabular-nums min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816]"
              />
            </div>

            <div>
              <label
                htmlFor="kpr-float-rate"
                className="mb-1 block text-xs font-semibold text-[#57534E]"
              >
                Bunga Floating (%)
              </label>
              <input
                id="kpr-float-rate"
                type="number"
                step={0.25}
                min={4}
                max={20}
                value={floatingRatePercent}
                onChange={(e) =>
                  setFloatingRatePercent(Math.max(4, Number(e.target.value)))
                }
                className="tabular-nums min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3 py-2 text-sm font-semibold text-[#191816]"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="kpr-income" className="font-semibold text-[#57534E]">
                Penghasilan Bulanan (DSR)
              </label>
              <span className="tabular-nums font-bold text-[#191816]">
                {formatCompactIdr(monthlyIncomeIdr)}/bln
              </span>
            </div>
            <input
              id="kpr-income"
              type="range"
              min={15_000_000}
              max={200_000_000}
              step={5_000_000}
              value={monthlyIncomeIdr}
              onChange={(e) => setMonthlyIncomeIdr(Number(e.target.value))}
              className="mt-2 w-full accent-[#234E3F]"
            />
          </div>
        </section>

        {/* Right KPIs + Recharts Stacked Bar + Annual Table (8 cols) */}
        <div className="space-y-5 lg:col-span-8">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
              <p className="text-xs text-[#57534E]">
                Cicilan Fixed (Thn 1–{kprInput.fixedYears})
              </p>
              <p className="tabular-nums mt-1 text-lg font-bold text-[#191816]">
                {formatIdr(result.fixedMonthlyPaymentIdr)}
              </p>
              <div className="mt-2">
                <AffordabilityBadge assessment={result.fixedAffordability} />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
              <p className="text-xs text-[#57534E]">
                Cicilan Floating (Thn {kprInput.fixedYears + 1}–{tenorYears})
              </p>
              <p className="tabular-nums mt-1 text-lg font-bold text-[#191816]">
                {formatIdr(result.floatingMonthlyPaymentIdr)}
              </p>
              <div className="mt-2">
                <AffordabilityBadge assessment={result.floatingAffordability} />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
              <p className="text-xs text-[#57534E]">Total Bunga ({tenorYears} Thn)</p>
              <p className="tabular-nums mt-1 text-lg font-bold text-[#8A6220]">
                {formatCompactIdr(result.totalInterestIdr)}
              </p>
              <p className="tabular-nums mt-1.5 text-xs text-[#57534E]">
                Pokok {formatCompactIdr(result.loanPrincipalIdr)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D2E3DB] bg-[#EBF3EF] p-4">
              <p className="text-xs font-semibold text-[#234E3F]">
                Kas Awal (DP + Pajak)
              </p>
              <p className="tabular-nums mt-1 text-lg font-bold text-[#234E3F]">
                {formatCompactIdr(result.closingCosts.totalCashToCloseIdr)}
              </p>
              <p className="tabular-nums mt-1.5 text-xs text-[#57534E]">
                BPHTB {formatCompactIdr(result.closingCosts.bphtbTaxIdr)} + AJB
              </p>
            </div>
          </div>

          {/* Recharts Stacked Bar Chart: Principal vs Interest per Year */}
          <section className="rounded-2xl border border-[#E4DFD5] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#191816]">
                Komposisi Pokok vs. Bunga Tahunan (Juta IDR)
              </h2>
              <span className="text-xs text-[#57534E]">
                Hijau: Pokok Pinjaman · Kuningan: Beban Bunga
              </span>
            </div>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#57534E" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#57534E" }} />
                  <Tooltip formatter={(val: number) => [`Rp${val} jt`, ""]} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="Pokok"
                    stackId="a"
                    fill="#234E3F"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="Bunga"
                    stackId="a"
                    fill="#8A6220"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Annual Amortization Table */}
          <section className="rounded-2xl border border-[#E4DFD5] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#191816]">
                Jadwal Amortisasi Tahunan
              </h2>
              <button
                type="button"
                onClick={() => setShowAllYears((prev) => !prev)}
                className="text-xs font-semibold text-[#234E3F] hover:underline"
              >
                {showAllYears
                  ? "Ringkas (6 Tahun Awal)"
                  : `Lihat Semua ${tenorYears} Tahun →`}
              </button>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E4DFD5] bg-[#F7F5F1] text-[#57534E]">
                    <th className="px-3 py-2.5">Tahun</th>
                    <th className="px-3 py-2.5">Fase Bunga</th>
                    <th className="px-3 py-2.5">Pokok Tahunan</th>
                    <th className="px-3 py-2.5">Bunga Tahunan</th>
                    <th className="px-3 py-2.5">Sisa Pinjaman</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {displayedRows.map((row) => (
                    <tr key={row.year}>
                      <td className="tabular-nums px-3 py-2.5 font-semibold text-[#191816]">
                        Tahun {row.year}
                      </td>
                      <td className="tabular-nums px-3 py-2.5 font-semibold text-[#234E3F]">
                        {row.phase === "fixed" ? "Fixed" : "Floating"}{" "}
                        {row.appliedRatePercent}%
                      </td>
                      <td className="tabular-nums px-3 py-2.5 text-[#191816]">
                        {formatIdr(row.principalPaidIdr)}
                      </td>
                      <td className="tabular-nums px-3 py-2.5 text-[#8A6220]">
                        {formatIdr(row.interestPaidIdr)}
                      </td>
                      <td className="tabular-nums px-3 py-2.5 font-semibold text-[#191816]">
                        {formatIdr(row.endingBalanceIdr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
