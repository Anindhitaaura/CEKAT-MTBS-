import { FlaskConical, X } from 'lucide-react';
import type {
  AdjustableDoseDrugState,
  EmrEndpointConfig,
  MTBSExamInput,
  MTBSResult,
  SavedExamRecord,
} from '../types/mtbs';
import { Step1EmrData } from './Step1EmrData';
import { Step2Saga } from './Step2Saga';
import { Step3Diseases } from './Step3Diseases';
import { Step4GrowthAnemia } from './Step4GrowthAnemia';
import { Step5Immunization } from './Step5Immunization';
import { Step6Result } from './Step6Result';

export const STEP_TITLES = [
  'Data Anak & EMR',
  'Identifikasi SAGA',
  'Penilaian Penyakit',
  'Kurva Gizi & Anemia',
  'Imunisasi & Vit A',
  'Hasil & Tatalaksana',
] as const;

interface ExamWizardProps {
  step: number;
  examInput: MTBSExamInput;
  result: MTBSResult;
  adjustableDoses: AdjustableDoseDrugState;
  emrConfig: EmrEndpointConfig;
  isSimulationMode: boolean;
  onExitSimulation: () => void;
  onChangeStep: (nextStep: number) => void;
  onChangeExamInput: (nextInput: MTBSExamInput) => void;
  onChangeAdjustableDoses: (next: AdjustableDoseDrugState) => void;
  onSaveRecord: (record: SavedExamRecord) => void;
  onResetExam: () => void;
}

const STEP_SHORT_LABELS = ['Data', 'SAGA', 'Sakit', 'Kurva', 'Imun', 'Hasil'] as const;

export function ExamWizard({
  step,
  examInput,
  result,
  adjustableDoses,
  emrConfig,
  isSimulationMode,
  onExitSimulation,
  onChangeStep,
  onChangeExamInput,
  onChangeAdjustableDoses,
  onSaveRecord,
  onResetExam,
}: ExamWizardProps) {
  return (
    <div className="space-y-3">
      {/* Banner Penanda Jelas MODE SIMULASI (hanya saat simulasi dijalankan) */}
      {isSimulationMode && (
        <div
          role="status"
          data-testid="simulation-mode-banner"
          className="rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <FlaskConical className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-[11.5px] font-extrabold text-amber-950 block">
                MODE SIMULASI · Data Latihan Terisolasi
              </span>
              <span className="text-[10.5px] text-amber-800 block truncate">
                Tidak akan tercampur dengan arsip rekam medis pasien asli.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onExitSimulation}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-200/80 hover:bg-amber-300 px-2.5 py-1.5 text-[11px] font-bold text-amber-950 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      )}

      {/* 6-column Stepper Bar */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5" aria-label="Tahapan Pemeriksaan">
        {STEP_SHORT_LABELS.map((shortLabel, idx) => {
          const stepNum = idx + 1;
          const isCurrent = step === stepNum;
          const isDone = step > stepNum;
          const canJump = stepNum <= step || examInput.pasien.namaAnak.trim().length > 0;
          return (
            <button
              key={shortLabel}
              type="button"
              disabled={!canJump}
              onClick={() => canJump && onChangeStep(stepNum)}
              className={`rounded-xl px-1.5 py-2 text-[11px] font-bold border whitespace-nowrap text-center cursor-pointer transition-colors ${
                isCurrent
                  ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-2xs'
                  : isDone
                    ? 'bg-teal-50 text-[#0F766E] border-teal-200'
                    : 'bg-white text-slate-400 border-slate-200 disabled:cursor-not-allowed'
              }`}
            >
              {stepNum}. {shortLabel}
            </button>
          );
        })}
      </div>

      {step === 1 && (
        <Step1EmrData
          pasien={examInput.pasien}
          onChange={(pasien) => onChangeExamInput({ ...examInput, pasien })}
          onNext={() => onChangeStep(2)}
        />
      )}

      {step === 2 && (
        <Step2Saga
          saga={examInput.saga}
          onChange={(saga) => onChangeExamInput({ ...examInput, saga })}
          onBack={() => onChangeStep(1)}
          onNext={() => onChangeStep(3)}
        />
      )}

      {step === 3 && (
        <Step3Diseases
          pasien={examInput.pasien}
          batuk={examInput.batuk}
          diare={examInput.diare}
          demam={examInput.demam}
          telinga={examInput.telinga}
          onChangeBatuk={(batuk) => onChangeExamInput({ ...examInput, batuk })}
          onChangeDiare={(diare) => onChangeExamInput({ ...examInput, diare })}
          onChangeDemam={(demam) => onChangeExamInput({ ...examInput, demam })}
          onChangeTelinga={(telinga) => onChangeExamInput({ ...examInput, telinga })}
          onBack={() => onChangeStep(2)}
          onNext={() => onChangeStep(4)}
        />
      )}

      {step === 4 && (
        <Step4GrowthAnemia
          pasien={examInput.pasien}
          giziAnemia={examInput.giziAnemia}
          onChange={(giziAnemia) => onChangeExamInput({ ...examInput, giziAnemia })}
          onBack={() => onChangeStep(3)}
          onNext={() => onChangeStep(5)}
        />
      )}

      {step === 5 && (
        <Step5Immunization
          pasien={examInput.pasien}
          imunisasi={examInput.imunisasi}
          imunisasiEval={result.imunisasiEval}
          onChange={(imunisasi) => onChangeExamInput({ ...examInput, imunisasi })}
          onBack={() => onChangeStep(4)}
          onNext={() => onChangeStep(6)}
        />
      )}

      {step === 6 && (
        <Step6Result
          input={examInput}
          result={result}
          adjustableDoses={adjustableDoses}
          onChangeAdjustableDoses={onChangeAdjustableDoses}
          emrConfig={emrConfig}
          isSimulationMode={isSimulationMode}
          onExitSimulation={onExitSimulation}
          onBack={() => onChangeStep(5)}
          onResetExam={onResetExam}
          onSaveRecord={onSaveRecord}
        />
      )}
    </div>
  );
}
