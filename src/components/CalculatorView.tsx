import { useState } from 'react';
import { Calculator, Pill, Ruler } from 'lucide-react';
import { calculateAnthropometryZScores, type GenderCode } from '../data/whoStandards';
import type { AdjustableDoseDrugState } from '../types/mtbs';
import { calculateDosesByWeight, createDefaultAdjustableDoses } from '../utils/mtbsEngine';
import { AdjustableDosePanel } from './AdjustableDosePanel';
import { GrowthChartSvg } from './GrowthChartSvg';

export function CalculatorView() {
  const [subTab, setSubTab] = useState<'dosis' | 'zscore'>('dosis');

  // State Kalkulator Dosis
  const [beratKg, setBeratKg] = useState<number>(10);
  const [usiaBulan, setUsiaBulan] = useState<number>(14);
  const [adjustableDoses, setAdjustableDoses] = useState<AdjustableDoseDrugState>(() =>
    createDefaultAdjustableDoses()
  );

  // State Kalkulator Z-Score
  const [gender, setGender] = useState<GenderCode>('L');
  const [zUsia, setZUsia] = useState<number>(18);
  const [zBb, setZBb] = useState<number>(10.2);
  const [zPbTb, setZPbTb] = useState<number>(80);
  const [zLk, setZLk] = useState<number>(47.2);

  const safeWeight = Math.max(2, Math.min(40, beratKg || 2));
  const safeAge = Math.max(2, Math.min(59, usiaBulan || 2));
  const dosis = calculateDosesByWeight(safeWeight, safeAge);

  const zScores = calculateAnthropometryZScores({
    gender,
    usiaBulan: Math.max(2, Math.min(59, zUsia || 2)),
    beratBadanKg: Math.max(1, zBb || 1),
    pbTbCm: Math.max(40, zPbTb || 45),
    lingkarKepalaCm: zLk > 20 ? zLk : null,
  });

  const doseSection = (
    <div className="space-y-3.5">
      <section className="app-card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-[14px] font-bold text-slate-900">
            Kalkulator Dosis Cepat MTBS 2022
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="calc-bb" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Berat Badan (kg)
            </label>
            <input
              id="calc-bb"
              type="number"
              step="0.5"
              min={2}
              max={40}
              value={beratKg || ''}
              onChange={(e) => setBeratKg(Math.max(0, Number(e.target.value)))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] font-mono font-bold text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="calc-usia" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Umur (2–59 bulan)
            </label>
            <input
              id="calc-usia"
              type="number"
              min={2}
              max={59}
              value={usiaBulan || ''}
              onChange={(e) => setUsiaBulan(Math.max(2, Math.min(59, Number(e.target.value))))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] font-mono font-bold text-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[5, 7.5, 10, 12.5, 15, 18].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setBeratKg(w)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold border cursor-pointer ${
                beratKg === w
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {w} kg
            </button>
          ))}
        </div>
      </section>

      <AdjustableDosePanel
        beratBadanKg={safeWeight}
        dosis={dosis}
        value={adjustableDoses}
        onChange={setAdjustableDoses}
        mode="calculator"
      />
    </div>
  );

  const zScoreSection = (
    <div className="space-y-3.5">
      <section className="app-card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Ruler className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-[14px] font-bold text-slate-900">
            Kalkulator Z-Score &amp; Kurva WHO (2–59 Bln)
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {([
            { id: 'L', label: 'Laki-laki' },
            { id: 'P', label: 'Perempuan' },
          ] as Array<{ id: GenderCode; label: string }>).map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={gender === g.id}
              onClick={() => setGender(g.id)}
              className={`min-h-10 rounded-xl border text-[12px] font-bold cursor-pointer ${
                gender === g.id
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="z-usia" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Umur (bln)
            </label>
            <input
              id="z-usia"
              type="number"
              min={2}
              max={59}
              value={zUsia || ''}
              onChange={(e) => setZUsia(Math.max(2, Math.min(59, Number(e.target.value))))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono font-bold"
            />
          </div>
          <div>
            <label htmlFor="z-bb" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Berat Badan (kg)
            </label>
            <input
              id="z-bb"
              type="number"
              step="0.1"
              min={2}
              max={40}
              value={zBb || ''}
              onChange={(e) => setZBb(Math.max(0, Number(e.target.value)))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono font-bold"
            />
          </div>
          <div>
            <label htmlFor="z-pb" className="block text-[11px] font-semibold text-slate-600 mb-1">
              PB / TB (cm)
            </label>
            <input
              id="z-pb"
              type="number"
              step="0.5"
              min={45}
              max={130}
              value={zPbTb || ''}
              onChange={(e) => setZPbTb(Math.max(0, Number(e.target.value)))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono font-bold"
            />
          </div>
          <div>
            <label htmlFor="z-lk" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Lingkar Kepala (cm)
            </label>
            <input
              id="z-lk"
              type="number"
              step="0.1"
              min={25}
              max={65}
              value={zLk || ''}
              onChange={(e) => setZLk(Math.max(0, Number(e.target.value)))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 pt-1">
          {[
            { label: 'BB/PB-TB', val: zScores.zBbPbTb },
            { label: 'PB/TB-U', val: zScores.zPbTbU },
            { label: 'IMT/U', val: zScores.zImtU },
            { label: 'LK/U', val: zScores.zLkU },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-slate-50 border border-slate-200 p-2 text-center">
              <span className="block text-[9.5px] font-bold text-slate-500">{item.label}</span>
              <span className="block text-[11.5px] font-mono font-bold text-[#0F766E] mt-0.5">
                {item.val !== null ? `${item.val > 0 ? `+${item.val}` : item.val}` : '-'}
              </span>
            </div>
          ))}
        </div>
      </section>

      <GrowthChartSvg
        gender={gender}
        usiaBulan={Math.max(2, Math.min(59, zUsia || 2))}
        beratBadanKg={Math.max(1, zBb || 1)}
        pbTbCm={Math.max(40, zPbTb || 45)}
        lingkarKepalaCm={zLk}
      />
    </div>
  );

  return (
    <div className="space-y-3.5 pb-4 max-w-6xl mx-auto">
      {/* Mobile / Tablet Sub-Tab Switcher */}
      <div className="lg:hidden grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-200/70 p-1" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'dosis'}
          onClick={() => setSubTab('dosis')}
          className={`min-h-10 rounded-xl text-[12.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === 'dosis' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-600'
          }`}
        >
          <Pill className="w-4 h-4" aria-hidden="true" />
          <span>Kalkulator Dosis</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'zscore'}
          onClick={() => setSubTab('zscore')}
          className={`min-h-10 rounded-xl text-[12.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === 'zscore' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-600'
          }`}
        >
          <Ruler className="w-4 h-4" aria-hidden="true" />
          <span>Z-Score WHO</span>
        </button>
      </div>

      {/* Single Responsive Workspace (Tabs on < lg, Side-by-Side on lg+) */}
      <div className="lg:grid lg:grid-cols-12 gap-5 items-start">
        <div className={`lg:col-span-6 ${subTab === 'dosis' ? 'block' : 'hidden lg:block'}`}>
          {doseSection}
        </div>
        <div className={`lg:col-span-6 ${subTab === 'zscore' ? 'block' : 'hidden lg:block'}`}>
          {zScoreSection}
        </div>
      </div>
    </div>
  );
}
