import { useEffect, useState, type FormEvent } from "react";
import type { BookingSubmitPayload } from "@/application/usePropertyWorkspace";
import type { PropertyItem } from "@/domain/property/types";

const TIME_SLOTS = ["09:30 WIB", "11:00 WIB", "14:00 WIB", "16:00 WIB"] as const;

interface SurveyModalProps {
  readonly isOpen: boolean;
  readonly properties: readonly PropertyItem[];
  readonly defaultPropertyId: string;
  readonly onClose: () => void;
  readonly onSubmit: (payload: BookingSubmitPayload) => {
    ok: boolean;
    errorMessage?: string;
  };
}

export function SurveyModal({
  isOpen,
  properties,
  defaultPropertyId,
  onClose,
  onSubmit,
}: SurveyModalProps) {
  const [propertyId, setPropertyId] = useState(defaultPropertyId);
  const [visitorName, setVisitorName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dateIso, setDateIso] = useState("2026-12-27");
  const [timeSlotWib, setTimeSlotWib] = useState<string>(TIME_SLOTS[0]);
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setPropertyId(defaultPropertyId);
  }, [defaultPropertyId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const chosen = properties.find((p) => p.id === propertyId);
    const res = onSubmit({
      propertyId,
      propertyTitle: chosen?.title ?? propertyId,
      visitorName,
      phoneNumber,
      dateIso,
      timeSlotWib,
      notes,
    });
    if (!res.ok) {
      setErrorMsg(res.errorMessage ?? "Periksa kembali isian formulir.");
      return;
    }
    setErrorMsg(null);
    setVisitorName("");
    setPhoneNumber("");
    setNotes("");
    onClose();
  };

  return (
    <div
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191816]/40 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="survey-modal-title"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-[0_16px_40px_-8px_rgba(25,24,22,0.2)]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="survey-modal-title" className="text-xl font-bold text-[#191816]">
            Jadwalkan Survei Lokasi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir survei"
            className="min-h-10 rounded-lg border border-[#E4DFD5] bg-[#F7F5F1] px-3 text-xs font-semibold text-[#57534E] hover:text-[#191816]"
          >
            Tutup ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="survey-property"
              className="mb-1 block text-xs font-semibold text-[#57534E]"
            >
              Properti Pilihan
            </label>
            <select
              id="survey-property"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3.5 py-2.5 text-sm font-semibold text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.location})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="survey-name"
                className="mb-1 block text-xs font-semibold text-[#57534E]"
              >
                Nama Lengkap
              </label>
              <input
                id="survey-name"
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Nama Anda"
                className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3.5 py-2 text-sm text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="survey-phone"
                className="mb-1 block text-xs font-semibold text-[#57534E]"
              >
                Nomor HP / WhatsApp
              </label>
              <input
                id="survey-phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="0812-3456-7890"
                className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3.5 py-2 text-sm text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="survey-date"
                className="mb-1 block text-xs font-semibold text-[#57534E]"
              >
                Tanggal Kunjungan
              </label>
              <input
                id="survey-date"
                type="date"
                value={dateIso}
                onChange={(e) => setDateIso(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3.5 py-2 text-sm text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="survey-slot"
                className="mb-1 block text-xs font-semibold text-[#57534E]"
              >
                Slot Jam (WIB)
              </label>
              <select
                id="survey-slot"
                value={timeSlotWib}
                onChange={(e) => setTimeSlotWib(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3.5 py-2 text-sm text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="survey-notes"
              className="mb-1 block text-xs font-semibold text-[#57534E]"
            >
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              id="survey-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: ingin cek pencahayaan pagi dan dokumen SHM"
              className="w-full rounded-xl border border-[#E4DFD5] bg-[#F7F5F1] px-3.5 py-2 text-sm text-[#191816] focus:border-[#234E3F] focus:bg-white focus:outline-none"
            />
          </div>

          <p className="rounded-xl bg-[#EBF3EF] px-4 py-3 text-xs leading-relaxed text-[#234E3F]">
            Mode Simulasi Frontend Lokal · Kode konfirmasi #HN-2026-XXXX disimpan di
            browser Anda (localStorage) tanpa mengirim data pribadi ke server eksternal.
          </p>

          {errorMsg && (
            <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="min-h-11 w-full rounded-xl bg-[#234E3F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1A3C30]"
          >
            Konfirmasi Jadwal Survei →
          </button>
        </form>
      </div>
    </div>
  );
}
