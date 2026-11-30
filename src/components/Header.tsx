import { FlaskConical, ShieldCheck, Stethoscope, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  showProgress: boolean;
  currentStep: number;
  totalSteps: number;
  stepTitle?: string;
  pageTitle: string;
  isSimulationMode: boolean;
}

export function Header({
  showProgress,
  currentStep,
  totalSteps,
  stepTitle,
  pageTitle,
  isSimulationMode,
}: HeaderProps) {
  const isOnline = useOnlineStatus();
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <header className="app-topbar sticky top-0">
      <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 sm:hidden">
            <Stethoscope className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[15px] sm:text-[16px] font-extrabold tracking-tight text-white truncate sm:hidden">
                CEKAT-MTBS
              </h1>
              <h1 className="hidden sm:block text-[16px] font-extrabold tracking-tight text-white truncate">
                {pageTitle}
              </h1>
              {isSimulationMode && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 whitespace-nowrap shrink-0">
                  <FlaskConical className="w-3 h-3" aria-hidden="true" />
                  MODE SIMULASI
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-[12px] text-teal-100/95 truncate">
              {showProgress && stepTitle
                ? `Langkah ${currentStep}/${totalSteps}: ${stepTitle}`
                : 'Bagan MTBS Kemenkes RI 2022 · Balita 2–59 Bulan'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap border ${
              isOnline
                ? 'bg-emerald-950/35 border-teal-200/30 text-teal-50'
                : 'bg-amber-500 border-amber-200 text-slate-950 font-bold'
            }`}
          >
            {isOnline ? (
              <ShieldCheck className="w-3.5 h-3.5 text-teal-200 shrink-0" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-slate-950 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden md:inline">
              {isOnline ? 'Offline Siap' : 'Mode Offline Aktif'}
            </span>
            <span className="md:hidden">{isOnline ? 'Offline Ready' : 'Offline'}</span>
          </span>
        </div>
      </div>

      {showProgress && (
        <div
          className="app-progress-track"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progres langkah pemeriksaan MTBS"
        >
          <div className="app-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      )}
    </header>
  );
}
