import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCheck,
  Pill,
  ShieldAlert,
  Sparkles,
  Syringe,
} from 'lucide-react';
import type {
  ImmunizationAssessment,
  ImmunizationEvaluation,
  ImmunizationId,
  PatientEMRVitals,
} from '../types/mtbs';
import { IMMUNIZATION_SCHEDULE } from '../utils/mtbsEngine';
import { ThumbToggleRow } from './ThumbToggleRow';

interface Step5ImmunizationProps {
  pasien: PatientEMRVitals;
  imunisasi: ImmunizationAssessment;
  imunisasiEval: ImmunizationEvaluation;
  onChange: (updated: ImmunizationAssessment) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step5Immunization({
  pasien,
  imunisasi,
  imunisasiEval,
  onChange,
  onBack,
  onNext,
}: Step5ImmunizationProps) {
  const toggleVaccine = (id: ImmunizationId) => {
    const exists = imunisasi.sudahDiberikan.includes(id);
    const next = exists
      ? imunisasi.sudahDiberikan.filter((item) => item !== id)
      : [...imunisasi.sudahDiberikan, id];
    onChange({ ...imunisasi, sudahDiberikan: next });
  };

  const markAllUpToAge = () => {
    const eligible = IMMUNIZATION_SCHEDULE.filter((item) => item.dueMonth <= pasien.usiaBulan).map(
      (i) => i.id
    );
    onChange({ ...imunisasi, sudahDiberikan: eligible });
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* Peringatan Tunda Imunisasi (Merah) atau Status Imunisasi Kejar */}
      {imunisasiEval.tundaImunisasi ? (
        <section
          role="alert"
          data-testid="tunda-imunisasi-banner"
          className="status-banner-merah-solid rounded-2xl p-4 shadow-sm flex items-start gap-3"
        >
          <ShieldAlert className="w-6 h-6 text-white shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-extrabold uppercase tracking-wide">
              TUNDA IMUNISASI HARI INI
            </h2>
            <p className="text-[12px] text-red-50 mt-1 leading-relaxed">
              Ditemukan klasifikasi <strong>MERAH (Rujuk Segera)</strong>. Jangan berikan imunisasi hari ini—prioritaskan tatalaksana pra-rujukan dan rujuk ke Rumah Sakit terlebih dahulu.
            </p>
          </div>
        </section>
      ) : imunisasiEval.imunisasiTerlewat.length > 0 ? (
        <section
          data-testid="imunisasi-kejar-banner"
          className="status-banner-kuning rounded-2xl p-4 space-y-2"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Syringe className="w-4.5 h-4.5 text-[#D97706] shrink-0" aria-hidden="true" />
              <h2 className="text-[13.5px] font-extrabold text-amber-950">
                Imunisasi Kejar Hari Ini ({imunisasiEval.imunisasiTerlewat.length} Vaksin)
              </h2>
            </div>
            <span className="rounded-md bg-amber-200/80 px-2 py-0.5 text-[10.5px] font-bold text-amber-950">
              Usia {pasien.usiaBulan} Bulan
            </span>
          </div>
          <p className="text-[11.5px] text-amber-900">
            Vaksin berikut telah melewati jadwal usia anak dan belum tercatat diberikan:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {imunisasiEval.imunisasiTerlewat.map((item) => (
              <span
                key={item.id}
                className="rounded-lg bg-white border border-amber-300 px-2.5 py-1 text-[11px] font-bold text-amber-950"
              >
                {item.nama} ({item.jadwalLabel})
              </span>
            ))}
          </div>
        </section>
      ) : (
        <section className="status-banner-hijau rounded-2xl p-3.5 flex items-center gap-2.5">
          <CheckCheck className="w-5 h-5 text-[#16A34A] shrink-0" aria-hidden="true" />
          <div className="text-[12px]">
            <strong className="block text-emerald-950">Status Imunisasi Lengkap Sesuai Umur</strong>
            <span className="text-emerald-800">
              Seluruh jadwal imunisasi s/d {pasien.usiaBulan} bulan telah terpenuhi.
            </span>
          </div>
        </section>
      )}

      {/* Checklist Imunisasi Lengkap Kemenkes 2022 (0-59 Bln) */}
      <section className="app-card p-4 space-y-3" aria-labelledby="imunisasi-heading">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Syringe className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <div>
              <h2 id="imunisasi-heading" className="text-[14px] font-bold text-slate-900">
                Ceklis Status Imunisasi (0–59 Bulan)
              </h2>
              <p className="text-[11px] text-slate-500">
                Centang imunisasi yang SUDAH diterima anak sebelumnya
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={markAllUpToAge}
            className="rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E] cursor-pointer whitespace-nowrap"
          >
            Tandai Lengkap s/d {pasien.usiaBulan} Bln
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {IMMUNIZATION_SCHEDULE.map((item) => {
            const checked = imunisasi.sudahDiberikan.includes(item.id);
            const isDueOrOverdue = item.dueMonth <= pasien.usiaBulan;
            const isMissed = isDueOrOverdue && !checked;
            return (
              <button
                key={item.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleVaccine(item.id)}
                className={`min-h-11 rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${
                  checked
                    ? 'bg-teal-50/80 border-teal-300 text-slate-900'
                    : isMissed
                      ? 'bg-amber-50/70 border-amber-300 text-amber-950'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div className="min-w-0">
                  <span className="block text-[12px] font-bold truncate">{item.nama}</span>
                  <span className="block text-[10.5px] opacity-80">
                    Jadwal: {item.jadwalLabel}
                    {isMissed ? ' · Belum (Kejar)' : !isDueOrOverdue ? ' · Belum waktunya' : ''}
                  </span>
                </div>
                <span
                  className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                    checked
                      ? 'bg-[#0F766E] border-[#0F766E] text-white'
                      : 'bg-white border-slate-300 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Suplementasi Vitamin A */}
      <section className="app-card p-4 space-y-2.5" aria-labelledby="vita-heading">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
            <h2 id="vita-heading" className="text-[14px] font-bold text-slate-900">
              Vitamin A &amp; Pencegahan
            </h2>
          </div>
          <span
            className={`rounded-lg px-2.5 py-1 text-[11px] font-mono font-bold border whitespace-nowrap ${
              imunisasiEval.vitaminARekomendasi.dosisIu === 100000
                ? 'bg-blue-50 border-blue-200 text-blue-800'
                : 'bg-red-50 border-red-200 text-[#DC2626]'
            }`}
          >
            {imunisasiEval.vitaminARekomendasi.kapsulLabel}
          </span>
        </div>

        <p className="text-[12px] text-slate-600 leading-relaxed">
          {imunisasiEval.vitaminARekomendasi.alasan}
        </p>

        <ThumbToggleRow
          id="berikan-vit-a"
          label={
            imunisasiEval.vitaminARekomendasi.indikasiPengobatan
              ? 'Berikan Vitamin A Pengobatan (Campak / Gizi Buruk)'
              : 'Berikan Suplementasi Vitamin A Rutin hari ini'
          }
          checked={imunisasi.berikanVitaminAHariIni}
          tone="teal"
          onChange={(v) => onChange({ ...imunisasi, berikanVitaminAHariIni: v })}
        />
      </section>

      {/* Obat Cacing (>= 12 bulan) */}
      <section className="app-card p-4 space-y-2.5" aria-labelledby="cacing-heading">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Pill className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <h2 id="cacing-heading" className="text-[14px] font-bold text-slate-900">
              Pemberian Obat Cacing (&ge; 12 Bulan)
            </h2>
          </div>
          <span className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-[10.5px] font-bold text-slate-700 whitespace-nowrap">
            {imunisasiEval.obatCacingRekomendasi.layakUmur ? 'Layak Umur' : 'Belum Layak'}
          </span>
        </div>

        <p className="text-[12px] text-slate-700 font-semibold">
          {imunisasiEval.obatCacingRekomendasi.dosisLabel}
        </p>
        <p className="text-[11.5px] text-slate-500">
          {imunisasiEval.obatCacingRekomendasi.catatan}
        </p>

        {imunisasiEval.obatCacingRekomendasi.layakUmur && (
          <ThumbToggleRow
            id="belum-obat-cacing"
            label="Anak belum mendapat obat cacing dalam 6 bulan terakhir (berikan dosis hari ini)"
            checked={imunisasi.belumObatCacing6Bulan}
            tone="teal"
            onChange={(v) => onChange({ ...imunisasi, belumObatCacing6Bulan: v })}
          />
        )}
      </section>

      {/* Sticky Bottom CTA */}
      <div className="step-sticky-bar flex gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-12 px-3.5 rounded-2xl border border-slate-300 bg-white text-slate-700 font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kurva &amp; Gizi</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 min-h-12 px-3.5 rounded-2xl btn-primary-teal font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span className="whitespace-nowrap">Lihat Hasil &amp; Tatalaksana</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
