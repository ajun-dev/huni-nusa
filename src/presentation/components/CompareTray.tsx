import type { PropertyItem } from "@/domain/property/types";

interface CompareTrayProps {
  readonly items: readonly PropertyItem[];
  readonly onRemove: (propertyId: string) => void;
  readonly onOpenCompare: () => void;
}

export function CompareTray({ items, onRemove, onOpenCompare }: CompareTrayProps) {
  if (items.length === 0) return null;

  return (
    <aside
      aria-label="Ringkasan properti yang dibandingkan"
      className="sticky bottom-4 z-20 mx-auto mt-8 flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#191816] px-5 py-3.5 text-white shadow-[0_14px_32px_-8px_rgba(25,24,22,0.32)]"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[#CEC7B9]">
          {items.length} dari 3 properti dipilih:
        </span>
        {items.map((item) => (
          <span
            key={item.id}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#292724] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <span className="max-w-[180px] truncate">{item.title}</span>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label={`Hapus ${item.title} dari perbandingan`}
              className="rounded px-1 text-[#CEC7B9] hover:bg-[#3F3C37] hover:text-white"
            >
              ✕
            </button>
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={onOpenCompare}
        className="min-h-11 shrink-0 whitespace-nowrap rounded-xl bg-[#234E3F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A3C30]"
      >
        Bandingkan Sekarang →
      </button>
    </aside>
  );
}
