import { formatIdr } from "@/domain/property/kprEngine";
import type { PropertyItem, VisitBooking } from "@/domain/property/types";
import { ArchitecturalElevationSvg } from "@/presentation/components/ArchitecturalIllustration";

interface SavedVisitsViewProps {
  readonly savedProperties: readonly PropertyItem[];
  readonly bookings: readonly VisitBooking[];
  readonly onSelectProperty: (id: string) => void;
  readonly onToggleSave: (id: string) => void;
  readonly onOpenSurvey: () => void;
  readonly onGoToCatalog: () => void;
}

export function SavedVisitsView({
  savedProperties,
  bookings,
  onSelectProperty,
  onToggleSave,
  onOpenSurvey,
  onGoToCatalog,
}: SavedVisitsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#191816]">
            Jadwal Survei &amp; Hunian Tersimpan
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Daftar properti incaran Anda serta konfirmasi jadwal kunjungan lapangan yang
            tersimpan di browser ini.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSurvey}
          className="min-h-11 rounded-xl bg-[#234E3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3C30]"
        >
          + Jadwalkan Survei Baru
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#E4DFD5] bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-[#191816]">
            Hunian Tersimpan ({savedProperties.length})
          </h2>

          {savedProperties.length === 0 ? (
            <div className="mt-4 rounded-xl bg-[#F7F5F1] p-6 text-center">
              <p className="text-sm text-[#57534E]">Belum ada hunian yang disimpan.</p>
              <button
                type="button"
                onClick={onGoToCatalog}
                className="mt-3 min-h-10 rounded-xl bg-[#234E3F] px-4 py-2 text-xs font-semibold text-white"
              >
                Jelajahi Katalog →
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {savedProperties.map((p) => (
                <article
                  key={p.id}
                  className="overflow-hidden rounded-xl border border-[#E4DFD5] bg-[#FAF8F4]"
                >
                  <div className="aspect-[2/1] bg-[#EFECE6]">
                    <ArchitecturalElevationSvg style={p.archStyle} title={p.title} />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold text-[#57534E]">
                      {p.location} · {p.certificate}
                    </p>
                    <h3 className="mt-0.5 font-bold text-[#191816]">{p.title}</h3>
                    <p className="tabular-nums mt-1 text-sm font-bold text-[#234E3F]">
                      {formatIdr(p.priceIdr)}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProperty(p.id)}
                        className="min-h-10 flex-1 rounded-lg bg-[#234E3F] px-3 text-xs font-semibold text-white"
                      >
                        Lihat Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave(p.id)}
                        className="min-h-10 rounded-lg border border-[#E4DFD5] bg-white px-3 text-xs font-semibold text-[#57534E]"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#E4DFD5] bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#191816]">
            Jadwal Survei Lokasi ({bookings.length})
          </h2>

          {bookings.length === 0 ? (
            <p className="mt-4 text-sm text-[#57534E]">
              Belum ada jadwal kunjungan yang tercatat.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bookings.map((b) => (
                <li
                  key={b.id}
                  className="rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums text-xs font-bold text-[#234E3F]">
                      {b.code}
                    </span>
                    <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#166534]">
                      Terkonfirmasi
                    </span>
                  </div>
                  <p className="mt-1.5 font-bold text-[#191816]">{b.propertyTitle}</p>
                  <p className="tabular-nums mt-1 text-xs text-[#57534E]">
                    {b.dateIso} · {b.timeSlotWib} · {b.visitorName} ({b.phoneNumber})
                  </p>
                  {b.notes && (
                    <p className="mt-1.5 text-xs italic text-[#57534E]">
                      &ldquo;{b.notes}&rdquo;
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
