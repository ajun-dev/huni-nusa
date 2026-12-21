export type ActiveViewTab =
  "eksplorasi" | "bandingkan" | "kpr" | "tersimpan" | "panduan";

interface TopNavProps {
  readonly activeTab: ActiveViewTab;
  readonly compareCount: number;
  readonly savedCount: number;
  readonly onSelectTab: (tab: ActiveViewTab) => void;
  readonly onOpenSurvey: () => void;
}

export function TopNav({
  activeTab,
  compareCount,
  savedCount,
  onSelectTab,
  onOpenSurvey,
}: TopNavProps) {
  const navItems: readonly { id: ActiveViewTab; label: string }[] = [
    { id: "eksplorasi", label: "Eksplorasi" },
    { id: "bandingkan", label: `Bandingkan (${compareCount})` },
    { id: "kpr", label: "Simulasi KPR" },
    { id: "tersimpan", label: `Tersimpan (${savedCount})` },
    { id: "panduan", label: "Biaya & Legalitas" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-white">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={() => onSelectTab("eksplorasi")}
          className="flex min-h-11 items-center gap-2.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234E3F]"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 30 30"
            fill="none"
            aria-hidden="true"
          >
            <rect width="30" height="30" rx="7" fill="#234E3F" />
            <path
              d="M6 15L15 8L24 15"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="9" y="15" width="2.4" height="8" rx="1" fill="#FFFFFF" />
            <rect x="18.6" y="15" width="2.4" height="8" rx="1" fill="#FFFFFF" />
            <rect x="13.5" y="17.5" width="3" height="5.5" rx="0.8" fill="#EEDCB8" />
          </svg>
          <span className="text-lg font-bold tracking-tight text-[#191816]">
            HuniNusa
          </span>
          <span className="hidden rounded-md bg-[#F9F2E4] px-2 py-0.5 text-[11px] font-semibold tracking-wider text-[#8A6220] sm:inline-block">
            ARSITEKTUR &amp; KPR
          </span>
        </button>

        <nav
          aria-label="Navigasi utama HuniNusa"
          className="no-scrollbar order-3 flex w-full items-center gap-1 overflow-x-auto pb-0.5 lg:order-2 lg:w-auto"
        >
          {navItems.map((item) => {
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`min-h-11 shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234E3F] ${
                  active
                    ? "bg-[#EBF3EF] font-semibold text-[#234E3F]"
                    : "font-medium text-[#57534E] hover:bg-[#F7F5F1] hover:text-[#191816]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenSurvey}
          className="order-2 min-h-11 shrink-0 whitespace-nowrap rounded-xl bg-[#234E3F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A3C30] lg:order-3"
        >
          Jadwalkan Survei
        </button>
      </div>
    </header>
  );
}
