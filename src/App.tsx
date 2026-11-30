import { useEffect, useMemo, useRef, useState } from 'react';
import { HardDrive, WifiOff } from 'lucide-react';
import type {
  AdjustableDoseDrugState,
  EmrEndpointConfig,
  EmrSyncStatus,
  MTBSExamInput,
  SavedExamRecord,
} from './types/mtbs';
import {
  createDefaultAdjustableDoses,
  createDefaultExamInput,
  evaluateMTBS,
} from './utils/mtbsEngine';
import {
  deleteExamRecord,
  hydrateHistoryFromIndexedDb,
  loadEmrConfig,
  loadExamHistory,
  saveEmrConfig,
  saveExamRecord,
  updateRecordEmrSync,
} from './utils/storage';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { AdaptiveNav } from './components/AdaptiveNav';
import { BottomNav, type ActiveTab } from './components/BottomNav';
import { CalculatorView } from './components/CalculatorView';
import { ExamWizard, STEP_TITLES } from './components/ExamWizard';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { LiveClinicalSummary } from './components/LiveClinicalSummary';
import { SimulationTab } from './components/SimulationTab';

const PAGE_TITLES: Record<ActiveTab, string> = {
  periksa: 'Pemeriksaan Klinis MTBS',
  kalkulator: 'Kalkulator Dosis & Z-Score WHO',
  riwayat: 'Riwayat Pasien & Bridging EMR',
  simulasi: 'Mode Simulasi Kasus MTBS',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('periksa');
  const [examStep, setExamStep] = useState<number>(1);
  const [examInput, setExamInput] = useState<MTBSExamInput>(() => createDefaultExamInput());
  const [adjustableDoses, setAdjustableDoses] = useState<AdjustableDoseDrugState>(() =>
    createDefaultAdjustableDoses()
  );
  const [isSimulationMode, setIsSimulationMode] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [historyRecords, setHistoryRecords] = useState<SavedExamRecord[]>(() => loadExamHistory());
  const [emrConfig, setEmrConfig] = useState<EmrEndpointConfig>(() => loadEmrConfig());
  const isOnline = useOnlineStatus();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void hydrateHistoryFromIndexedDb().then((records) => {
      setHistoryRecords(records);
    });
  }, []);

  const liveResult = useMemo(() => evaluateMTBS(examInput), [examInput]);
  const pendingSyncCount = useMemo(
    () => historyRecords.filter((r) => r.emrSyncStatus !== 'terkirim_emr').length,
    [historyRecords]
  );

  const scrollToTop = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  const handleSaveRecord = (record: SavedExamRecord) => {
    const updated = saveExamRecord(record);
    setHistoryRecords(updated);
  };

  const handleDeleteRecord = (id: string) => {
    const updated = deleteExamRecord(id);
    setHistoryRecords(updated);
  };

  const handleUpdateRecordSync = (
    id: string,
    status: EmrSyncStatus,
    extra?: { lastSyncError?: string; syncedAtIso?: string }
  ) => {
    const updated = updateRecordEmrSync(id, status, extra);
    setHistoryRecords(updated);
  };

  const handleUpdateEmrConfig = (config: EmrEndpointConfig) => {
    saveEmrConfig(config);
    setEmrConfig(config);
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    scrollToTop();
  };

  const handleStepChange = (nextStep: number) => {
    setExamStep(nextStep);
    scrollToTop();
  };

  const handleResetExam = () => {
    setExamInput(createDefaultExamInput());
    setAdjustableDoses(createDefaultAdjustableDoses());
    setIsSimulationMode(false);
    setExamStep(1);
    scrollToTop();
  };

  const handleLoadSimulation = (simInput: MTBSExamInput, jumpToStep: number) => {
    setExamInput(simInput);
    setAdjustableDoses(createDefaultAdjustableDoses());
    setIsSimulationMode(true);
    setExamStep(jumpToStep);
    setActiveTab('periksa');
    scrollToTop();
  };

  return (
    <div className="app-shell">
      {/* Left Navigation Rail (Tablet/Landscape) & Collapsible Sidebar (Desktop) */}
      <AdaptiveNav
        activeTab={activeTab}
        onChangeTab={handleTabChange}
        historyCount={historyRecords.length}
        pendingSyncCount={pendingSyncCount}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      {/* Right Main Column */}
      <div className="app-main-column">
        <Header
          showProgress={activeTab === 'periksa'}
          currentStep={examStep}
          totalSteps={STEP_TITLES.length}
          stepTitle={STEP_TITLES[examStep - 1]}
          pageTitle={PAGE_TITLES[activeTab]}
          isSimulationMode={isSimulationMode}
        />

        {/* Workspace Area: Split-Screen during Periksa on Tablet/Desktop */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          <div ref={scrollRef} className="app-scroll-viewport flex-1">
            <main className="px-3.5 sm:px-6 pt-4 pb-6 max-w-4xl mx-auto">
              {activeTab === 'periksa' && (
                <ExamWizard
                  step={examStep}
                  examInput={examInput}
                  result={liveResult}
                  adjustableDoses={adjustableDoses}
                  emrConfig={emrConfig}
                  isSimulationMode={isSimulationMode}
                  onExitSimulation={handleResetExam}
                  onChangeStep={handleStepChange}
                  onChangeExamInput={setExamInput}
                  onChangeAdjustableDoses={setAdjustableDoses}
                  onSaveRecord={handleSaveRecord}
                  onResetExam={handleResetExam}
                />
              )}

              {activeTab === 'kalkulator' && <CalculatorView />}

              {activeTab === 'riwayat' && (
                <HistoryView
                  records={historyRecords}
                  emrConfig={emrConfig}
                  onUpdateEmrConfig={handleUpdateEmrConfig}
                  onUpdateRecordSync={handleUpdateRecordSync}
                  onDeleteRecord={handleDeleteRecord}
                  onGoToExam={() => handleTabChange('periksa')}
                />
              )}

              {activeTab === 'simulasi' && (
                <SimulationTab onLoadSimulation={handleLoadSimulation} />
              )}
            </main>

            <footer className="px-4 sm:px-6 pb-6 pt-2 border-t border-slate-200/70 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
              <p className="text-[11px] leading-relaxed text-slate-500">
                CEKAT-MTBS adalah alat bantu klinis, bukan pengganti keputusan dokter/tenaga kesehatan.
              </p>
              <span
                className={`sm:hidden inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10.5px] font-semibold ${
                  isOnline
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-amber-100 text-amber-950 font-bold'
                }`}
              >
                {isOnline ? (
                  <HardDrive className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                )}
                <span>
                  {isOnline
                    ? 'Mode Offline Siap - Data Tersimpan Lokal'
                    : 'Mode Offline Aktif - Data Tersimpan Lokal'}
                </span>
              </span>
            </footer>
          </div>

          {/* Real-Time Split-Screen Clinical Summary Panel (Tablet/Landscape/Desktop) */}
          {activeTab === 'periksa' && (
            <LiveClinicalSummary
              input={examInput}
              result={liveResult}
              adjustableDoses={adjustableDoses}
              currentStep={examStep}
              onJumpStep={handleStepChange}
            />
          )}
        </div>

        {/* Mobile Portrait Bottom Nav */}
        <BottomNav
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          historyCount={historyRecords.length}
        />
      </div>
    </div>
  );
}
