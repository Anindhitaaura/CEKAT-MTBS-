import { useState } from 'react';
import { AlertTriangle, Minus, Pill, Plus, RotateCcw } from 'lucide-react';
import type { AdjustableDoseDrugState, DoseCalculation, MTBSResult } from '../types/mtbs';
import { createDefaultAdjustableDoses, roundToHalf } from '../utils/mtbsEngine';

interface AdjustableDosePanelProps {
  beratBadanKg: number;
  dosis: DoseCalculation;
  indikasi?: MTBSResult['indikasiDosis'];
  value: AdjustableDoseDrugState;
  onChange: (next: AdjustableDoseDrugState) => void;
  mode?: 'clinical' | 'calculator';
}

interface StepperRowProps {
  id: string;
  title: string;
  subtitle: string;
  unitLabel: string;
  mgPerKg: number;
  minSafe: number;
  maxSafe: number;
  sliderMin: number;
  sliderMax: number;
  step: number;
  onChangeMgPerKg: (v: number) => void;
  computedDoseLabel: string;
  computedVolumeLabel: string;
  selectElement?: React.ReactNode;
  secondarySelectElement?: React.ReactNode;
  indicated?: boolean;
}

function AdjustableDrugCard({
  id,
  title,
  subtitle,
  unitLabel,
  mgPerKg,
  minSafe,
  maxSafe,
  sliderMin,
  sliderMax,
  step,
  onChangeMgPerKg,
  computedDoseLabel,
  computedVolumeLabel,
  selectElement,
  secondarySelectElement,
  indicated,
}: StepperRowProps) {
  const isOverMax = mgPerKg > maxSafe;
  const isUnderMin = mgPerKg < minSafe;

  return (
    <div
      className={`rounded-2xl border p-3.5 space-y-2.5 ${
        isOverMax
          ? 'bg-red-50/80 border-red-300'
          : indicated
            ? 'bg-teal-50/50 border-teal-200'
            : 'bg-slate-50/80 border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[13px] font-extrabold text-slate-900">{title}</span>
            {indicated && (
              <span className="rounded bg-[#0F766E] px-1.5 py-0.5 text-[9.5px] font-bold text-white whitespace-nowrap">
                Terindikasi
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        <div className="text-right shrink-0">
          <span className="block font-mono text-[13.5px] font-extrabold text-[#0F766E] whitespace-nowrap">
            {computedVolumeLabel}
          </span>
          <span className="block font-mono text-[10.5px] text-slate-600 whitespace-nowrap">
            {computedDoseLabel}
          </span>
        </div>
      </div>

      {/* Stepper (-) / Slider / (+) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Kurangi dosis ${title}`}
          onClick={() => onChangeMgPerKg(Math.max(sliderMin, Number((mgPerKg - step).toFixed(1))))}
          className="w-10 h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 cursor-pointer"
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between text-[10.5px] font-mono mb-1">
            <label htmlFor={`${id}-slider`} className="font-semibold text-slate-600">
              Target: <strong className="text-slate-900">{mgPerKg}</strong> {unitLabel}
            </label>
            <span className="text-slate-500">
              Aman: {minSafe === maxSafe ? `${maxSafe}` : `${minSafe}–${maxSafe}`} {unitLabel}
            </span>
          </div>
          <input
            id={`${id}-slider`}
            type="range"
            min={sliderMin}
            max={sliderMax}
            step={step}
            value={mgPerKg}
            onChange={(e) => onChangeMgPerKg(Number(e.target.value))}
            className="w-full accent-[#0F766E] cursor-pointer h-2"
          />
        </div>

        <button
          type="button"
          aria-label={`Tambah dosis ${title}`}
          onClick={() => onChangeMgPerKg(Math.min(sliderMax, Number((mgPerKg + step).toFixed(1))))}
          className="w-10 h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Dropdown Sediaan / Durasi */}
      {(selectElement || secondarySelectElement) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
          {selectElement}
          {secondarySelectElement}
        </div>
      )}

      {/* Peringatan Batas Aman */}
      {isOverMax && (
        <div
          role="alert"
          className="rounded-xl bg-[#DC2626] text-white px-3 py-2 text-[11px] font-bold flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Peringatan: Dosis ({mgPerKg} {unitLabel}) melebihi batas maksimal aman MTBS ({maxSafe} {unitLabel})!
          </span>
        </div>
      )}
      {isUnderMin && (
        <div
          role="alert"
          className="rounded-xl bg-amber-100 border border-amber-300 text-amber-950 px-3 py-1.5 text-[11px] font-semibold flex items-center gap-2"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0" aria-hidden="true" />
          <span>
            Dosis berada di bawah rentang efektif MTBS ({minSafe} {unitLabel}).
          </span>
        </div>
      )}
    </div>
  );
}

export function AdjustableDosePanel({
  beratBadanKg,
  dosis,
  indikasi,
  value,
  onChange,
  mode = 'clinical',
}: AdjustableDosePanelProps) {
  const [showOptional, setShowOptional] = useState(mode === 'calculator');
  const bb = Math.max(2, Math.min(40, beratBadanKg || 2));

  // Hitung live berdasarkan slider
  const pctMg = Math.round(bb * value.parasetamolMgPerKg);
  const pctMl = roundToHalf((pctMg / 120) * 5);

  const amoxPneuMg = Math.round(bb * value.amoksisilinPneumoniaMgPerKg);
  const amoxPneuMl =
    value.amoksisilinSediaan === 'sirup_125'
      ? roundToHalf((amoxPneuMg / 125) * 5)
      : roundToHalf((amoxPneuMg / 250) * 5);

  const amoxGbMg = Math.round(bb * value.amoksisilinGiziBurukMgPerKg);
  const amoxGbMl = roundToHalf((amoxGbMg / 125) * 5);

  const kotriMg = Math.round(bb * value.kotrimoksazolTmpMgPerKg);
  const kotriMl = roundToHalf((kotriMg / 40) * 5);

  const showAmoxPneu = mode === 'calculator' || showOptional || Boolean(indikasi?.amoksisilinPneumonia);
  const showAmoxGb = mode === 'calculator' || showOptional || Boolean(indikasi?.amoksisilinGiziBuruk);
  const showKotri = mode === 'calculator' || showOptional || Boolean(indikasi?.kotrimoksazolDisentri);

  return (
    <section className="app-card p-4 space-y-3" aria-labelledby="adjustable-dose-heading">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Pill className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <div>
            <h3 id="adjustable-dose-heading" className="text-[14px] font-bold text-slate-900">
              Dosis Obat Otomatis &amp; Adjustable ({bb} kg)
            </h3>
            <p className="text-[11px] text-slate-500">
              Sesuaikan target mg/kgBB dan sediaan obat sesuai ketersediaan Puskesmas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {mode === 'clinical' && (
            <button
              type="button"
              onClick={() => setShowOptional((prev) => !prev)}
              className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              {showOptional ? 'Sembunyikan Opsional' : 'Semua Obat'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onChange(createDefaultAdjustableDoses())}
            className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Standar MTBS</span>
          </button>
        </div>
      </div>

      {/* Parasetamol */}
      <AdjustableDrugCard
        id="pct"
        title="Parasetamol"
        subtitle={dosis.parasetamol.frekuensi}
        unitLabel="mg/kg"
        mgPerKg={value.parasetamolMgPerKg}
        minSafe={10}
        maxSafe={15}
        sliderMin={8}
        sliderMax={20}
        step={0.5}
        indicated={indikasi?.parasetamol}
        onChangeMgPerKg={(v) => onChange({ ...value, parasetamolMgPerKg: v })}
        computedDoseLabel={`${pctMg} mg / kali`}
        computedVolumeLabel={
          value.parasetamolSediaan === 'sirup_120'
            ? `${pctMl} mL`
            : pctMg >= 250
              ? '1/2 tab (250 mg)'
              : '1/4 tab (125 mg)'
        }
        selectElement={
          <label className="block">
            <span className="block text-[10px] font-bold text-slate-500 mb-1">Sediaan</span>
            <select
              value={value.parasetamolSediaan}
              onChange={(e) =>
                onChange({
                  ...value,
                  parasetamolSediaan: e.target.value as AdjustableDoseDrugState['parasetamolSediaan'],
                })
              }
              className="w-full min-h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-[12px] font-semibold text-slate-800"
            >
              <option value="sirup_120">Sirup 120 mg / 5 mL</option>
              <option value="tablet_500">Tablet 500 mg</option>
            </select>
          </label>
        }
      />

      {/* Amoksisilin Pneumonia / OMA */}
      {showAmoxPneu && (
        <AdjustableDrugCard
          id="amox-pneu"
          title="Amoksisilin (Pneumonia / OMA)"
          subtitle="2x sehari (tiap 12 jam) · Acuan MTBS 40–45 mg/kg/kali"
          unitLabel="mg/kg"
          mgPerKg={value.amoksisilinPneumoniaMgPerKg}
          minSafe={40}
          maxSafe={45}
          sliderMin={30}
          sliderMax={55}
          step={1}
          indicated={indikasi?.amoksisilinPneumonia}
          onChangeMgPerKg={(v) => onChange({ ...value, amoksisilinPneumoniaMgPerKg: v })}
          computedDoseLabel={`${amoxPneuMg} mg / kali (2x/hr)`}
          computedVolumeLabel={
            value.amoksisilinSediaan === 'tablet_500'
              ? amoxPneuMg >= 500
                ? '1 kaplet (500 mg)'
                : '1/2 kaplet (250 mg)'
              : `${amoxPneuMl} mL`
          }
          selectElement={
            <label className="block">
              <span className="block text-[10px] font-bold text-slate-500 mb-1">Sediaan</span>
              <select
                value={value.amoksisilinSediaan}
                onChange={(e) =>
                  onChange({
                    ...value,
                    amoksisilinSediaan: e.target.value as AdjustableDoseDrugState['amoksisilinSediaan'],
                  })
                }
                className="w-full min-h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-[12px] font-semibold text-slate-800"
              >
                <option value="sirup_125">Sirup Kering 125 mg / 5 mL</option>
                <option value="sirup_250">Sirup Forte 250 mg / 5 mL</option>
                <option value="tablet_500">Kaplet 500 mg</option>
              </select>
            </label>
          }
          secondarySelectElement={
            <label className="block">
              <span className="block text-[10px] font-bold text-slate-500 mb-1">Durasi</span>
              <select
                value={value.amoksisilinDurasi}
                onChange={(e) =>
                  onChange({
                    ...value,
                    amoksisilinDurasi: e.target.value as AdjustableDoseDrugState['amoksisilinDurasi'],
                  })
                }
                className="w-full min-h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-[12px] font-semibold text-slate-800"
              >
                <option value="3 hari">3 Hari (Pneumonia)</option>
                <option value="5 hari">5 Hari (OMA / HIV Tinggi)</option>
              </select>
            </label>
          }
        />
      )}

      {/* Amoksisilin Gizi Buruk */}
      {showAmoxGb && (
        <AdjustableDrugCard
          id="amox-gb"
          title="Amoksisilin (Gizi Buruk Rawat Jalan)"
          subtitle="3x sehari (tiap 8 jam) selama 5–7 hari · Acuan 15 mg/kg/kali"
          unitLabel="mg/kg"
          mgPerKg={value.amoksisilinGiziBurukMgPerKg}
          minSafe={15}
          maxSafe={15}
          sliderMin={10}
          sliderMax={25}
          step={1}
          indicated={indikasi?.amoksisilinGiziBuruk}
          onChangeMgPerKg={(v) => onChange({ ...value, amoksisilinGiziBurukMgPerKg: v })}
          computedDoseLabel={`${amoxGbMg} mg / kali (3x/hr)`}
          computedVolumeLabel={`${amoxGbMl} mL (Sirup 125)`}
        />
      )}

      {/* Kotrimoksazol Disentri */}
      {showKotri && (
        <AdjustableDrugCard
          id="kotrimoksazol"
          title="Kotrimoksazol (Disentri)"
          subtitle="2x sehari selama 5 hari · Acuan 4 mg TMP/kg/kali"
          unitLabel="mg TMP/kg"
          mgPerKg={value.kotrimoksazolTmpMgPerKg}
          minSafe={4}
          maxSafe={4}
          sliderMin={2}
          sliderMax={8}
          step={0.5}
          indicated={indikasi?.kotrimoksazolDisentri}
          onChangeMgPerKg={(v) => onChange({ ...value, kotrimoksazolTmpMgPerKg: v })}
          computedDoseLabel={`${kotriMg} mg TMP / kali`}
          computedVolumeLabel={`${kotriMl} mL (Sirup 40 mg TMP/5mL)`}
        />
      )}

      {/* Obat Protokol Tetap (Oralit Terapi B, Zinc, Zat Besi, Diazepam) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
        {(mode === 'calculator' || indikasi?.oralitTerapiB) && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 flex items-center justify-between gap-2">
            <div>
              <span className="font-bold text-amber-950 block">Oralit Terapi B (75 mL/kg)</span>
              <span className="text-[10.5px] text-amber-800">{dosis.oralitTerapiB.periode}</span>
            </div>
            <span className="font-mono font-bold text-[#D97706] whitespace-nowrap shrink-0">
              {dosis.oralitTerapiB.volumeMl} mL ({dosis.oralitTerapiB.jumlahBungkus} bks)
            </span>
          </div>
        )}

        {(mode === 'calculator' || indikasi?.zinc) && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-2">
            <div>
              <span className="font-bold text-slate-900 block">Tablet Zinc (10 Hari)</span>
              <span className="text-[10.5px] text-slate-500">{dosis.zinc.tabletLabel}</span>
            </div>
            <span className="font-mono font-bold text-[#0F766E] whitespace-nowrap shrink-0">
              {dosis.zinc.dosisMg} mg/hr
            </span>
          </div>
        )}

        {(mode === 'calculator' || indikasi?.zatBesi) && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-2">
            <div>
              <span className="font-bold text-slate-900 block">Zat Besi Anemia (3 mg/kg)</span>
              <span className="text-[10.5px] text-slate-500">{dosis.zatBesi.durasi}</span>
            </div>
            <span className="font-mono font-bold text-[#0F766E] whitespace-nowrap shrink-0">
              {dosis.zatBesi.sirup50Ml} mL/hr
            </span>
          </div>
        )}

        {(mode === 'calculator' || indikasi?.diazepam) && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-center justify-between gap-2">
            <div>
              <span className="font-bold text-red-950 block">Diazepam Rektal (Kejang)</span>
              <span className="text-[10.5px] text-red-800">0,5 mg/kgBB rektal</span>
            </div>
            <span className="font-mono font-bold text-[#DC2626] whitespace-nowrap shrink-0">
              {dosis.diazepamRektal.dosisMg} mg ({dosis.diazepamRektal.volumeMl} mL)
            </span>
          </div>
        )}
      </div>

      {mode === 'clinical' && (
        <div>
          <label htmlFor="dose-notes" className="block text-[11px] font-semibold text-slate-600 mb-1">
            Catatan Resep / Konseling Ibu (Masuk ke SOAP)
          </label>
          <input
            id="dose-notes"
            type="text"
            value={value.catatanTambahan}
            onChange={(e) => onChange({ ...value, catatanTambahan: e.target.value })}
            placeholder="Contoh: Minum obat sesudah makan, kembali segera jika sesak / malas minum"
            className="w-full min-h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] text-slate-800 focus:bg-white focus:border-[#0F766E] focus:outline-none"
          />
        </div>
      )}
    </section>
  );
}
