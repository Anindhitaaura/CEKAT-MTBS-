import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Droplets,
  Ear,
  Flame,
  Wind,
} from 'lucide-react';
import { useState } from 'react';
import type {
  CoughAssessment,
  DiarrheaAssessment,
  EarAssessment,
  FeverAssessment,
  HasilMalaria,
  PatientEMRVitals,
  TurgorType,
} from '../types/mtbs';
import { getFastBreathingThreshold } from '../utils/mtbsEngine';
import { ThumbToggleRow } from './ThumbToggleRow';

interface Step3DiseasesProps {
  pasien: PatientEMRVitals;
  batuk: CoughAssessment;
  diare: DiarrheaAssessment;
  demam: FeverAssessment;
  telinga: EarAssessment;
  onChangeBatuk: (v: CoughAssessment) => void;
  onChangeDiare: (v: DiarrheaAssessment) => void;
  onChangeDemam: (v: FeverAssessment) => void;
  onChangeTelinga: (v: EarAssessment) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step3Diseases({
  pasien,
  batuk,
  diare,
  demam,
  telinga,
  onChangeBatuk,
  onChangeDiare,
  onChangeDemam,
  onChangeTelinga,
  onBack,
  onNext,
}: Step3DiseasesProps) {
  const isSuhuDemam = pasien.suhuTubuhC > 37.5;
  const [openSection, setOpenSection] = useState<'batuk' | 'diare' | 'demam' | 'telinga' | null>(
    isSuhuDemam ? 'demam' : 'batuk'
  );

  const ambangNapas = getFastBreathingThreshold(pasien.usiaBulan);
  const napasCepat = pasien.frekuensiNapas >= ambangNapas;
  const demamEfektif = demam.aktif || isSuhuDemam;
  const isEndemis =
    pasien.endemisMalaria === 'endemis_rendah' ||
    pasien.endemisMalaria === 'endemis_tinggi' ||
    demam.riwayatDaerahEndemis;

  return (
    <div className="space-y-3 pb-4">
      <div className="px-1">
        <h2 className="text-[14px] font-bold text-slate-900">
          Penilaian Gejala Utama (Bagan MTBS 2022)
        </h2>
        <p className="text-[11.5px] text-slate-500 mt-0.5">
          Aktifkan keluhan yang dialami anak. Bagian Demam terbuka otomatis jika suhu &gt; 37,5°C.
        </p>
      </div>

      {/* 1. BATUK ATAU SUKAR BERNAPAS */}
      <section className="app-card overflow-hidden">
        <div className="p-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'batuk' ? null : 'batuk')}
            aria-expanded={openSection === 'batuk'}
            className="flex-1 flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#0F766E] flex items-center justify-center shrink-0">
              <Wind className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block text-[13.5px] font-bold text-slate-900 truncate">
                1. Batuk / Sukar Bernapas
              </span>
              <span className="block text-[11px] text-slate-500">
                {batuk.aktif
                  ? `Aktif · Napas ${pasien.frekuensiNapas}x/mnt (${napasCepat ? 'Cepat' : 'Normal'})`
                  : 'Tidak ada keluhan'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                openSection === 'batuk' ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={batuk.aktif}
            aria-label="Aktifkan penilaian Batuk atau Sukar Bernapas"
            onClick={() => {
              const next = !batuk.aktif;
              onChangeBatuk({ ...batuk, aktif: next });
              if (next) setOpenSection('batuk');
            }}
            className="thumb-switch thumb-switch-teal"
          >
            <span className="thumb-switch-knob" />
          </button>
        </div>

        {openSection === 'batuk' && batuk.aktif && (
          <div className="px-3.5 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="batuk-hari" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Lama batuk (hari)
                </label>
                <input
                  id="batuk-hari"
                  type="number"
                  min={1}
                  max={90}
                  value={batuk.durasiHari || ''}
                  onChange={(e) =>
                    onChangeBatuk({ ...batuk, durasiHari: Math.max(1, Number(e.target.value)) })
                  }
                  className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono font-semibold"
                />
              </div>

              <div>
                <label htmlFor="spo2-persen" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Saturasi O₂ (%)
                </label>
                <input
                  id="spo2-persen"
                  type="number"
                  min={50}
                  max={100}
                  value={batuk.spo2Persen || ''}
                  onChange={(e) =>
                    onChangeBatuk({
                      ...batuk,
                      spo2Persen: Math.max(0, Math.min(100, Number(e.target.value))),
                    })
                  }
                  className={`w-full min-h-11 rounded-xl border px-3 text-[13.5px] font-mono font-semibold ${
                    batuk.spo2Persen > 0 && batuk.spo2Persen <= 92
                      ? 'border-red-300 bg-red-50 text-[#DC2626]'
                      : 'border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                />
              </div>
            </div>

            {batuk.spo2Persen > 0 && batuk.spo2Persen <= 92 && (
              <p className="text-[11.5px] font-bold text-[#DC2626] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                SpO₂ &le; 92% -&gt; Kriteria Pneumonia Berat (MERAH).
              </p>
            )}

            <ThumbToggleRow
              id="batuk-tddk"
              label="Tarikan dinding dada ke dalam (TDDK)"
              checked={batuk.tarikanDindingDada}
              onChange={(v) => onChangeBatuk({ ...batuk, tarikanDindingDada: v })}
            />
            <ThumbToggleRow
              id="batuk-wheezing"
              label="Terdengar suara mengi (Wheezing)"
              checked={batuk.wheezing}
              tone="teal"
              onChange={(v) => onChangeBatuk({ ...batuk, wheezing: v })}
            />
          </div>
        )}
      </section>

      {/* 2. DIARE */}
      <section className="app-card overflow-hidden">
        <div className="p-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'diare' ? null : 'diare')}
            aria-expanded={openSection === 'diare'}
            className="flex-1 flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
              <Droplets className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block text-[13.5px] font-bold text-slate-900 truncate">
                2. Diare
              </span>
              <span className="block text-[11px] text-slate-500">
                {diare.aktif ? `Aktif · ${diare.durasiHari} hari` : 'Tidak ada keluhan'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                openSection === 'diare' ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={diare.aktif}
            aria-label="Aktifkan penilaian Diare"
            onClick={() => {
              const next = !diare.aktif;
              onChangeDiare({ ...diare, aktif: next });
              if (next) setOpenSection('diare');
            }}
            className="thumb-switch thumb-switch-teal"
          >
            <span className="thumb-switch-knob" />
          </button>
        </div>

        {openSection === 'diare' && diare.aktif && (
          <div className="px-3.5 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
            <div>
              <label htmlFor="diare-hari" className="block text-[11px] font-semibold text-slate-600 mb-1">
                Berapa hari diare berlangsung?
              </label>
              <input
                id="diare-hari"
                type="number"
                min={1}
                max={60}
                value={diare.durasiHari || ''}
                onChange={(e) =>
                  onChangeDiare({ ...diare, durasiHari: Math.max(1, Number(e.target.value)) })
                }
                className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono font-semibold"
              />
            </div>

            <ThumbToggleRow
              id="diare-darah"
              label="Ada darah dalam tinja (Disentri)"
              checked={diare.darahDalamTinja}
              onChange={(v) => onChangeDiare({ ...diare, darahDalamTinja: v })}
            />
            <ThumbToggleRow
              id="diare-letargis"
              label="Letargis atau tidak sadar"
              checked={diare.letargis}
              onChange={(v) => onChangeDiare({ ...diare, letargis: v })}
            />
            <ThumbToggleRow
              id="diare-gelisah"
              label="Gelisah, rewel, atau mudah marah"
              checked={diare.gelisahRewel}
              tone="teal"
              onChange={(v) => onChangeDiare({ ...diare, gelisahRewel: v })}
            />
            <ThumbToggleRow
              id="diare-mata-cekung"
              label="Mata cekung"
              checked={diare.mataCekung}
              onChange={(v) => onChangeDiare({ ...diare, mataCekung: v })}
            />
            <ThumbToggleRow
              id="diare-tidak-minum"
              label="Tidak bisa minum atau malas minum"
              checked={diare.tidakBisaMinum}
              onChange={(v) => onChangeDiare({ ...diare, tidakBisaMinum: v })}
            />
            <ThumbToggleRow
              id="diare-haus"
              label="Haus, minum dengan lahap"
              checked={diare.hausMinumLahap}
              tone="teal"
              onChange={(v) => onChangeDiare({ ...diare, hausMinumLahap: v })}
            />

            <div>
              <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Cubitan Kulit Perut (Turgor)
              </span>
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Cubitan Kulit Perut">
                {([
                  { id: 'segera', label: 'Segera' },
                  { id: 'lambat', label: 'Lambat' },
                  { id: 'sangat_lambat', label: '> 2 Detik' },
                ] as Array<{ id: TurgorType; label: string }>).map((opt) => {
                  const active = diare.turgor === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeDiare({ ...diare, turgor: opt.id })}
                      className={`min-h-11 rounded-xl border text-[12px] font-bold cursor-pointer ${
                        active
                          ? opt.id === 'sangat_lambat'
                            ? 'bg-[#DC2626] text-white border-[#DC2626]'
                            : opt.id === 'lambat'
                              ? 'bg-[#D97706] text-white border-[#D97706]'
                              : 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. DEMAM (Malaria, Campak, & Infeksi Dengue) */}
      <section className="app-card overflow-hidden">
        <div className="p-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'demam' ? null : 'demam')}
            aria-expanded={openSection === 'demam'}
            className="flex-1 flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-red-50 text-[#DC2626] flex items-center justify-center shrink-0">
              <Flame className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block text-[13.5px] font-bold text-slate-900 truncate">
                3. Demam (Malaria / Campak / Dengue)
              </span>
              <span className="block text-[11px] text-slate-500">
                {demamEfektif
                  ? `Aktif · Suhu ${pasien.suhuTubuhC}°C · Hari ke-${demam.durasiHari}`
                  : 'Tidak ada demam'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                openSection === 'demam' ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={demamEfektif}
            aria-label="Aktifkan penilaian Demam"
            onClick={() => {
              const next = !demamEfektif;
              onChangeDemam({ ...demam, aktif: next });
              if (next) setOpenSection('demam');
            }}
            className="thumb-switch thumb-switch-teal"
          >
            <span className="thumb-switch-knob" />
          </button>
        </div>

        {openSection === 'demam' && demamEfektif && (
          <div className="px-3.5 pb-4 pt-2 border-t border-slate-100 space-y-3">
            <div>
              <label htmlFor="demam-hari" className="block text-[11px] font-semibold text-slate-600 mb-1">
                Lama demam (hari) — otomatis aktifkan penilaian Dengue bila 2–7 hari
              </label>
              <input
                id="demam-hari"
                type="number"
                min={1}
                max={60}
                value={demam.durasiHari || ''}
                onChange={(e) =>
                  onChangeDemam({ ...demam, durasiHari: Math.max(1, Number(e.target.value)) })
                }
                className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono font-semibold"
              />
            </div>

            <ThumbToggleRow
              id="demam-kaku-kuduk"
              label="Kaku kuduk"
              checked={demam.kakuKuduk}
              onChange={(v) => onChangeDemam({ ...demam, kakuKuduk: v })}
            />

            {pasien.endemisMalaria === 'non_endemis' && (
              <ThumbToggleRow
                id="demam-riwayat-endemis"
                label="Riwayat berkunjung ke daerah endemis malaria (2 minggu terakhir)"
                checked={demam.riwayatDaerahEndemis}
                tone="teal"
                onChange={(v) => onChangeDemam({ ...demam, riwayatDaerahEndemis: v })}
              />
            )}

            {isEndemis && (
              <div>
                <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                  Hasil RDT / Mikroskopis Malaria
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {([
                    { id: 'belum', label: 'Belum Cek' },
                    { id: 'negatif', label: 'Negatif' },
                    { id: 'positif', label: 'Positif' },
                  ] as Array<{ id: HasilMalaria; label: string }>).map((opt) => {
                    const active = demam.hasilMalaria === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeDemam({ ...demam, hasilMalaria: opt.id })}
                        className={`min-h-11 rounded-xl border text-[12px] font-bold cursor-pointer ${
                          active
                            ? opt.id === 'positif'
                              ? 'bg-[#D97706] text-white border-[#D97706]'
                              : 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sub-penilaian Campak */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
              <span className="block text-[12px] font-bold text-slate-800">
                Skrining Campak (Sekarang atau 3 bulan terakhir)
              </span>
              <ThumbToggleRow
                id="campak-ruam"
                label="Ruam kemerahan menyeluruh + batuk / pilek / mata merah"
                checked={demam.ruamCampak}
                tone="teal"
                onChange={(v) => onChangeDemam({ ...demam, ruamCampak: v })}
              />
              {demam.ruamCampak && (
                <div className="space-y-2 pt-1">
                  <ThumbToggleRow
                    id="campak-kornea"
                    label="Kekeruhan pada kornea mata"
                    checked={demam.kekeruhanKornea}
                    onChange={(v) => onChangeDemam({ ...demam, kekeruhanKornea: v })}
                  />
                  <ThumbToggleRow
                    id="campak-luka-berat"
                    label="Luka di mulut yang dalam atau luas"
                    checked={demam.lukaMulutDalamLuas}
                    onChange={(v) => onChangeDemam({ ...demam, lukaMulutDalamLuas: v })}
                  />
                  <ThumbToggleRow
                    id="campak-nanah-mata"
                    label="Nanah keluar dari mata"
                    checked={demam.nanahMata}
                    tone="teal"
                    onChange={(v) => onChangeDemam({ ...demam, nanahMata: v })}
                  />
                  <ThumbToggleRow
                    id="campak-luka-biasa"
                    label="Luka di mulut (ringan)"
                    checked={demam.lukaMulutBiasa}
                    tone="teal"
                    onChange={(v) => onChangeDemam({ ...demam, lukaMulutBiasa: v })}
                  />
                </div>
              )}
            </div>

            {/* Sub-penilaian Infeksi Dengue (Demam 2-7 hari) */}
            {demam.durasiHari >= 2 && demam.durasiHari <= 7 && (
              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 space-y-2">
                <span className="block text-[12px] font-bold text-amber-950">
                  Skrining Infeksi Dengue (Demam {demam.durasiHari} Hari)
                </span>
                <ThumbToggleRow
                  id="dengue-syok"
                  label="Tanda syok CCTVR (ekstremitas dingin, nadi cepat/lemah, CRT > 2 dtk)"
                  checked={demam.tandaSyokCctvr}
                  onChange={(v) => onChangeDemam({ ...demam, tandaSyokCctvr: v })}
                />
                <ThumbToggleRow
                  id="dengue-perdarahan"
                  label="Perdarahan saluran cerna (muntah darah / BAB hitam)"
                  checked={demam.perdarahanSaluranCerna}
                  onChange={(v) => onChangeDemam({ ...demam, perdarahanSaluranCerna: v })}
                />
                <ThumbToggleRow
                  id="dengue-organ"
                  label="Gangguan fungsi organ berat / penurunan kesadaran"
                  checked={demam.gangguanOrganBerat}
                  onChange={(v) => onChangeDemam({ ...demam, gangguanOrganBerat: v })}
                />
                <ThumbToggleRow
                  id="dengue-warning"
                  label="Terdapat Warning Signs (nyeri perut hebat, muntah persisten, perdarahan mukosa, Ht naik + trombosit turun)"
                  checked={demam.warningSigns}
                  tone="teal"
                  onChange={(v) => onChangeDemam({ ...demam, warningSigns: v })}
                />
                <ThumbToggleRow
                  id="dengue-tourniquet"
                  label="Uji Tourniquet (Rumple Leede) POSITIF"
                  checked={demam.ujiTourniquetPositif}
                  tone="teal"
                  onChange={(v) => onChangeDemam({ ...demam, ujiTourniquetPositif: v })}
                />
                <ThumbToggleRow
                  id="dengue-ringan"
                  label="Gejala suspek Dengue lainnya (nyeri kepala/otot, ruam, leukopenia)"
                  checked={demam.gejalaDengueRingan}
                  tone="teal"
                  onChange={(v) => onChangeDemam({ ...demam, gejalaDengueRingan: v })}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. MASALAH TELINGA */}
      <section className="app-card overflow-hidden">
        <div className="p-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'telinga' ? null : 'telinga')}
            aria-expanded={openSection === 'telinga'}
            className="flex-1 flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Ear className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block text-[13.5px] font-bold text-slate-900 truncate">
                4. Masalah Telinga
              </span>
              <span className="block text-[11px] text-slate-500">
                {telinga.aktif ? 'Penilaian telinga aktif' : 'Tidak ada keluhan'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                openSection === 'telinga' ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={telinga.aktif}
            aria-label="Aktifkan penilaian Masalah Telinga"
            onClick={() => {
              const next = !telinga.aktif;
              onChangeTelinga({ ...telinga, aktif: next });
              if (next) setOpenSection('telinga');
            }}
            className="thumb-switch thumb-switch-teal"
          >
            <span className="thumb-switch-knob" />
          </button>
        </div>

        {openSection === 'telinga' && telinga.aktif && (
          <div className="px-3.5 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
            <ThumbToggleRow
              id="telinga-bengkak"
              label="Pembengkakan nyeri di belakang telinga (Mastoiditis)"
              checked={telinga.bengkakBelakangTelinga}
              onChange={(v) => onChangeTelinga({ ...telinga, bengkakBelakangTelinga: v })}
            />
            <ThumbToggleRow
              id="telinga-nyeri"
              label="Nyeri telinga"
              checked={telinga.nyeriTelinga}
              tone="teal"
              onChange={(v) => onChangeTelinga({ ...telinga, nyeriTelinga: v })}
            />
            <ThumbToggleRow
              id="telinga-penuh"
              label="Rasa penuh di telinga (bukan serumen/kotoran)"
              checked={telinga.rasaPenuhBukanSerumen}
              tone="teal"
              onChange={(v) => onChangeTelinga({ ...telinga, rasaPenuhBukanSerumen: v })}
            />
            <ThumbToggleRow
              id="telinga-cairan"
              label="Tampak cairan / nanah keluar dari telinga"
              checked={telinga.keluarCairan}
              tone="teal"
              onChange={(v) => onChangeTelinga({ ...telinga, keluarCairan: v })}
            />
            {telinga.keluarCairan && (
              <div>
                <label htmlFor="telinga-hari" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Lama keluar cairan (hari)
                </label>
                <input
                  id="telinga-hari"
                  type="number"
                  min={1}
                  max={365}
                  value={telinga.durasiCairanHari || ''}
                  onChange={(e) =>
                    onChangeTelinga({
                      ...telinga,
                      durasiCairanHari: Math.max(1, Number(e.target.value)),
                    })
                  }
                  className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13.5px] font-mono font-semibold"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Sticky Bottom CTA */}
      <div className="step-sticky-bar flex gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-12 px-4 rounded-2xl border border-slate-300 bg-white text-slate-700 font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>SAGA</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 min-h-12 px-4 rounded-2xl btn-primary-teal font-bold text-[13.5px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <span className="whitespace-nowrap">Lanjut ke Kurva Gizi &amp; Anemia</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
