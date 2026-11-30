import { Calculator, ClipboardList, FlaskConical, FolderHeart } from 'lucide-react';

export type ActiveTab = 'periksa' | 'kalkulator' | 'riwayat' | 'simulasi';

interface BottomNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  historyCount: number;
}

export const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: typeof ClipboardList;
}> = [
  { id: 'periksa', label: 'Periksa', shortLabel: 'Periksa', icon: ClipboardList },
  { id: 'kalkulator', label: 'Kalkulator', shortLabel: 'Kalkulator', icon: Calculator },
  { id: 'riwayat', label: 'Riwayat & EMR', shortLabel: 'Riwayat', icon: FolderHeart },
  { id: 'simulasi', label: 'Simulasi', shortLabel: 'Simulasi', icon: FlaskConical },
];

export function BottomNav({ activeTab, onChangeTab, historyCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi Bawah"
      className="sm:hidden shrink-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.05)]"
    >
      <div className="grid grid-cols-4 px-1.5 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const badge = item.id === 'riwayat' ? historyCount : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-12 rounded-xl px-1 py-1.5 cursor-pointer transition-colors ${
                isActive
                  ? item.id === 'simulasi'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-teal-50 text-[#0F766E]'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <div className="relative">
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#0F766E] text-white text-[9px] font-bold font-mono flex items-center justify-center leading-none">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10.5px] leading-tight whitespace-nowrap ${
                  isActive
                    ? item.id === 'simulasi'
                      ? 'font-bold text-amber-800'
                      : 'font-bold text-[#0F766E]'
                    : 'font-medium text-slate-600'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
