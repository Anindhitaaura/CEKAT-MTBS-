import { AlertOctagon, ArrowLeft, ArrowRight, HeartPulse, ShieldCheck } from 'lucide-react';
import type { SagaAssessment } from '../types/mtbs';
import { evaluateSaga } from '../utils/mtbsEngine';
import { ThumbToggleRow } from './ThumbToggleRow';

interface Step2SagaProps {
  saga: SagaAssessment;
  onChange: (updated: SagaAssessment) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step2Saga({ saga, onChange, onBack, onNext }: Step2SagaProps) {
  const sagaEval = evaluateSaga(saga);

  const toggle = (key: keyof SagaAssessment, value: boolean) => {
    onChange({ ...saga, [key]: value });
  };

  const resetAll = () => {
    onChange({
      tidakBisaMinum: false,
      muntahSemua: false,
      riwayatKejang: false,
      kejangSaatIni: false,
      tidakBerinteraksi: false,
      gelisahTakTerkendali: false,
      pandanganKosong: false,
      menangisMelengking: false,
      tarikanDindingDada: false,
      stridor: false,
      napasCupingHidung: false,
      posisiNyamanMenolakBerbaring: false,
      tampakPucat: false,
      sianosis: false,
      kutisMarmorata: false,
    });
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* Real-time Emergency Status Banner */}
      <div
        role="status"
        aria-live="polite"
        data-testid="saga-status-banner"
        className={`rounded-2xl p-4 shadow-sm ${
          sagaEval.sagaStatus === 'gagal_jantung_paru'
            ? 'status-banner-merah-solid'
            : sagaEval.sagaStatus === 'penyakit_sangat_berat'
              ? 'status-banner-merah'
              : 'status-banner-hijau'
        }`}
      >
        <div className="flex items-start gap-3">
          {sagaEval.sagaStatus === 'stabil' ? (
            <ShieldCheck className="w-6 h-6 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
          ) : sagaEval.sagaStatus === 'gagal_jantung_paru' ? (
            <HeartPulse className="w-6 h-6 text-white shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertOctagon className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                {sagaEval.sagaStatus === 'gagal_jantung_paru'
                  ? 'GAGAL JANTUNG PARU (MERAH)'
                  : sagaEval.sagaStatus === 'penyakit_sangat_berat'
                    ? 'PENYAKIT SANGAT BERAT (MERAH)'
                    : 'STABIL (HIJAU)'}
              </span>
              {sagaEval.sagaStatus !== 'stabil' && (
                <button
                  type="button"
                  onClick={resetAll}
                  className={`text-[11px] font-bold underline cursor-pointer ${
                    sagaEval.sagaStatus === 'gagal_jantung_paru'
                      ? 'text-red-100'
                      : 'text-[#DC2626]'
                  }`}
                >
                  Reset Semua
                </button>
              )}
            </div>
            <p className="text-[12.5px] mt-1 leading-relaxed font-medium">
              {sagaEval.sagaStatus === 'gagal_jantung_paru'
                ? 'Ketiga komponen SAGA (Penampilan + Usaha Napas + Sirkulasi) terganggu! Lakukan BHD (Bantuan Hidup Dasar) & RUJUK SEGERA ke Rumah Sakit.'
                : sagaEval.sagaStatus === 'penyakit_sangat_berat'
                  ? 'Tindakan Pra-Rujukan Segera: beri Diazepam bila kejang, bebaskan jalan napas bila stridor, O₂ 3–5 L/mnt nasal prongs, cegah gula darah turun, jaga hangat & RUJUK SEGERA.'
                  : 'Tidak ditemukan tanda bahaya umum maupun kegawatan SAGA. Lanjutkan penilaian penyakit MTBS.'}
            </p>
          </div>
        </div>
      </div>

      {/* Visual Segitiga Asesmen Gawat Anak (SAGA) */}
      <section className="app-card p-4" aria-labelledby="saga-triangle-title">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 id="saga-triangle-title" className="text-[14px] font-bold text-slate-900">
              Segitiga Asesmen Gawat Anak (SAGA)
            </h2>
            <p className="text-[11px] text-slate-500">
              Komponen aktif:{' '}
              <span className="font-mono font-bold text-slate-800">
                {sagaEval.sagaComponentsCount}/3
              </span>{' '}
              sisi segitiga
            </p>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">
            MTBS 2022 Hal. 6
          </span>
        </div>

        <div className="flex justify-center py-2">
          <svg
            viewBox="0 0 320 190"
            className="w-full max-w-[290px] h-auto"
            role="img"
            aria-label="Diagram Segitiga Asesmen Gawat Anak: Penampilan, Usaha Napas, Sirkulasi"
          >
            {/* Sisi Kiri: Penampilan */}
            <line
              x1="160"
              y1="26"
              x2="48"
              y2="152"
              stroke={sagaEval.hasPenampilan ? '#DC2626' : '#0F766E'}
              strokeWidth={sagaEval.hasPenampilan ? 6 : 4}
              strokeLinecap="round"
            />
            {/* Sisi Kanan: Usaha Napas */}
            <line
              x1="160"
              y1="26"
              x2="272"
              y2="152"
              stroke={sagaEval.hasUsahaNapas ? '#DC2626' : '#0F766E'}
              strokeWidth={sagaEval.hasUsahaNapas ? 6 : 4}
              strokeLinecap="round"
            />
            {/* Sisi Bawah: Sirkulasi */}
            <line
              x1="48"
              y1="152"
              x2="272"
              y2="152"
              stroke={sagaEval.hasSirkulasi ? '#DC2626' : '#0F766E'}
              strokeWidth={sagaEval.hasSirkulasi ? 6 : 4}
              strokeLinecap="round"
            />
            {/* Area Tengah */}
            <polygon
              points="160,34 56,148 264,148"
              fill={
                sagaEval.sagaStatus === 'gagal_jantung_paru'
                  ? '#FEE2E2'
                  : sagaEval.sagaComponentsCount > 0
                    ? '#FEF3C7'
                    : '#F0FDFA'
              }
              opacity="0.7"
            />
            <text
              x="160"
              y="108"
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-bold"
            >
              SAGA
            </text>
            <text
              x="160"
              y="124"
              textAnchor="middle"
              className="fill-slate-600 text-[9.5px] font-semibold"
            >
              {sagaEval.sagaStatus === 'gagal_jantung_paru'
                ? '3/3 Gagal Jantung Paru'
                : `${sagaEval.sagaComponentsCount}/3 Sisi Terganggu`}
            </text>

            {/* Label Sisi Kiri */}
            <rect
              x="4"
              y="72"
              width="86"
              height="24"
              rx="8"
              fill={sagaEval.hasPenampilan ? '#DC2626' : '#0F766E'}
            />
            <text x="47" y="88" textAnchor="middle" fill="#FFFFFF" className="text-[10.5px] font-bold">
              Penampilan
            </text>

            {/* Label Sisi Kanan */}
            <rect
              x="224"
              y="72"
              width="92"
              height="24"
              rx="8"
              fill={sagaEval.hasUsahaNapas ? '#DC2626' : '#0F766E'}
            />
            <text x="270" y="88" textAnchor="middle" fill="#FFFFFF" className="text-[10.5px] font-bold">
              Usaha Napas
            </text>

            {/* Label Sisi Bawah */}
            <rect
              x="114"
              y="160"
              width="92"
              height="24"
              rx="8"
              fill={sagaEval.hasSirkulasi ? '#DC2626' : '#0F766E'}
            />
            <text x="160" y="176" textAnchor="middle" fill="#FFFFFF" className="text-[10.5px] font-bold">
              Sirkulasi
            </text>
          </svg>
        </div>
      </section>

      {/* 1. Anamnesis */}
      <section className="app-card p-4 space-y-2.5">
        <h3 className="text-[13px] font-bold text-slate-900">
          1. Anamnesis Tanda Bahaya Umum (3 Tanda)
        </h3>
        <ThumbToggleRow
          id="saga-minum"
          label="Tidak bisa minum atau menyusu"
          checked={saga.tidakBisaMinum}
          onChange={(v) => toggle('tidakBisaMinum', v)}
        />
        <ThumbToggleRow
          id="saga-muntah"
          label="Memuntahkan semua makanan & minuman"
          checked={saga.muntahSemua}
          onChange={(v) => toggle('muntahSemua', v)}
        />
        <ThumbToggleRow
          id="saga-riwayat-kejang"
          label="Pernah kejang selama sakit ini"
          checked={saga.riwayatKejang}
          onChange={(v) => toggle('riwayatKejang', v)}
        />
      </section>

      {/* 2. Penampilan (5 tanda) */}
      <section className="app-card p-4 space-y-2.5">
        <h3 className="text-[13px] font-bold text-slate-900">
          2. Komponen Penampilan (5 Tanda)
        </h3>
        <ThumbToggleRow
          id="saga-kejang-kini"
          label="Kejang saat ini"
          checked={saga.kejangSaatIni}
          onChange={(v) => toggle('kejangSaatIni', v)}
        />
        <ThumbToggleRow
          id="saga-tidak-interaksi"
          label="Tidak berinteraksi / tidak sadar (letargis)"
          checked={saga.tidakBerinteraksi}
          onChange={(v) => toggle('tidakBerinteraksi', v)}
        />
        <ThumbToggleRow
          id="saga-gelisah"
          label="Gelisah / rewel tidak dapat ditenangkan"
          checked={saga.gelisahTakTerkendali}
          onChange={(v) => toggle('gelisahTakTerkendali', v)}
        />
        <ThumbToggleRow
          id="saga-pandangan-kosong"
          label="Pandangan kosong / mata tidak membuka"
          checked={saga.pandanganKosong}
          onChange={(v) => toggle('pandanganKosong', v)}
        />
        <ThumbToggleRow
          id="saga-melengking"
          label="Tidak bersuara / menangis melengking"
          checked={saga.menangisMelengking}
          onChange={(v) => toggle('menangisMelengking', v)}
        />
      </section>

      {/* 3. Usaha Napas (4 tanda) */}
      <section className="app-card p-4 space-y-2.5">
        <h3 className="text-[13px] font-bold text-slate-900">
          3. Komponen Usaha Napas (4 Tanda)
        </h3>
        <ThumbToggleRow
          id="saga-tddk"
          label="Tarikan dinding dada ke dalam (TDDK)"
          checked={saga.tarikanDindingDada}
          onChange={(v) => toggle('tarikanDindingDada', v)}
        />
        <ThumbToggleRow
          id="saga-stridor"
          label="Stridor saat anak tenang"
          checked={saga.stridor}
          onChange={(v) => toggle('stridor', v)}
        />
        <ThumbToggleRow
          id="saga-cuping"
          label="Napas cuping hidung"
          checked={saga.napasCupingHidung}
          onChange={(v) => toggle('napasCupingHidung', v)}
        />
        <ThumbToggleRow
          id="saga-posisi"
          label="Mencari posisi nyaman & menolak berbaring"
          checked={saga.posisiNyamanMenolakBerbaring}
          onChange={(v) => toggle('posisiNyamanMenolakBerbaring', v)}
        />
      </section>

      {/* 4. Sirkulasi (3 tanda) */}
      <section className="app-card p-4 space-y-2.5">
        <h3 className="text-[13px] font-bold text-slate-900">
          4. Komponen Sirkulasi (3 Tanda)
        </h3>
        <ThumbToggleRow
          id="saga-pucat"
          label="Tampak pucat nyata"
          checked={saga.tampakPucat}
          onChange={(v) => toggle('tampakPucat', v)}
        />
        <ThumbToggleRow
          id="saga-sianosis"
          label="Tampak biru (sianosis sentral/perifer)"
          checked={saga.sianosis}
          onChange={(v) => toggle('sianosis', v)}
        />
        <ThumbToggleRow
          id="saga-marmorata"
          label="Gambaran kutis marmorata (kulit seperti marmer)"
          checked={saga.kutisMarmorata}
          onChange={(v) => toggle('kutisMarmorata', v)}
        />
      </section>

      {/* Navigation */}
      <div className="step-sticky-bar flex gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-12 px-4 rounded-2xl border border-slate-300 bg-white text-slate-700 font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Data</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 min-h-12 px-4 rounded-2xl btn-primary-teal font-bold text-[13.5px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <span className="whitespace-nowrap">Lanjut ke Penilaian Penyakit</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
