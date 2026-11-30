import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCopy,
  CloudUpload,
  Download,
  FileJson,
  FileSpreadsheet,
  FolderHeart,
  RefreshCw,
  Search,
  Server,
  Trash2,
  X,
} from 'lucide-react';
import type {
  EmrEndpointConfig,
  EmrSyncStatus,
  SavedExamRecord,
  SeverityLevel,
} from '../types/mtbs';
import { buildSoapText, createDefaultAdjustableDoses } from '../utils/mtbsEngine';
import {
  buildCsvExport,
  buildHl7FhirBundle,
  formatTanggalIndo,
  sendRecordToEmrApi,
} from '../utils/storage';
import { GrowthChartSvg } from './GrowthChartSvg';
import { SeverityBadge } from './SeverityBadge';

interface HistoryViewProps {
  records: SavedExamRecord[];
  emrConfig: EmrEndpointConfig;
  onUpdateEmrConfig: (config: EmrEndpointConfig) => void;
  onUpdateRecordSync: (
    id: string,
    status: EmrSyncStatus,
    extra?: { lastSyncError?: string; syncedAtIso?: string }
  ) => void;
  onDeleteRecord: (id: string) => void;
  onGoToExam: () => void;
}

export function HistoryView({
  records,
  emrConfig,
  onUpdateEmrConfig,
  onUpdateRecordSync,
  onDeleteRecord,
  onGoToExam,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<'semua' | SeverityLevel>('semua');
  const [filterSync, setFilterSync] = useState<'semua' | 'pending' | 'synced'>('semua');
  const [selectedRecord, setSelectedRecord] = useState<SavedExamRecord | null>(null);
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [batchSyncing, setBatchSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [soapCopied, setSoapCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (filterSeverity !== 'semua' && rec.hasil.klasifikasiTertinggi !== filterSeverity) {
        return false;
      }
      if (filterSync === 'pending' && rec.emrSyncStatus === 'terkirim_emr') return false;
      if (filterSync === 'synced' && rec.emrSyncStatus !== 'terkirim_emr') return false;
      if (!q) return true;
      return (
        rec.input.pasien.namaAnak.toLowerCase().includes(q) ||
        rec.input.pasien.noRm.toLowerCase().includes(q) ||
        rec.input.pasien.nik.includes(q)
      );
    });
  }, [records, searchQuery, filterSeverity, filterSync]);

  const syncedCount = records.filter((r) => r.emrSyncStatus === 'terkirim_emr').length;
  const pendingRecords = records.filter((r) => r.emrSyncStatus !== 'terkirim_emr');

  const handleDownloadJson = (rec: SavedExamRecord) => {
    const bundle = buildHl7FhirBundle(rec);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FHIR-MTBS-${rec.input.pasien.noRm || rec.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkExportCsv = () => {
    const csv = buildCsvExport(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap-MTBS-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkExportJson = () => {
    const bundles = filtered.map((r) => buildHl7FhirBundle(r));
    const blob = new Blob([JSON.stringify(bundles, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Batch-FHIR-MTBS-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSyncOne = async (rec: SavedExamRecord) => {
    const res = await sendRecordToEmrApi(rec, emrConfig);
    if (res.ok) {
      const now = new Date().toISOString();
      onUpdateRecordSync(rec.id, 'terkirim_emr', { syncedAtIso: now, lastSyncError: undefined });
      if (selectedRecord?.id === rec.id) {
        setSelectedRecord({ ...rec, emrSyncStatus: 'terkirim_emr', syncedAtIso: now });
      }
      setSyncMessage(`Data ${rec.input.pasien.namaAnak} berhasil dikirim ke EMR.`);
    } else {
      onUpdateRecordSync(rec.id, 'pending_sync', { lastSyncError: res.error });
      if (selectedRecord?.id === rec.id) {
        setSelectedRecord({ ...rec, emrSyncStatus: 'pending_sync', lastSyncError: res.error });
      }
      setSyncMessage(`Gagal kirim (${res.error}). Data tetap aman di antrean Pending Sync.`);
    }
  };

  const handleBatchSync = async () => {
    if (pendingRecords.length === 0) return;
    setBatchSyncing(true);
    let success = 0;
    for (const rec of pendingRecords) {
      const res = await sendRecordToEmrApi(rec, emrConfig);
      if (res.ok) {
        success += 1;
        onUpdateRecordSync(rec.id, 'terkirim_emr', {
          syncedAtIso: new Date().toISOString(),
          lastSyncError: undefined,
        });
      } else {
        onUpdateRecordSync(rec.id, 'pending_sync', { lastSyncError: res.error });
      }
    }
    setBatchSyncing(false);
    setSyncMessage(
      success > 0
        ? `${success} dari ${pendingRecords.length} antrean berhasil disinkronkan ke EMR.`
        : 'Koneksi offline atau endpoint tidak merespons. Antrean Pending Sync tetap tersimpan lokal.'
    );
  };

  const handleCopySoap = async (rec: SavedExamRecord) => {
    const text = buildSoapText(
      rec.input,
      rec.hasil,
      rec.adjustableDoses ?? createDefaultAdjustableDoses()
    );
    try {
      await navigator.clipboard.writeText(text);
      setSoapCopied(true);
      setTimeout(() => setSoapCopied(false), 2000);
    } catch {
      // noop
    }
  };

  const statusLabel = (s: EmrSyncStatus) =>
    s === 'terkirim_emr'
      ? 'Terkirim EMR'
      : s === 'pending_sync'
        ? 'Pending Sync'
        : 'Tersimpan Lokal';

  return (
    <div className="space-y-4 pb-4 max-w-6xl mx-auto">
      {/* Koneksi EMR Puskesmas / RS & SATUSEHAT */}
      <section className="app-card p-4 space-y-3" aria-labelledby="emr-bridge-heading">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <h2 id="emr-bridge-heading" className="text-[14px] font-bold text-slate-900">
              Bridging EMR Puskesmas / RS &amp; Antrean Offline Sync
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 text-[11px] font-mono font-bold text-[#0F766E]">
              {syncedCount}/{records.length} Tersinkron
            </span>
            {pendingRecords.length > 0 && (
              <button
                type="button"
                disabled={batchSyncing}
                onClick={() => void handleBatchSync()}
                className="inline-flex items-center gap-1.5 rounded-xl btn-primary-teal px-3 py-1.5 text-[11.5px] font-bold cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${batchSyncing ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Kirim Antrean ({pendingRecords.length})</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div>
            <label htmlFor="emr-faskes" className="block text-[10.5px] font-semibold text-slate-500 mb-1">
              Nama Faskes / Poli
            </label>
            <input
              id="emr-faskes"
              type="text"
              value={emrConfig.namaFaskes}
              onChange={(e) => onUpdateEmrConfig({ ...emrConfig, namaFaskes: e.target.value })}
              className="w-full min-h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] text-slate-800"
            />
          </div>
          <div>
            <label htmlFor="emr-endpoint" className="block text-[10.5px] font-semibold text-slate-500 mb-1">
              URL Endpoint API / Webhook FHIR
            </label>
            <input
              id="emr-endpoint"
              type="url"
              value={emrConfig.endpointUrl}
              onChange={(e) => onUpdateEmrConfig({ ...emrConfig, endpointUrl: e.target.value })}
              className="w-full min-h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-mono text-slate-700"
            />
          </div>
          <div>
            <label htmlFor="emr-apikey" className="block text-[10.5px] font-semibold text-slate-500 mb-1">
              Bearer Token / API Key (Opsional)
            </label>
            <input
              id="emr-apikey"
              type="password"
              value={emrConfig.apiKey}
              onChange={(e) => onUpdateEmrConfig({ ...emrConfig, apiKey: e.target.value })}
              placeholder="Disimpan lokal di perangkat"
              className="w-full min-h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-mono text-slate-700"
            />
          </div>
        </div>

        {syncMessage && (
          <p role="status" className="rounded-xl bg-slate-100 border border-slate-200 px-3 py-2 text-[11.5px] font-semibold text-slate-800">
            {syncMessage}
          </p>
        )}
      </section>

      {/* Filter, Search, dan Ekspor Massal CSV / JSON */}
      <div className="app-card p-3.5 space-y-2.5">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari Nama Anak, No. RM, atau NIK..."
              aria-label="Cari riwayat pasien"
              className="w-full min-h-10 rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={handleBulkExportCsv}
              className="min-h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 text-[11.5px] font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              <span>Ekspor CSV</span>
            </button>
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={handleBulkExportJson}
              className="min-h-10 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 px-3 text-[11.5px] font-bold text-[#0F766E] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <FileJson className="w-4 h-4" aria-hidden="true" />
              <span>Ekspor JSON FHIR</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="grid grid-cols-4 gap-1.5">
            {([
              { id: 'semua', label: 'Semua' },
              { id: 'merah', label: 'Merah' },
              { id: 'kuning', label: 'Kuning' },
              { id: 'hijau', label: 'Hijau' },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filterSeverity === f.id}
                onClick={() => setFilterSeverity(f.id)}
                className={`min-h-9 px-3 rounded-xl border text-[11.5px] font-bold cursor-pointer ${
                  filterSeverity === f.id
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: 'semua', label: 'Semua Status' },
              { id: 'pending', label: 'Belum Sync' },
              { id: 'synced', label: 'Terkirim' },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filterSync === f.id}
                onClick={() => setFilterSync(f.id)}
                className={`min-h-9 px-2.5 rounded-xl border text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  filterSync === f.id
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State vs Responsive Table (Desktop) & Card List (Mobile/Tablet) */}
      {filtered.length === 0 ? (
        <section className="app-card p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <FolderHeart className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-[14.5px] font-bold text-slate-900">
              {records.length === 0 ? 'Belum Ada Riwayat Pemeriksaan' : 'Tidak Ada Hasil Pencarian'}
            </h3>
            <p className="text-[12px] text-slate-500 mt-1 max-w-md mx-auto">
              {records.length === 0
                ? 'Hasil pemeriksaan MTBS tersimpan otomatis secara offline di IndexedDB & LocalStorage perangkat Anda.'
                : 'Coba ubah kata kunci pencarian atau filter warna klasifikasi.'}
            </p>
          </div>
          {records.length === 0 && (
            <button
              type="button"
              onClick={onGoToExam}
              className="min-h-11 px-5 rounded-xl btn-primary-teal text-[13px] font-bold cursor-pointer"
            >
              Mulai Pemeriksaan Baru
            </button>
          )}
        </section>
      ) : (
        <>
          {/* DESKTOP TABLE VIEW (lg+) */}
          <div className="hidden lg:block app-card overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">Pasien &amp; No. RM</th>
                  <th className="py-3 px-3">Antropometri / Vital</th>
                  <th className="py-3 px-3">Z-Score BB/TB</th>
                  <th className="py-3 px-3">Klasifikasi Utama</th>
                  <th className="py-3 px-3">Status EMR</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12.5px]">
                {filtered.map((rec) => {
                  const isSynced = rec.emrSyncStatus === 'terkirim_emr';
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-extrabold text-slate-900">
                          {rec.input.pasien.namaAnak || 'Anonim'}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {rec.input.pasien.noRm || 'Tanpa RM'} · {formatTanggalIndo(rec.tanggalIso)}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11.5px] text-slate-700">
                        {rec.input.pasien.usiaBulan} bln · {rec.input.pasien.beratBadanKg} kg ·{' '}
                        {rec.input.pasien.suhuTubuhC}°C · {rec.input.pasien.frekuensiNapas}x
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                        {rec.hasil.zScores.zBbPbTb > 0
                          ? `+${rec.hasil.zScores.zBbPbTb}`
                          : rec.hasil.zScores.zBbPbTb}{' '}
                        SD
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <SeverityBadge
                            severity={rec.hasil.klasifikasiTertinggi}
                            size="sm"
                            customLabel={rec.hasil.klasifikasiTertinggi.toUpperCase()}
                          />
                          <span className="text-[11.5px] font-semibold text-slate-700 truncate max-w-[190px]">
                            {rec.hasil.kartuKlasifikasi[0]?.judul}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold whitespace-nowrap ${
                            isSynced
                              ? 'bg-emerald-50 text-[#16A34A]'
                              : rec.emrSyncStatus === 'pending_sync'
                                ? 'bg-amber-50 text-[#D97706]'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {statusLabel(rec.emrSyncStatus)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRecord(rec);
                              setShowJsonPreview(false);
                            }}
                            className="min-h-8 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 px-2.5 text-[11.5px] font-bold text-[#0F766E] cursor-pointer"
                          >
                            Detail
                          </button>
                          {!isSynced && (
                            <button
                              type="button"
                              onClick={() => void handleSyncOne(rec)}
                              className="min-h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 text-[11.5px] font-bold text-slate-700 cursor-pointer"
                            >
                              Kirim
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label={`Hapus riwayat ${rec.input.pasien.namaAnak}`}
                            onClick={() => onDeleteRecord(rec.id)}
                            className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#DC2626] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* MOBILE / TABLET CARD VIEW (< lg) */}
          <div className="lg:hidden space-y-2.5">
            {filtered.map((rec) => {
              const topCards = rec.hasil.kartuKlasifikasi.slice(0, 2);
              const isSynced = rec.emrSyncStatus === 'terkirim_emr';
              return (
                <article key={rec.id} className="app-card p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[14px] font-extrabold text-slate-900 truncate">
                        {rec.input.pasien.namaAnak || 'Anonim'}
                      </h3>
                      <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                        {rec.input.pasien.noRm ? `${rec.input.pasien.noRm} · ` : ''}
                        {rec.input.pasien.usiaBulan} bln · {rec.input.pasien.beratBadanKg} kg ·{' '}
                        {formatTanggalIndo(rec.tanggalIso)}
                      </p>
                    </div>
                    <SeverityBadge
                      severity={rec.hasil.klasifikasiTertinggi}
                      size="sm"
                      customLabel={rec.hasil.klasifikasiTertinggi.toUpperCase()}
                    />
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {topCards.map((c) => (
                      <span
                        key={c.id}
                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700"
                      >
                        {c.judul}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                        isSynced
                          ? 'text-[#16A34A]'
                          : rec.emrSyncStatus === 'pending_sync'
                            ? 'text-[#D97706]'
                            : 'text-slate-600'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {statusLabel(rec.emrSyncStatus)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRecord(rec);
                          setShowJsonPreview(false);
                        }}
                        className="min-h-9 rounded-xl border border-teal-200 bg-teal-50 px-3 text-[11.5px] font-bold text-[#0F766E] cursor-pointer"
                      >
                        Detail &amp; EMR
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus riwayat ${rec.input.pasien.namaAnak}`}
                        onClick={() => onDeleteRecord(rec.id)}
                        className="w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-[#DC2626] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Responsive Modal / Bottom Sheet Detail & Curve & SATUSEHAT FHIR */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-sheet-title"
        >
          <div className="bottom-sheet-panel w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 id="history-sheet-title" className="text-[16px] font-extrabold text-slate-900 truncate">
                  {selectedRecord.input.pasien.namaAnak}
                </h3>
                <p className="text-[11.5px] font-mono text-slate-500">
                  {selectedRecord.input.pasien.noRm || 'Tanpa No. RM'} · {selectedRecord.faskesTujuan} ·{' '}
                  {formatTanggalIndo(selectedRecord.tanggalIso)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup detail riwayat"
                onClick={() => setSelectedRecord(null)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {selectedRecord.hasil.kartuKlasifikasi.map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500">{c.kategori}</span>
                    <SeverityBadge
                      severity={c.severity}
                      size="sm"
                      customLabel={c.severity.toUpperCase()}
                    />
                  </div>
                  <p className="text-[13px] font-extrabold text-slate-900 mt-0.5">{c.judul}</p>
                </div>
              ))}
            </div>

            <GrowthChartSvg
              gender={selectedRecord.input.pasien.jenisKelamin}
              usiaBulan={selectedRecord.input.pasien.usiaBulan}
              beratBadanKg={selectedRecord.input.pasien.beratBadanKg}
              pbTbCm={selectedRecord.input.pasien.pbTbCm}
              lingkarKepalaCm={selectedRecord.input.pasien.lingkarKepalaCm}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => void handleCopySoap(selectedRecord)}
                className="min-h-10 rounded-xl border border-slate-200 bg-white text-slate-800 text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ClipboardCopy className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                <span>{soapCopied ? 'SOAP Disalin!' : 'Salin SOAP'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowJsonPreview((prev) => !prev)}
                className="min-h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileJson className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                <span>{showJsonPreview ? 'Tutup FHIR' : 'Preview FHIR'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadJson(selectedRecord)}
                className="min-h-10 rounded-xl border border-teal-200 bg-teal-50 text-[#0F766E] text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Unduh JSON</span>
              </button>
            </div>

            {showJsonPreview && (
              <pre className="rounded-xl bg-slate-900 text-teal-100 p-3 text-[10.5px] font-mono overflow-x-auto max-h-56">
                {JSON.stringify(buildHl7FhirBundle(selectedRecord), null, 2)}
              </pre>
            )}

            <button
              type="button"
              onClick={() => void handleSyncOne(selectedRecord)}
              className="w-full min-h-12 rounded-2xl btn-primary-teal font-bold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <CloudUpload className="w-4 h-4" aria-hidden="true" />
              <span>
                {selectedRecord.emrSyncStatus === 'terkirim_emr'
                  ? 'Kirim Ulang ke EMR Puskesmas / RS'
                  : 'Kirim ke API EMR Sekarang'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
