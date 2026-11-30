import { ArrowRight, FlaskConical, Play } from 'lucide-react';
import type { MTBSExamInput } from '../types/mtbs';
import { SIMULATION_CASES } from '../utils/mtbsEngine';
import { SeverityBadge } from './SeverityBadge';

interface SimulationTabProps {
  onLoadSimulation: (input: MTBSExamInput, jumpToStep: number) => void;
}

export function SimulationTab({ onLoadSimulation }: SimulationTabProps) {
  return (
    <div className="space-y-4 pb-4 max-w-5xl mx-auto">
      <section className="app-card p-4 bg-amber-50/70 border-amber-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-[14.5px] font-extrabold text-slate-900">
              Mode Simulasi &amp; Latihan Kasus MTBS 2022
            </h2>
            <p className="text-[12px] text-slate-700 mt-0.5 leading-relaxed">
              Pilih kasus uji di bawah untuk mempraktikkan alur SAGA, Pneumonia, Diare, Dengue Warning Signs, Kurva WHO, dan Imunisasi Kejar. Saat dijalankan, penanda <strong className="text-amber-950">MODE SIMULASI</strong> aktif agar data latihan tidak tercampur dengan arsip pasien asli.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {SIMULATION_CASES.map((sim) => (
          <article key={sim.id} className="app-card p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[14px] font-extrabold text-slate-900 leading-snug">
                  {sim.judul}
                </h3>
                <SeverityBadge
                  severity={sim.badge}
                  size="sm"
                  customLabel={sim.badge.toUpperCase()}
                />
              </div>

              <p className="text-[12px] text-slate-700 leading-relaxed">{sim.ringkasan}</p>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-[11.5px] text-slate-600">
                <strong className="text-slate-800">Fokus Klinis:</strong> {sim.fokusKlinis}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onLoadSimulation(structuredClone(sim.input), 1)}
                className="min-h-10 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 text-[#0F766E] text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Uji Kasus Ini</span>
              </button>
              <button
                type="button"
                onClick={() => onLoadSimulation(structuredClone(sim.input), 6)}
                className="min-h-10 rounded-xl btn-primary-teal text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Lihat Hasil</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
