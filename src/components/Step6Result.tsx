import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ClipboardCopy,
  CloudUpload,
  Download,
  FlaskConical,
  HardDrive,
  RotateCcw,
  ShieldAlert,
  Syringe,
} from 'lucide-react';
import type {
  AdjustableDoseDrugState,
  EmrEndpointConfig,
  MTBSExamInput,
  MTBSResult,
  SavedExamRecord,
} from '../types/mtbs';
import { buildSoapText } from '../utils/mtbsEngine';
import { buildHl7FhirBundle, sendRecordToEmrApi } from '../utils/storage';
import { AdjustableDosePanel } from './AdjustableDosePanel';
import { SeverityBadge } from './SeverityBadge';

interface Step6ResultProps {
  input: MTBSExamInput;
  result: MTBSResult;
  adjustableDoses: AdjustableDoseDrugState;
  onChangeAdjustableDoses: (next: AdjustableDoseDrugState) => void;
  emrConfig: EmrEndpointConfig;
  isSimulationMode: boolean;
  onExitSimulation: () => void;
  onBack: () => void;
  onResetExam: () => void;
  onSaveRecord: (record: SavedExamRecord) => void;
}

export function Step6Result({
  input,
  result,
  adjustableDoses,
  onChangeAdjustableDoses,
  emrConfig,
  isSimulationMode,
  onExitSimulation,
  onBack,
  onResetExam,
  onSaveRecord,
}: Step6ResultProps) {
  const [faskesTujuan, setFaskesTujuan] = useState(
    result.klasifikasiTertinggi === 'merah'
      ? 'IGD RSUD Rujukan'
      : emrConfig.namaFaskes || 'Puskesmas · Poli MTBS'
  );
  const [savedRecord, setSavedRecord] = useState<SavedExamRecord | null>(null);
  const [soapCopied, setSoapCopied] = useState(false);
  const [syncingEmr, setSyncingEmr] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const soapText = useMemo(
    () => buildSoapText(input, result, adjustableDoses),
    [input, result, adjustableDoses]
  );

  const buildCurrentRecord = (): SavedExamRecord => ({
    id: savedRecord?.id ?? `mtbs-${Date.now()}`,
    tanggalIso: savedRecord?.tanggalIso ?? new Date().toISOString(),
    input,
    hasil: result,
    adjustableDoses,
    emrSyncStatus: 'lokal_offline',
    faskesTujuan: faskesTujuan.trim() || 'Puskesmas · Poli MTBS',
  });

  const handleSaveOffline = () => {
    if (isSimulationMode) return;
    const rec = buildCurrentRecord();
    onSaveRecord(rec);
    setSavedRecord(rec);
    setSyncFeedback('Tersimpan lokal di IndexedDB & LocalStorage (100% Offline).');
  };

  const handleSendEmr = async () => {
    if (isSimulationMode) return;
    setSyncingEmr(true);
    const baseRec = buildCurrentRecord();
    const res = await sendRecordToEmrApi(baseRec, emrConfig);
    const finalRec: SavedExamRecord = res.ok
      ? {
          ...baseRec,
          emrSyncStatus: 'terkirim_emr',
          syncedAtIso: new Date().toISOString(),
          lastSyncError: undefined,
        }
      : {
          ...baseRec,
          emrSyncStatus: 'pending_sync',
          lastSyncError: res.error,
        };
    onSaveRecord(finalRec);
    setSavedRecord(finalRec);
    setSyncingEmr(false);
    setSyncFeedback(
      res.ok
        ? 'Berhasil dikirim ke endpoint EMR (HL7 FHIR SATUSEHAT).'
        : `Masuk antrean Pending Sync (${res.error}).`
    );
  };

  const handleCopySoap = async () => {
    try {
      await navigator.clipboard.writeText(soapText);
      setSoapCopied(true);
      setTimeout(() => setSoapCopied(false), 2500);
    } catch {
      // fallback textarea copy
      const area = document.createElement('textarea');
      area.value = soapText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setSoapCopied(true);
      setTimeout(() => setSoapCopied(false), 2500);
    }
  };

  const handleDownloadFhir = () => {
    const rec = buildCurrentRecord();
    const bundle = buildHl7FhirBundle(rec);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FHIR-MTBS-${input.pasien.noRm || rec.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const bannerStyle =
    result.klasifikasiTertinggi === 'merah'
      ? 'status-banner-merah-solid'
      : result.klasifikasiTertinggi === 'kuning'
        ? 'status-banner-kuning'
        : 'status-banner-hijau';

  return (
    <div className="space-y-3.5 pb-4">
      {/* Header Ringkasan Pasien & Prioritas Tertinggi */}
      <section className={`rounded-2xl p-4 shadow-sm ${bannerStyle}`}>
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="min-w-0">
            <span className="text-[10.5px] font-extrabold uppercase tracking-wider opacity-90 block">
              Ringkasan Klasifikasi MTBS 2022
            </span>
            <h2 className="text-[16px] font-extrabold mt-0.5 truncate">
              {input.pasien.namaAnak || 'Pasien Anak'}
            </h2>
            <p className="text-[11.5px] font-mono opacity-95 mt-0.5">
              {input.pasien.noRm ? `${input.pasien.noRm} · ` : ''}
              {input.pasien.jenisKelamin === 'L' ? 'L' : 'P'} · {input.pasien.usiaBulan} bln ·{' '}
              {input.pasien.beratBadanKg} kg · {input.pasien.suhuTubuhC}°C
            </p>
          </div>
          <SeverityBadge severity={result.klasifikasiTertinggi} size="sm" />
        </div>
      </section>

      {/* Kartu Klasifikasi Terurut Merah -> Kuning -> Hijau */}
      <section className="space-y-2.5" aria-label="Daftar Klasifikasi Penyakit">
        {result.kartuKlasifikasi.map((card) => {
          const boxStyle =
            card.severity === 'merah'
              ? 'bg-red-50/75 border-red-200'
              : card.severity === 'kuning'
                ? 'bg-amber-50/75 border-amber-200'
                : 'bg-emerald-50/75 border-emerald-200';
          return (
            <article key={card.id} className={`rounded-2xl border p-3.5 space-y-2 ${boxStyle}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10.5px] font-bold uppercase tracking-wide text-slate-600">
                    {card.kategori}
                  </span>
                  <h3 className="text-[14px] font-extrabold text-slate-900 mt-0.5">{card.judul}</h3>
                </div>
                <SeverityBadge
                  severity={card.severity}
                  size="sm"
                  customLabel={
                    card.severity === 'merah'
                      ? 'RUJUK'
                      : card.severity === 'kuning'
                        ? 'PUSKESMAS'
                        : 'RUMAH'
                  }
                />
              </div>

              <div className="text-[12px] text-slate-700 space-y-1">
                <p className="font-bold text-slate-800">Dasar Klasifikasi:</p>
                <ul className="list-disc list-inside space-y-0.5">
                  {card.alasan.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-white/90 border border-slate-200/80 p-2.5 text-[12px] text-slate-800 space-y-1">
                <p className="font-bold text-[#0F766E]">Tindakan / Tatalaksana:</p>
                <ul className="list-disc list-inside space-y-0.5">
                  {card.tatalaksana.map((t, idx) => (
                    <li key={idx}>{t}</li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </section>

      {/* Ringkasan Imunisasi & Pencegahan */}
      <section className="app-card p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {result.imunisasiEval.tundaImunisasi ? (
              <ShieldAlert className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
            ) : (
              <Syringe className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            )}
            <h3 className="text-[13.5px] font-bold text-slate-900">
              Imunisasi, Vitamin A &amp; Obat Cacing
            </h3>
          </div>
          {result.imunisasiEval.tundaImunisasi && (
            <span className="rounded-md bg-[#DC2626] px-2 py-0.5 text-[10px] font-extrabold text-white">
              TUNDA IMUNISASI
            </span>
          )}
        </div>

        <div className="text-[12px] text-slate-700 space-y-1">
          {result.imunisasiEval.tundaImunisasi ? (
            <p className="font-semibold text-[#DC2626]">
              Jangan berikan imunisasi hari ini karena terdapat klasifikasi MERAH.
            </p>
          ) : result.imunisasiEval.imunisasiTerlewat.length > 0 ? (
            <p>
              <strong>Imunisasi Kejar Hari Ini:</strong>{' '}
              {result.imunisasiEval.imunisasiTerlewat.map((i) => i.nama).join(', ')}
            </p>
          ) : (
            <p className="text-[#16A34A] font-semibold">
              Imunisasi dasar &amp; lanjutan sudah lengkap s/d usia {input.pasien.usiaBulan} bulan.
            </p>
          )}
          <p>
            <strong>Vitamin A:</strong>{' '}
            {input.imunisasi.berikanVitaminAHariIni
              ? `Diberikan hari ini — ${result.imunisasiEval.vitaminARekomendasi.kapsulLabel}`
              : `Rekomendasi: ${result.imunisasiEval.vitaminARekomendasi.kapsulLabel} (${result.imunisasiEval.vitaminARekomendasi.alasan})`}
          </p>
          {result.imunisasiEval.obatCacingRekomendasi.layakUmur && (
            <p>
              <strong>Obat Cacing:</strong>{' '}
              {input.imunisasi.belumObatCacing6Bulan
                ? `Diberikan hari ini — ${result.imunisasiEval.obatCacingRekomendasi.dosisLabel}`
                : 'Sudah mendapat dalam 6 bulan terakhir.'}
            </p>
          )}
        </div>
      </section>

      {/* Panel Dosis Obat Otomatis & Adjustable */}
      <AdjustableDosePanel
        beratBadanKg={input.pasien.beratBadanKg}
        dosis={result.dosis}
        indikasi={result.indikasiDosis}
        value={adjustableDoses}
        onChange={onChangeAdjustableDoses}
        mode="clinical"
      />

      {/* Ekspor SOAP, HL7 FHIR, Simpan Offline & Kirim EMR */}
      <section className="app-card p-4 space-y-3" aria-labelledby="emr-export-heading">
        <h3 id="emr-export-heading" className="text-[13.5px] font-bold text-slate-900">
          Dokumentasi Klinis &amp; Integrasi EMR (SATUSEHAT Ready)
        </h3>

        {/* Salin SOAP & Unduh HL7 FHIR */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void handleCopySoap()}
            className="min-h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 text-[12.5px] font-bold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {soapCopied ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                <span className="text-[#16A34A]">Ringkasan SOAP Disalin!</span>
              </>
            ) : (
              <>
                <ClipboardCopy className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                <span>Salin Ringkasan SOAP</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadFhir}
            className="min-h-11 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 px-3 text-[12.5px] font-bold text-[#0F766E] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh JSON HL7 FHIR</span>
          </button>
        </div>

        {/* Isolasi Mode Simulasi vs Pasien Asli */}
        {isSimulationMode ? (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-amber-950 font-extrabold text-[12.5px]">
              <FlaskConical className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
              <span>MODE SIMULASI AKTIF</span>
            </div>
            <p className="text-[11.5px] text-amber-900 leading-relaxed">
              Penyimpanan ke arsip Riwayat &amp; EMR dinonaktifkan selama mode simulasi agar data latihan tidak tercampur dengan rekam medis pasien asli.
            </p>
            <button
              type="button"
              onClick={onExitSimulation}
              className="min-h-10 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[12px] font-bold cursor-pointer"
            >
              Keluar Mode Simulasi &amp; Mulai Pasien Asli
            </button>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="faskes-tujuan" className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 mb-1">
                <Building2 className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                Unit Layanan / Faskes Tujuan EMR
              </label>
              <input
                id="faskes-tujuan"
                type="text"
                value={faskesTujuan}
                onChange={(e) => setFaskesTujuan(e.target.value)}
                className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] font-medium text-slate-900 focus:bg-white focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            {syncFeedback && (
              <div
                role="status"
                className={`rounded-xl border p-3 flex items-center gap-2 text-[12px] font-bold ${
                  savedRecord?.emrSyncStatus === 'pending_sync'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-emerald-50 border-emerald-200 text-[#16A34A]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{syncFeedback}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSaveOffline}
                className="min-h-12 rounded-2xl btn-primary-teal font-bold text-[13px] flex items-center justify-center gap-2 shadow-sm cursor-pointer px-3"
              >
                <HardDrive className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Simpan Lokal (Offline)</span>
              </button>

              <button
                type="button"
                disabled={syncingEmr}
                onClick={() => void handleSendEmr()}
                className="min-h-12 rounded-2xl border border-[#0F766E] bg-white hover:bg-teal-50 text-[#0F766E] font-bold text-[13px] flex items-center justify-center gap-2 cursor-pointer px-3 disabled:opacity-60"
              >
                <CloudUpload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{syncingEmr ? 'Mengirim...' : 'Kirim ke API EMR'}</span>
              </button>
            </div>
          </>
        )}

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="min-h-11 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Imunisasi</span>
          </button>
          <button
            type="button"
            onClick={onResetExam}
            className="min-h-11 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-[12.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Pasien Baru</span>
          </button>
        </div>
      </section>
    </div>
  );
}
