import { Activity, ArrowRight, CheckCircle2, FileBadge2, MapPin, Thermometer, UserRound } from 'lucide-react';
import type { EndemisMalaria, KunjunganType, PatientEMRVitals } from '../types/mtbs';
import type { GenderCode } from '../data/whoStandards';
import { getFastBreathingThreshold } from '../utils/mtbsEngine';

interface Step1EmrDataProps {
  pasien: PatientEMRVitals;
  onChange: (updated: PatientEMRVitals) => void;
  onNext: () => void;
}

export function Step1EmrData({ pasien, onChange, onNext }: Step1EmrDataProps) {
  const ambangNapas = getFastBreathingThreshold(pasien.usiaBulan || 2);
  const isNapasCepat = pasien.frekuensiNapas >= ambangNapas;
  const isDemam = pasien.suhuTubuhC > 37.5;
  const showLila = (pasien.usiaBulan || 0) >= 6;

  const isFormValid =
    pasien.namaAnak.trim().length > 0 &&
    pasien.usiaBulan >= 2 &&
    pasien.usiaBulan <= 59 &&
    pasien.beratBadanKg > 0 &&
    pasien.pbTbCm > 0 &&
    pasien.suhuTubuhC > 30 &&
    pasien.frekuensiNapas > 0;

  const updateField = <K extends keyof PatientEMRVitals>(
    key: K,
    value: PatientEMRVitals[K]
  ) => {
    onChange({ ...pasien, [key]: value });
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* Identitas EMR & SATUSEHAT */}
      <section className="app-card p-4 space-y-3" aria-labelledby="emr-heading">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileBadge2 className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <h2 id="emr-heading" className="text-[14px] font-bold text-slate-900">
              Identitas Pasien & EMR
            </h2>
          </div>
          <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-[#0F766E] border border-teal-200/70">
            SATUSEHAT Ready
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="no-rm" className="block text-[11px] font-semibold text-slate-600 mb-1">
              No. Rekam Medis
            </label>
            <input
              id="no-rm"
              type="text"
              value={pasien.noRm}
              onChange={(e) => updateField('noRm', e.target.value)}
              placeholder="RM-2026-001"
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="nik-anak" className="block text-[11px] font-semibold text-slate-600 mb-1">
              NIK Anak (Opsional)
            </label>
            <input
              id="nik-anak"
              type="text"
              inputMode="numeric"
              maxLength={16}
              value={pasien.nik}
              onChange={(e) => updateField('nik', e.target.value.replace(/\D/g, ''))}
              placeholder="16 digit NIK"
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-mono text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="nama-anak" className="block text-[11px] font-semibold text-slate-600 mb-1">
            Nama Lengkap Anak <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative">
            <UserRound
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="nama-anak"
              type="text"
              value={pasien.namaAnak}
              onChange={(e) => updateField('namaAnak', e.target.value)}
              placeholder="Contoh: An. Arka Wijaya"
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-[13.5px] font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <span className="block text-[11px] font-semibold text-slate-600 mb-1">
              Jenis Kelamin
            </span>
            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Jenis Kelamin">
              {([
                { id: 'L', label: 'Laki-laki' },
                { id: 'P', label: 'Perempuan' },
              ] as Array<{ id: GenderCode; label: string }>).map((g) => {
                const active = pasien.jenisKelamin === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateField('jenisKelamin', g.id)}
                    className={`min-h-11 rounded-xl border text-[12px] font-bold cursor-pointer ${
                      active
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-slate-600 mb-1">
              Jenis Kunjungan
            </span>
            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Jenis Kunjungan">
              {([
                { id: 'pertama', label: 'Pertama' },
                { id: 'ulang', label: 'Ulang' },
              ] as Array<{ id: KunjunganType; label: string }>).map((k) => {
                const active = pasien.kunjungan === k.id;
                return (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateField('kunjungan', k.id)}
                    className={`min-h-11 rounded-xl border text-[12px] font-bold cursor-pointer ${
                      active
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {k.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Antropometri & Tanda Vital */}
      <section className="app-card p-4 space-y-3" aria-labelledby="antropo-heading">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <h2 id="antropo-heading" className="text-[14px] font-bold text-slate-900">
              Antropometri & Tanda Vital
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">Usia 2–59 bln</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="usia-bulan" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Umur (bulan) <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="usia-bulan"
              type="number"
              min={2}
              max={59}
              inputMode="numeric"
              value={pasien.usiaBulan || ''}
              onChange={(e) =>
                updateField('usiaBulan', Math.max(0, Math.min(59, Number(e.target.value))))
              }
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] font-mono font-semibold text-slate-900 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="berat-badan" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Berat Badan (kg) <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="berat-badan"
              type="number"
              step="0.1"
              min={2}
              max={40}
              inputMode="decimal"
              value={pasien.beratBadanKg || ''}
              onChange={(e) => updateField('beratBadanKg', Math.max(0, Number(e.target.value)))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] font-mono font-semibold text-slate-900 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="pb-tb" className="block text-[11px] font-semibold text-slate-600 mb-1">
              {pasien.usiaBulan < 24 ? 'Panjang Badan (cm)' : 'Tinggi Badan (cm)'}{' '}
              <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="pb-tb"
              type="number"
              step="0.5"
              min={45}
              max={130}
              inputMode="decimal"
              value={pasien.pbTbCm || ''}
              onChange={(e) => updateField('pbTbCm', Math.max(0, Number(e.target.value)))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] font-mono font-semibold text-slate-900 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lingkar-kepala" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Lingkar Kepala (cm)
            </label>
            <input
              id="lingkar-kepala"
              type="number"
              step="0.1"
              min={25}
              max={65}
              inputMode="decimal"
              value={pasien.lingkarKepalaCm || ''}
              onChange={(e) => updateField('lingkarKepalaCm', Math.max(0, Number(e.target.value)))}
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] font-mono font-semibold text-slate-900 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          {showLila && (
            <div className="col-span-2">
              <label htmlFor="lila-cm" className="block text-[11px] font-semibold text-slate-600 mb-1">
                LILA — Lingkar Lengan Atas (cm, muncul otomatis umur &ge; 6 bln)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="lila-cm"
                  type="number"
                  step="0.1"
                  min={6}
                  max={30}
                  inputMode="decimal"
                  value={pasien.lilaCm || ''}
                  onChange={(e) => updateField('lilaCm', Math.max(0, Number(e.target.value)))}
                  className="flex-1 min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] font-mono font-semibold text-slate-900 focus:bg-white focus:border-[#0F766E] focus:outline-none"
                />
                {pasien.lilaCm > 0 && (
                  <span
                    className={`rounded-xl px-2.5 py-2 text-[11px] font-bold whitespace-nowrap border ${
                      pasien.lilaCm < 11.5
                        ? 'bg-red-50 text-[#DC2626] border-red-200'
                        : pasien.lilaCm < 12.5
                          ? 'bg-amber-50 text-[#D97706] border-amber-200'
                          : 'bg-emerald-50 text-[#16A34A] border-emerald-200'
                    }`}
                  >
                    {pasien.lilaCm < 11.5
                      ? 'Merah (< 11,5)'
                      : pasien.lilaCm < 12.5
                        ? 'Kuning (11,5–12,4)'
                        : 'Hijau (>= 12,5)'}
                  </span>
                )}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="suhu-tubuh" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Suhu Tubuh (°C) <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <Thermometer
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="suhu-tubuh"
                type="number"
                step="0.1"
                min={34}
                max={43}
                inputMode="decimal"
                value={pasien.suhuTubuhC || ''}
                onChange={(e) => updateField('suhuTubuhC', Math.max(0, Number(e.target.value)))}
                className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-[14px] font-mono font-semibold text-slate-900 focus:bg-white focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="frekuensi-napas" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Frekuensi Napas (x/mnt) <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="frekuensi-napas"
              type="number"
              min={10}
              max={120}
              inputMode="numeric"
              value={pasien.frekuensiNapas || ''}
              onChange={(e) =>
                updateField('frekuensiNapas', Math.max(0, Number(e.target.value)))
              }
              className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] font-mono font-semibold text-slate-900 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        {/* Indikator Otomatis Napas Cepat & Demam */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div
            className={`rounded-xl border px-3 py-2 text-[11px] leading-snug ${
              isNapasCepat
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <span className="font-bold block">
              {isNapasCepat ? 'Napas Cepat Terdeteksi' : 'Frekuensi Napas Normal'}
            </span>
            <span className="font-mono text-[10.5px]">
              Ambang &ge; {ambangNapas}x/mnt
            </span>
          </div>

          <div
            className={`rounded-xl border px-3 py-2 text-[11px] leading-snug ${
              isDemam
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="font-bold block">
              {isDemam ? 'Demam (> 37,5°C)' : 'Suhu Tidak Demam'}
            </span>
            <span className="text-[10.5px]">
              {isDemam ? 'Bagian Demam aktif otomatis' : 'Pantau riwayat panas'}
            </span>
          </div>
        </div>
      </section>

      {/* Daerah Endemis Malaria */}
      <section className="app-card p-4 space-y-2.5" aria-labelledby="malaria-heading">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <h2 id="malaria-heading" className="text-[14px] font-bold text-slate-900">
            Daerah Endemis Malaria
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Daerah Endemis Malaria">
          {([
            { id: 'non_endemis', label: 'Non Endemis' },
            { id: 'endemis_rendah', label: 'Endemis Rendah' },
            { id: 'endemis_tinggi', label: 'Endemis Tinggi' },
          ] as Array<{ id: EndemisMalaria; label: string }>).map((opt) => {
            const active = pasien.endemisMalaria === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateField('endemisMalaria', opt.id)}
                className={`min-h-11 rounded-xl border px-2 text-[11.5px] font-bold leading-tight cursor-pointer ${
                  active
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky Bottom CTA */}
      <div className="step-sticky-bar">
        <button
          type="button"
          disabled={!isFormValid}
          onClick={onNext}
          className={`w-full min-h-12 rounded-2xl px-4 font-bold text-[14px] flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer ${
            isFormValid
              ? 'btn-primary-teal shadow-teal-900/15'
              : 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">Lanjut ke Identifikasi SAGA</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        {!isFormValid && (
          <p className="text-[11px] text-center text-[#DC2626] font-medium mt-1">
            Lengkapi Nama Anak, Umur (2–59 bln), BB, PB/TB, Suhu, &amp; Frekuensi Napas.
          </p>
        )}
      </div>
    </div>
  );
}
