import {
  Activity,
  AlertOctagon,
  HeartPulse,
  Pill,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Syringe,
} from 'lucide-react';
import type { AdjustableDoseDrugState, MTBSExamInput, MTBSResult } from '../types/mtbs';
import { roundToHalf } from '../utils/mtbsEngine';
import { SeverityBadge } from './SeverityBadge';

interface LiveClinicalSummaryProps {
  input: MTBSExamInput;
  result: MTBSResult;
  adjustableDoses: AdjustableDoseDrugState;
  currentStep: number;
  onJumpStep: (step: number) => void;
}

export function LiveClinicalSummary({
  input,
  result,
  adjustableDoses,
  currentStep,
  onJumpStep,
}: LiveClinicalSummaryProps) {
  const { pasien } = input;
  const z = result.zScores;
  const pctMg = Math.round(pasien.beratBadanKg * adjustableDoses.parasetamolMgPerKg);
  const amoxMg = Math.round(pasien.beratBadanKg * adjustableDoses.amoksisilinPneumoniaMgPerKg);

  return (
    <aside
      aria-label="Live Clinical Summary"
      data-testid="live-clinical-summary"
      className="hidden md:flex flex-col w-[300px] lg:w-[360px] xl:w-[390px] shrink-0 border-l border-slate-200 bg-white overflow-y-auto"
    >
      {/* Header Panel */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between gap-2 sticky top-0 z-10 backdrop-blur">
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Live Clinical Summary
          </span>
          <h2 className="text-[13.5px] font-extrabold text-slate-900">
            Klasifikasi Real-Time
          </h2>
        </div>
        <SeverityBadge
          severity={result.klasifikasiTertinggi}
          size="sm"
          customLabel={
            result.klasifikasiTertinggi === 'merah'
              ? 'RUJUK'
              : result.klasifikasiTertinggi === 'kuning'
                ? 'PUSKESMAS'
                : 'STABIL'
          }
        />
      </div>

      <div className="p-4 space-y-3.5 text-[12px]">
        {/* Snapshot Pasien & Tanda Vital */}
        <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-extrabold text-[13px] text-slate-900 truncate">
                {pasien.namaAnak.trim() || 'Pasien Belum Dinamai'}
              </p>
              <p className="font-mono text-[11px] text-slate-500">
                {pasien.noRm || 'Tanpa No. RM'} · {pasien.jenisKelamin === 'L' ? 'L' : 'P'} ·{' '}
                {pasien.usiaBulan} bln
              </p>
            </div>
            {currentStep !== 1 && (
              <button
                type="button"
                onClick={() => onJumpStep(1)}
                className="text-[10.5px] font-bold text-[#0F766E] hover:underline cursor-pointer shrink-0"
              >
                Ubah
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-center font-mono">
            <div className="rounded-lg bg-white border border-slate-200 py-1.5 px-1">
              <span className="block text-[9px] text-slate-400">BB</span>
              <span className="font-bold text-[11px] text-slate-900 whitespace-nowrap">
                {pasien.beratBadanKg} kg
              </span>
            </div>
            <div className="rounded-lg bg-white border border-slate-200 py-1.5 px-1">
              <span className="block text-[9px] text-slate-400">PB/TB</span>
              <span className="font-bold text-[11px] text-slate-900 whitespace-nowrap">
                {pasien.pbTbCm} cm
              </span>
            </div>
            <div className="rounded-lg bg-white border border-slate-200 py-1.5 px-1">
              <span className="block text-[9px] text-slate-400">Suhu</span>
              <span className={`font-bold text-[11px] whitespace-nowrap ${pasien.suhuTubuhC > 37.5 ? 'text-[#D97706]' : 'text-slate-900'}`}>
                {pasien.suhuTubuhC}°C
              </span>
            </div>
            <div className="rounded-lg bg-white border border-slate-200 py-1.5 px-1">
              <span className="block text-[9px] text-slate-400">Napas</span>
              <span className={`font-bold text-[11px] whitespace-nowrap ${result.napasCepat ? 'text-[#D97706]' : 'text-slate-900'}`}>
                {pasien.frekuensiNapas}x
              </span>
            </div>
          </div>
        </section>

        {/* Status SAGA Live */}
        <section
          className={`rounded-xl border p-3 ${
            result.sagaStatus === 'stabil'
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-950'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-extrabold text-[11.5px]">
              {result.sagaStatus === 'stabil' ? (
                <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
              ) : result.sagaStatus === 'gagal_jantung_paru' ? (
                <HeartPulse className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
              ) : (
                <AlertOctagon className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
              )}
              <span>
                {result.sagaStatus === 'gagal_jantung_paru'
                  ? 'SAGA: GAGAL JANTUNG PARU'
                  : result.sagaStatus === 'penyakit_sangat_berat'
                    ? 'SAGA: PENYAKIT SANGAT BERAT'
                    : 'SAGA: STABIL'}
              </span>
            </div>
            <span className="font-mono text-[10.5px] font-bold">
              {result.sagaComponentsCount}/3 sisi
            </span>
          </div>
        </section>

        {/* Live Z-Score WHO */}
        <section className="rounded-xl border border-slate-200 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold text-slate-800 text-[11.5px]">
              <Scale className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
              Z-Score WHO Live
            </span>
            <button
              type="button"
              onClick={() => onJumpStep(4)}
              className="text-[10.5px] font-bold text-[#0F766E] hover:underline cursor-pointer"
            >
              Kurva
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
            {[
              { label: 'BB/PB-TB', val: z.zBbPbTb },
              { label: 'PB/TB-U', val: z.zPbTbU },
              { label: 'IMT/U', val: z.zImtU },
              { label: 'LK/U', val: z.zLkU },
            ].map((item) => {
              const color =
                item.val === null
                  ? 'text-slate-400'
                  : item.val < -3 || item.val > 3
                    ? 'text-[#DC2626]'
                    : item.val < -2 || item.val > 2
                      ? 'text-[#D97706]'
                      : 'text-[#16A34A]';
              return (
                <div
                  key={item.label}
                  className="rounded-lg bg-slate-50 border border-slate-200 px-2 py-1.5 flex items-center justify-between gap-1"
                >
                  <span className="text-slate-500 text-[9.5px] whitespace-nowrap">{item.label}</span>
                  <span className={`font-bold text-[10.5px] whitespace-nowrap ${color}`}>
                    {item.val !== null ? `${item.val > 0 ? `+${item.val}` : item.val} SD` : '-'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Klasifikasi Aktif Real-Time */}
        <section className="rounded-xl border border-slate-200 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold text-slate-800 text-[11.5px]">
              <Activity className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
              Klasifikasi Aktif ({result.kartuKlasifikasi.length})
            </span>
          </div>
          <div className="space-y-1.5">
            {result.kartuKlasifikasi.map((c) => {
              const pill =
                c.severity === 'merah'
                  ? 'bg-red-50 border-red-200 text-[#991B1B]'
                  : c.severity === 'kuning'
                    ? 'bg-amber-50 border-amber-200 text-[#92400E]'
                    : 'bg-emerald-50 border-emerald-200 text-[#166534]';
              return (
                <div
                  key={c.id}
                  className={`rounded-lg border px-2.5 py-1.5 flex items-center justify-between gap-2 ${pill}`}
                >
                  <span className="font-bold text-[11px] leading-snug">{c.judul}</span>
                  <span className="text-[9.5px] font-extrabold uppercase shrink-0">
                    {c.severity}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Status Imunisasi & Kejar */}
        <section
          className={`rounded-xl border p-3 ${
            result.imunisasiEval.tundaImunisasi
              ? 'bg-red-50 border-red-200 text-red-950'
              : result.imunisasiEval.imunisasiTerlewat.length > 0
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-bold text-[11.5px]">
              {result.imunisasiEval.tundaImunisasi ? (
                <ShieldAlert className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
              ) : (
                <Syringe className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
              )}
              {result.imunisasiEval.tundaImunisasi
                ? 'TUNDA IMUNISASI'
                : result.imunisasiEval.imunisasiTerlewat.length > 0
                  ? `${result.imunisasiEval.imunisasiTerlewat.length} Imunisasi Kejar`
                  : 'Imunisasi Lengkap'}
            </span>
            <button
              type="button"
              onClick={() => onJumpStep(5)}
              className="text-[10.5px] font-bold underline cursor-pointer shrink-0"
            >
              Cek
            </button>
          </div>
          {result.imunisasiEval.tundaImunisasi ? (
            <p className="text-[11px] mt-1">
              Terdapat klasifikasi MERAH. Tunda imunisasi hingga kondisi gawat teratasi.
            </p>
          ) : result.imunisasiEval.imunisasiTerlewat.length > 0 ? (
            <p className="text-[11px] mt-1">
              Kejar: {result.imunisasiEval.imunisasiTerlewat.map((i) => i.nama).join(', ')}
            </p>
          ) : null}
        </section>

        {/* Preview Dosis Obat Terindikasi */}
        <section className="rounded-xl border border-slate-200 p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold text-slate-800 text-[11.5px]">
              <Pill className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
              Ringkasan Dosis ({pasien.beratBadanKg} kg)
            </span>
            <button
              type="button"
              onClick={() => onJumpStep(6)}
              className="text-[10.5px] font-bold text-[#0F766E] hover:underline cursor-pointer"
            >
              Atur
            </button>
          </div>
          <div className="space-y-1 text-[11px] font-mono text-slate-700">
            <div className="flex justify-between">
              <span>Parasetamol ({adjustableDoses.parasetamolMgPerKg} mg/kg):</span>
              <span className="font-bold text-slate-900">
                {pctMg} mg ({roundToHalf((pctMg / 120) * 5)} mL)
              </span>
            </div>
            {result.indikasiDosis.amoksisilinPneumonia && (
              <div className="flex justify-between">
                <span>Amoksisilin ({adjustableDoses.amoksisilinPneumoniaMgPerKg} mg/kg):</span>
                <span className="font-bold text-[#D97706]">{amoxMg} mg (2x/hr)</span>
              </div>
            )}
            {result.indikasiDosis.oralitTerapiB && (
              <div className="flex justify-between">
                <span>Oralit Terapi B:</span>
                <span className="font-bold text-[#D97706]">
                  {result.dosis.oralitTerapiB.volumeMl} mL
                </span>
              </div>
            )}
            {result.indikasiDosis.zinc && (
              <div className="flex justify-between">
                <span>Zinc (10 hr):</span>
                <span className="font-bold text-[#0F766E]">{result.dosis.zinc.dosisMg} mg/hr</span>
              </div>
            )}
          </div>
        </section>
      </div>
    </aside>
  );
}
