import {
  ChevronLeft,
  ChevronRight,
  HardDrive,
  Stethoscope,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { NAV_ITEMS, type ActiveTab } from './BottomNav';

interface AdaptiveNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  historyCount: number;
  pendingSyncCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function AdaptiveNav({
  activeTab,
  onChangeTab,
  historyCount,
  pendingSyncCount,
  collapsed,
  onToggleCollapse,
}: AdaptiveNavProps) {
  const isOnline = useOnlineStatus();
  const mainItems = NAV_ITEMS.filter((item) => item.id !== 'simulasi');
  const simItem = NAV_ITEMS.find((item) => item.id === 'simulasi')!;

  return (
    <aside
      aria-label="Navigasi Utama"
      className={`hidden sm:flex flex-col shrink-0 bg-white border-r border-slate-200 transition-[width] duration-200 select-none ${
        collapsed ? 'w-[76px]' : 'w-[76px] lg:w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-[58px] px-3 flex items-center justify-between gap-2 border-b border-slate-200 bg-[#0F766E] text-white">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 mx-auto lg:mx-0">
            <Stethoscope className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          {!collapsed && (
            <div className="hidden lg:block min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-extrabold tracking-tight truncate">
                  CEKAT-MTBS
                </span>
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9.5px] font-bold text-teal-100">
                  2022
                </span>
              </div>
              <span className="block text-[10.5px] text-teal-100/90 truncate">
                Kemenkes RI · 2–59 Bln
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Perluas sidebar navigasi' : 'Ciutkan sidebar navigasi'}
          title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
          className="hidden lg:flex w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 items-center justify-center text-white cursor-pointer shrink-0"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Clinical Navigation */}
      <nav aria-label="Menu Aplikasi" className="flex-1 flex flex-col justify-between p-2.5 overflow-y-auto">
        <div className="space-y-1.5">
          {!collapsed && (
            <p className="hidden lg:block px-2.5 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Modul Klinis
            </p>
          )}

          {mainItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge = item.id === 'riwayat' ? historyCount : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                className={`w-full flex items-center gap-3 rounded-xl px-2.5 py-2.5 min-h-11 cursor-pointer transition-colors ${
                  collapsed ? 'justify-center' : 'justify-center lg:justify-start'
                } ${
                  isActive
                    ? 'bg-teal-50 text-[#0F766E] border border-teal-200/80 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                }`}
              >
                <div className="relative shrink-0">
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.3 : 1.9} aria-hidden="true" />
                  {badge > 0 && (collapsed || true) && (
                    <span className="lg:hidden absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#0F766E] text-white text-[9px] font-bold font-mono flex items-center justify-center">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </div>

                {!collapsed && (
                  <div className="hidden lg:flex flex-1 items-center justify-between gap-2 min-w-0">
                    <span className={`text-[13px] truncate ${isActive ? 'font-bold' : 'font-semibold'}`}>
                      {item.label}
                    </span>
                    {item.id === 'riwayat' && (historyCount > 0 || pendingSyncCount > 0) && (
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-mono font-bold text-slate-700 shrink-0">
                        {historyCount}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Separated Simulation Module at Bottom */}
        <div className="pt-3 mt-3 border-t border-slate-200 space-y-2.5">
          {!collapsed && (
            <p className="hidden lg:block px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Latihan &amp; Uji Kasus
            </p>
          )}
          {(() => {
            const SimIcon = simItem.icon;
            const isSimActive = activeTab === simItem.id;
            return (
              <button
                type="button"
                onClick={() => onChangeTab(simItem.id)}
                aria-current={isSimActive ? 'page' : undefined}
                title="Simulasi Kasus Klinis"
                className={`w-full flex items-center gap-3 rounded-xl px-2.5 py-2.5 min-h-11 cursor-pointer transition-colors ${
                  collapsed ? 'justify-center' : 'justify-center lg:justify-start'
                } ${
                  isSimActive
                    ? 'bg-amber-50 text-amber-900 border border-amber-300'
                    : 'text-slate-600 hover:bg-amber-50/50 hover:text-amber-900 border border-transparent'
                }`}
              >
                <SimIcon className="w-5 h-5 shrink-0" strokeWidth={isSimActive ? 2.3 : 1.9} aria-hidden="true" />
                {!collapsed && (
                  <span className={`hidden lg:inline text-[13px] truncate ${isSimActive ? 'font-bold' : 'font-semibold'}`}>
                    {simItem.label}
                  </span>
                )}
              </button>
            );
          })()}

          {/* Corner Offline-First Status Indicator */}
          <div
            className={`rounded-xl border px-2.5 py-2 text-[11px] leading-snug ${
              isOnline
                ? 'bg-slate-50 border-slate-200 text-slate-600'
                : 'bg-amber-50 border-amber-300 text-amber-950 font-semibold'
            }`}
          >
            <div className={`flex items-center gap-2 ${collapsed ? 'justify-center' : 'justify-center lg:justify-start'}`}>
              {isOnline ? (
                <HardDrive className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
              ) : (
                <WifiOff className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
              )}
              {!collapsed && (
                <span className="hidden lg:inline">
                  {isOnline
                    ? 'Mode Offline Siap - Data Tersimpan Lokal'
                    : 'Mode Offline Aktif - Data Tersimpan Lokal'}
                </span>
              )}
            </div>
            {!collapsed && pendingSyncCount > 0 && (
              <p className="hidden lg:block mt-1 text-[10.5px] font-mono text-[#D97706] font-bold">
                {pendingSyncCount} antrean Pending Sync
              </p>
            )}
          </div>
        </div>
      </nav>
    </aside>
  );
}
