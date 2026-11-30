import { ArrowLeft, ArrowRight, Droplet, Scale } from 'lucide-react';
import { calculateAnthropometryZScores } from '../data/whoStandards';
import type {
  AnemiaPallor,
  EdemaGrade,
  GrowthAnemiaAssessment,
  PatientEMRVitals,
} from '../types/mtbs';
import { GrowthChartSvg } from './GrowthChartSvg';
import { ThumbToggleRow } from './ThumbToggleRow';

interface Step4GrowthAnemiaProps {
  pasien: PatientEMRVitals;
  giziAnemia: GrowthAnemiaAssessment;
  onChange: (updated: GrowthAnemiaAssessment) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step4GrowthAnemia({
  pasien,
  giziAnemia,
  onChange,
  onBack,
  onNext,
}: Step4GrowthAnemiaProps) {
  const zScores = calculateAnthropometryZScores({
    gender: pasien.jenisKelamin,
    usiaBulan: pasien.usiaBulan,
    beratBadanKg: pasien.beratBadanKg,
    pbTbCm: pasien.pbTbCm,
    lingkarKepalaCm: pasien.lingkarKepalaCm > 0 ? pasien.lingkarKepalaCm : null,
  });

  return (
    <div className="space-y-3.5 pb-4">
      {/* Kurva Pertumbuhan Interaktif WHO */}
      <GrowthChartSvg
        gender={pasien.jenisKelamin}
        usiaBulan={pasien.usiaBulan}
        beratBadanKg={pasien.beratBadanKg}
        pbTbCm={pasien.pbTbCm}
        lingkarKepalaCm={pasien.lingkarKepalaCm}
      />

      {/* Ringkasan Z-Score */}
      <div className="grid grid-cols-4 gap-1.5">
        {[
          { label: 'BB/PB-TB', val: `${zScores.zBbPbTb > 0 ? `+${zScores.zBbPbTb}` : zScores.zBbPbTb}` },
          { label: 'PB/TB-U', val: `${zScores.zPbTbU > 0 ? `+${zScores.zPbTbU}` : zScores.zPbTbU}` },
          { label: 'IMT/U', val: `${zScores.zImtU > 0 ? `+${zScores.zImtU}` : zScores.zImtU}` },
          {
            label: 'LK/U',
            val:
              zScores.zLkU !== null
                ? `${zScores.zLkU > 0 ? `+${zScores.zLkU}` : zScores.zLkU}`
                : '-',
          },
        ].map((item) => (
          <div key={item.label} className="app-card p-2 text-center">
            <span className="block text-[9.5px] font-bold text-slate-500">{item.label}</span>
            <span className="block text-[12px] font-mono font-bold text-slate-900 mt-0.5">
              {item.val} SD
            </span>
          </div>
        ))}
      </div>

      {/* Penilaian Status Gizi (MTBS 2022 hal. 12) */}
      <section className="app-card p-4 space-y-3" aria-labelledby="gizi-heading">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <h2 id="gizi-heading" className="text-[14px] font-bold text-slate-900">
            Penilaian Status Gizi &amp; Edema Bilateral
          </h2>
        </div>

        <div>
          <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
            Edema Bilateral (Pitting di kedua punggung kaki / tungkai / seluruh tubuh)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {([
              { id: 'tidak', label: 'Tidak Ada' },
              { id: '+1', label: 'Derajat +1' },
              { id: '+2', label: 'Derajat +2' },
              { id: '+3', label: 'Derajat +3' },
            ] as Array<{ id: EdemaGrade; label: string }>).map((opt) => {
              const active = giziAnemia.edemaBilateral === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...giziAnemia, edemaBilateral: opt.id })}
                  className={`min-h-11 rounded-xl border px-2 text-[11.5px] font-bold cursor-pointer ${
                    active
                      ? opt.id === '+3'
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : opt.id === '+1' || opt.id === '+2'
                          ? 'bg-[#D97706] text-white border-[#D97706]'
                          : 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <ThumbToggleRow
          id="gizi-komplikasi"
          label="Ada komplikasi medis (pneumonia, diare, demam berat, anoreksia, dll)"
          checked={giziAnemia.komplikasiMedisGizi}
          onChange={(v) => onChange({ ...giziAnemia, komplikasiMedisGizi: v })}
        />

        <ThumbToggleRow
          id="gizi-nafsu-makan"
          label="Tidak mau makan / Uji nafsu makan RUTF buruk"
          checked={giziAnemia.nafsuMakanBuruk}
          onChange={(v) => onChange({ ...giziAnemia, nafsuMakanBuruk: v })}
        />
      </section>

      {/* Penilaian Anemia (MTBS 2022 hal. 14) */}
      <section className="app-card p-4 space-y-3" aria-labelledby="anemia-heading">
        <div className="flex items-center gap-2">
          <Droplet className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
          <h2 id="anemia-heading" className="text-[14px] font-bold text-slate-900">
            Penilaian Anemia
          </h2>
        </div>

        <div>
          <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
            Kepucatan Telapak Tangan / Konjungtiva / Bibir / Bantalan Kuku
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: 'tidak', label: 'Tidak Pucat' },
              { id: 'agak_pucat', label: 'Agak Pucat' },
              { id: 'sangat_pucat', label: 'Sangat Pucat' },
            ] as Array<{ id: AnemiaPallor; label: string }>).map((opt) => {
              const active = giziAnemia.kepucatan === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...giziAnemia, kepucatan: opt.id })}
                  className={`min-h-11 rounded-xl border px-2 text-[11.5px] font-bold cursor-pointer ${
                    active
                      ? opt.id === 'sangat_pucat'
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : opt.id === 'agak_pucat'
                          ? 'bg-[#D97706] text-white border-[#D97706]'
                          : 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="hb-gram" className="block text-[11px] font-semibold text-slate-600 mb-1">
            Kadar Hemoglobin / Hb (g/dL, opsional jika tersedia alat)
          </label>
          <input
            id="hb-gram"
            type="number"
            step="0.1"
            min={2}
            max={20}
            inputMode="decimal"
            placeholder="Contoh: 10.5 (kosongkan jika tidak diperiksa)"
            value={giziAnemia.hbGramDl ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              onChange({
                ...giziAnemia,
                hbGramDl: val === '' ? null : Math.max(0, Number(val)),
              });
            }}
            className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F766E] focus:outline-none"
          />
        </div>
      </section>

      {/* Sticky Bottom CTA */}
      <div className="step-sticky-bar flex gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-12 px-3.5 rounded-2xl border border-slate-300 bg-white text-slate-700 font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Penyakit</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 min-h-12 px-3.5 rounded-2xl btn-primary-teal font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span className="whitespace-nowrap">Lanjut ke Imunisasi &amp; Vit A</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
