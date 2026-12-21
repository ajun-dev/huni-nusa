import { estimateClosingCosts, formatIdr } from "@/domain/property/kprEngine";
import type { PropertyItem } from "@/domain/property/types";

interface LegalCostsGuideViewProps {
  readonly sampleProperty: PropertyItem | undefined;
  readonly onOpenKpr: () => void;
}

export function LegalCostsGuideView({
  sampleProperty,
  onOpenKpr,
}: LegalCostsGuideViewProps) {
  const refPrice = sampleProperty?.priceIdr ?? 2_850_000_000;
  const est = estimateClosingCosts(refPrice, 20);

  const cards = [
    {
      title: "01 · Uang Muka (DP 20%)",
      amount: formatIdr(est.downPaymentIdr),
      desc: `Untuk acuan properti ${formatIdr(refPrice)}. Memperbesar DP menurunkan pokok pinjaman dan menghemat beban bunga jangka panjang secara signifikan.`,
    },
    {
      title: "02 · Pajak Pembeli BPHTB (5%)",
      amount: formatIdr(est.bphtbTaxIdr),
      desc: "Dihitung 5% × (Harga Transaksi − NPOPTKP Rp80 juta). Wajib disetor ke kas daerah sebelum penandatanganan Akta Jual Beli (AJB) di hadapan PPAT.",
    },
    {
      title: "03 · Biaya Notaris, AJB & Balik Nama",
      amount: formatIdr(est.notaryAjbIdr),
      desc: "Estimasi ±0,75% dari harga transaksi mencakup pengecekan keaslian sertifikat SHM/HGB di BPN, pembuatan AJB, SKMHT/APHT, serta balik nama.",
    },
    {
      title: "04 · Provisi Bank & Administrasi KPR",
      amount: formatIdr(est.bankProvisionIdr),
      desc: "Umumnya 1% dari plafon pokok KPR di luar premi asuransi jiwa kredit dan asuransi kebakaran sesuai tenor pinjaman.",
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#191816]">
            Panduan Biaya Awal (Cash-to-Close) &amp; Legalitas
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Transparansi pajak BPHTB 5%, biaya AJB/notaris, provisi bank, dan perbedaan
            sertifikat SHM vs HGB sebelum akad KPR.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenKpr}
          className="min-h-11 rounded-xl bg-[#234E3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3C30]"
        >
          Buka Kalkulator KPR →
        </button>
      </div>

      <section className="rounded-2xl border border-[#D2E3DB] bg-[#EBF3EF] p-5">
        <p className="text-xs font-semibold text-[#234E3F]">
          TOTAL ESTIMASI KAS AWAL (ACUAN {sampleProperty?.title ?? "BSD"})
        </p>
        <p className="tabular-nums mt-1 text-2xl font-bold text-[#234E3F]">
          {formatIdr(est.totalCashToCloseIdr)}
        </p>
        <p className="mt-1 text-xs text-[#57534E]">
          Mencakup DP 20% + BPHTB 5% + estimasi notaris/AJB + provisi bank 1%.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {cards.map((c) => (
          <article
            key={c.title}
            className="rounded-2xl border border-[#E4DFD5] bg-white p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#191816]">{c.title}</h2>
              <span className="tabular-nums text-sm font-bold text-[#234E3F]">
                {c.amount}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#57534E]">{c.desc}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
