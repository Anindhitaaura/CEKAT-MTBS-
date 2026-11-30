import { calculateAnthropometryZScores } from '../data/whoStandards';
import type {
  AdjustableDoseDrugState,
  ClassificationCard,
  DoseCalculation,
  ImmunizationEvaluation,
  ImmunizationId,
  ImmunizationItem,
  MTBSExamInput,
  MTBSResult,
  SagaAssessment,
  SagaStatus,
  SeverityLevel,
  SimulationCase,
} from '../types/mtbs';

const SEVERITY_RANK: Record<SeverityLevel, number> = {
  merah: 3,
  kuning: 2,
  hijau: 1,
};

export function roundToHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

export function roundToQuarter(value: number): number {
  return Math.round(value * 4) / 4;
}

export const IMMUNIZATION_SCHEDULE: ImmunizationItem[] = [
  { id: 'hb0', nama: 'HB 0', jadwalLabel: '0–24 jam', dueMonth: 0 },
  { id: 'bcg', nama: 'BCG', jadwalLabel: '1 Bln', dueMonth: 1 },
  { id: 'opv0', nama: 'OPV 0 (Polio Tetes 0)', jadwalLabel: '1 Bln', dueMonth: 1 },
  { id: 'dpt1', nama: 'DPT-HB-Hib 1', jadwalLabel: '2 Bln', dueMonth: 2 },
  { id: 'opv1', nama: 'OPV 1', jadwalLabel: '2 Bln', dueMonth: 2 },
  { id: 'pcv1', nama: 'PCV 1', jadwalLabel: '2 Bln', dueMonth: 2 },
  { id: 'dpt2', nama: 'DPT-HB-Hib 2', jadwalLabel: '3 Bln', dueMonth: 3 },
  { id: 'opv2', nama: 'OPV 2', jadwalLabel: '3 Bln', dueMonth: 3 },
  { id: 'pcv2', nama: 'PCV 2', jadwalLabel: '3 Bln', dueMonth: 3 },
  { id: 'dpt3', nama: 'DPT-HB-Hib 3', jadwalLabel: '4 Bln', dueMonth: 4 },
  { id: 'opv3', nama: 'OPV 3', jadwalLabel: '4 Bln', dueMonth: 4 },
  { id: 'ipv', nama: 'IPV (Polio Suntik)', jadwalLabel: '4 Bln', dueMonth: 4 },
  { id: 'mr1', nama: 'Campak Rubella (MR 1)', jadwalLabel: '9 Bln', dueMonth: 9 },
  { id: 'je', nama: 'Japanese Encephalitis (JE)', jadwalLabel: '10 Bln', dueMonth: 10, catatan: 'Daerah endemis terpilih' },
  { id: 'pcv3', nama: 'PCV 3 (Lanjutan)', jadwalLabel: '12 Bln', dueMonth: 12 },
  { id: 'dpt_lanjutan', nama: 'DPT-HB-Hib (Lanjutan)', jadwalLabel: '18 Bln', dueMonth: 18 },
  { id: 'mr2', nama: 'Campak Rubella (MR Lanjutan)', jadwalLabel: '18 Bln', dueMonth: 18 },
];

export function getFastBreathingThreshold(usiaBulan: number): number {
  return usiaBulan < 12 ? 50 : 40;
}

export function createDefaultAdjustableDoses(): AdjustableDoseDrugState {
  return {
    parasetamolMgPerKg: 12.5,
    parasetamolSediaan: 'sirup_120',
    amoksisilinPneumoniaMgPerKg: 40,
    amoksisilinSediaan: 'sirup_125',
    amoksisilinDurasi: '3 hari',
    amoksisilinGiziBurukMgPerKg: 15,
    kotrimoksazolTmpMgPerKg: 4,
    catatanTambahan: '',
  };
}

export function evaluateSaga(saga: SagaAssessment): {
  sagaStatus: SagaStatus;
  adaAnamnesisBahaya: boolean;
  hasPenampilan: boolean;
  hasUsahaNapas: boolean;
  hasSirkulasi: boolean;
  sagaComponentsCount: number;
  alasanList: string[];
} {
  const anamnesisSigns: string[] = [];
  if (saga.tidakBisaMinum) anamnesisSigns.push('Tidak bisa minum atau menyusu');
  if (saga.muntahSemua) anamnesisSigns.push('Memuntahkan semua makanan dan minuman');
  if (saga.riwayatKejang) anamnesisSigns.push('Pernah kejang selama sakit ini');

  const penampilanSigns: string[] = [];
  if (saga.kejangSaatIni) penampilanSigns.push('Kejang saat ini (Penampilan)');
  if (saga.tidakBerinteraksi) penampilanSigns.push('Tidak berinteraksi / tidak sadar (Penampilan)');
  if (saga.gelisahTakTerkendali) penampilanSigns.push('Gelisah/rewel tak dapat ditenangkan (Penampilan)');
  if (saga.pandanganKosong) penampilanSigns.push('Pandangan kosong / mata tidak membuka (Penampilan)');
  if (saga.menangisMelengking) penampilanSigns.push('Tidak bersuara / menangis melengking (Penampilan)');

  const usahaNapasSigns: string[] = [];
  if (saga.tarikanDindingDada) usahaNapasSigns.push('Tarikan dinding dada ke dalam (Usaha Napas)');
  if (saga.stridor) usahaNapasSigns.push('Stridor saat tenang (Usaha Napas)');
  if (saga.napasCupingHidung) usahaNapasSigns.push('Napas cuping hidung (Usaha Napas)');
  if (saga.posisiNyamanMenolakBerbaring) usahaNapasSigns.push('Mencari posisi nyaman & menolak berbaring (Usaha Napas)');

  const sirkulasiSigns: string[] = [];
  if (saga.tampakPucat) sirkulasiSigns.push('Tampak pucat (Sirkulasi)');
  if (saga.sianosis) sirkulasiSigns.push('Tampak biru / sianosis (Sirkulasi)');
  if (saga.kutisMarmorata) sirkulasiSigns.push('Gambaran kutis marmorata (Sirkulasi)');

  const hasPenampilan = penampilanSigns.length > 0;
  const hasUsahaNapas = usahaNapasSigns.length > 0;
  const hasSirkulasi = sirkulasiSigns.length > 0;
  const adaAnamnesisBahaya = anamnesisSigns.length > 0;
  const sagaComponentsCount =
    (hasPenampilan ? 1 : 0) + (hasUsahaNapas ? 1 : 0) + (hasSirkulasi ? 1 : 0);

  let sagaStatus: SagaStatus = 'stabil';
  if (hasPenampilan && hasUsahaNapas && hasSirkulasi) {
    sagaStatus = 'gagal_jantung_paru';
  } else if (adaAnamnesisBahaya || sagaComponentsCount >= 1) {
    sagaStatus = 'penyakit_sangat_berat';
  }

  return {
    sagaStatus,
    adaAnamnesisBahaya,
    hasPenampilan,
    hasUsahaNapas,
    hasSirkulasi,
    sagaComponentsCount,
    alasanList: [...anamnesisSigns, ...penampilanSigns, ...usahaNapasSigns, ...sirkulasiSigns],
  };
}

export function evaluateImmunizations(params: {
  usiaBulan: number;
  beratBadanKg: number;
  sudahDiberikan: ImmunizationId[];
  hasRedClassification: boolean;
  hasCampak: boolean;
  hasGiziBuruk: boolean;
}): ImmunizationEvaluation {
  const { usiaBulan, beratBadanKg, sudahDiberikan, hasRedClassification, hasCampak, hasGiziBuruk } =
    params;

  const imunisasiTerlewat = IMMUNIZATION_SCHEDULE.filter(
    (item) => item.dueMonth <= usiaBulan && !sudahDiberikan.includes(item.id)
  );

  let vitAIu = 200000;
  let vitALabel = '1 kapsul merah (200.000 IU)';
  if (usiaBulan < 6) {
    vitAIu = 50000;
    vitALabel = '1/2 kapsul biru (50.000 IU)';
  } else if (usiaBulan < 12) {
    vitAIu = 100000;
    vitALabel = '1 kapsul biru (100.000 IU)';
  }

  const indikasiPengobatan = hasCampak || hasGiziBuruk;
  const vitAAlasan = hasCampak
    ? 'Pengobatan Campak: berikan 2 dosis (Hari ke-1 di klinik & Hari ke-2 di rumah).'
    : hasGiziBuruk
      ? 'Gizi Buruk: berikan dosis tunggal (kecuali sudah mendapat dalam 1 bulan terakhir atau ada edema +3).'
      : usiaBulan >= 6
        ? 'Suplementasi rutin Vitamin A sesuai bulan pemberian (Februari / Agustus).'
        : 'Usia < 6 bulan rutin tidak diberikan kecuali indikasi khusus (Campak/Xeropthalmia).';

  const layakCacing = usiaBulan >= 12;
  const cacingDosis =
    usiaBulan < 12
      ? 'Belum dianjurkan (< 12 bulan)'
      : usiaBulan < 24
        ? 'Albendazol 200 mg (1/2 tablet 400 mg) dosis tunggal'
        : 'Albendazol 400 mg (1 tablet) dosis tunggal';

  const pirantelMg = Math.round(Math.max(2, beratBadanKg) * 10);

  return {
    imunisasiTerlewat,
    tundaImunisasi: hasRedClassification,
    statusImunisasiLengkap: imunisasiTerlewat.length === 0,
    vitaminARekomendasi: {
      dosisIu: vitAIu,
      kapsulLabel: vitALabel,
      alasan: vitAAlasan,
      indikasiPengobatan,
    },
    obatCacingRekomendasi: {
      layakUmur: layakCacing,
      namaObat: 'Albendazol / Pirantel Pamoat',
      dosisLabel: cacingDosis,
      catatan: layakCacing
        ? `Alternatif Pirantel Pamoat 10 mg/kgBB (~${pirantelMg} mg dosis tunggal) bila belum mendapat dalam 6 bulan terakhir.`
        : 'Pemberian obat cacing dimulai pada usia >= 12 bulan.',
    },
  };
}

export function calculateDosesByWeight(
  beratBadanKg: number,
  usiaBulan: number
): DoseCalculation {
  const bb = Math.max(2, Math.min(beratBadanKg || 2, 40));

  // Parasetamol 10-15 mg/kgBB/kali (MTBS hal. 26)
  const pctMinMg = Math.round(bb * 10);
  const pctMaxMg = Math.round(bb * 15);
  const pctDefaultMg = Math.round(bb * 12.5);
  const pct120MinMl = roundToHalf((pctMinMg / 120) * 5);
  const pct120MaxMl = roundToHalf((pctMaxMg / 120) * 5);
  const pctTab = bb >= 14 ? '1/2 tablet (250 mg)' : bb >= 8 ? '1/4 tablet (125 mg)' : 'Gunakan sirup';

  // Amoksisilin Pneumonia/OMA: 40-45 mg/kgBB/kali, 2x sehari (MTBS hal. 20)
  const amoxMinMg = Math.round(bb * 40);
  const amoxMaxMg = Math.round(bb * 45);
  const amox125Ml = roundToHalf((amoxMinMg / 125) * 5);
  const amox250Ml = roundToHalf((amoxMinMg / 250) * 5);
  const amoxTab =
    amoxMinMg >= 500
      ? '1 kaplet (500 mg)'
      : amoxMinMg >= 250
        ? '1/2 kaplet (250 mg)'
        : 'Gunakan sirup kering';

  // Amoksisilin Gizi Buruk tanpa komplikasi: 15 mg/kgBB/kali, 3x sehari selama 5-7 hari (MTBS hal. 20/40)
  const amoxGbMg = Math.round(bb * 15);
  const amoxGb125Ml = roundToHalf((amoxGbMg / 125) * 5);
  const amoxGb250Ml = roundToHalf((amoxGbMg / 250) * 5);

  // Oralit Terapi B: 75 mL/kgBB dalam 3 jam
  const oralitVolMl = Math.round(bb * 75);
  const oralitBungkus = Math.max(1, Math.ceil(oralitVolMl / 200));

  // Zinc: <6 bln = 10 mg, >=6 bln = 20 mg selama 10 hari
  const zincMg = usiaBulan < 6 ? 10 : 20;
  const zincLabel = usiaBulan < 6 ? '1/2 tablet (10 mg) / hari' : '1 tablet (20 mg) / hari';

  // Kotrimoksazol Disentri: 4 mg TMP / 20 mg SMX per kgBB/kali, 2x sehari 5 hari (sirup 40 mg TMP/5mL, tab dewasa 80/400)
  const kotriTmpMg = Math.round(bb * 4);
  const kotriSirupMl = roundToHalf((kotriTmpMg / 40) * 5);
  const kotriTabLabel =
    kotriTmpMg >= 80
      ? '1 tablet dewasa (80/400 mg)'
      : kotriTmpMg >= 40
        ? '1/2 tablet dewasa (40/200 mg)'
        : 'Gunakan sirup 40 mg TMP/5 mL';

  // Zat Besi: ~3 mg besi elemental/kgBB/hari
  const feMg = Math.round(bb * 3);
  const feSirupMl = roundToHalf((feMg / 50) * 5);

  // Vitamin A
  let vitAIu = 200000;
  let vitALabel = '1 kapsul merah (200.000 IU)';
  if (usiaBulan < 6) {
    vitAIu = 50000;
    vitALabel = '1/2 kapsul biru (50.000 IU)';
  } else if (usiaBulan < 12) {
    vitAIu = 100000;
    vitALabel = '1 kapsul biru (100.000 IU)';
  }

  // Diazepam Rektal: 0.5 mg/kgBB (<10 kg: 5 mg / 1 mL; >=10 kg: 10 mg / 2 mL)
  const diazMg = bb < 10 ? 5 : 10;
  const diazMl = roundToQuarter(diazMg / 5);

  return {
    parasetamol: {
      minMg: pctMinMg,
      maxMg: pctMaxMg,
      defaultMg: pctDefaultMg,
      sirup120MinMl: pct120MinMl,
      sirup120MaxMl: pct120MaxMl,
      tablet500Label: pctTab,
      frekuensi: 'Tiap 6 jam bila demam >= 38°C atau nyeri telinga',
      catatan: 'Rentang aman 10–15 mg/kgBB/kali. Kontraindikasi Ibuprofen/Aspirin pada suspek Dengue.',
    },
    amoksisilinPneumonia: {
      minMg: amoxMinMg,
      maxMg: amoxMaxMg,
      dosisPerKaliMg: amoxMinMg,
      sirup125Ml: amox125Ml,
      sirup250Ml: amox250Ml,
      tablet500Label: amoxTab,
      frekuensi: '2 kali sehari (tiap 12 jam) · 3 hari (Pneumonia) / 5 hari (OMA)',
      catatan: 'Rentang aman Pneumonia & Infeksi Telinga Akut: 40–45 mg/kgBB/kali.',
    },
    amoksisilinGiziBuruk: {
      dosisPerKaliMg: amoxGbMg,
      sirup125Ml: amoxGb125Ml,
      sirup250Ml: amoxGb250Ml,
      frekuensi: '3 kali sehari (tiap 8 jam)',
      durasi: '5–7 hari',
      catatan: 'Protokol Gizi Buruk tanpa komplikasi: 15 mg/kgBB/kali tiap 8 jam.',
    },
    oralitTerapiB: {
      volumeMl: oralitVolMl,
      jumlahBungkus: oralitBungkus,
      periode: 'Dihabiskan dalam 3 jam pertama di Puskesmas',
      catatan: '75 mL/kgBB. Evaluasi ulang setelah 3 jam; lanjutkan Terapi A jika membaik.',
    },
    zinc: {
      dosisMg: zincMg,
      tabletLabel: zincLabel,
      durasi: '10 hari berturut-turut',
      catatan: 'Tetap diberikan selama 10 hari penuh walaupun diare sudah berhenti.',
    },
    kotrimoksazolDisentri: {
      tmpPerKaliMg: kotriTmpMg,
      sirup40Ml: kotriSirupMl,
      tablet80Label: kotriTabLabel,
      frekuensi: '2 kali sehari (tiap 12 jam)',
      durasi: '5 hari (atau Sefiksim/Siprofloksasin bila resisten)',
      catatan: 'Dosis acuan 4 mg TMP / 20 mg SMX per kgBB/kali.',
    },
    zatBesi: {
      dosisHarianMg: feMg,
      sirup50Ml: feSirupMl,
      durasi: '4 minggu (kontrol ulang tiap 14 hari)',
      catatan: 'Tunda zat besi pada fase stabilisasi Gizi Buruk atau Malaria akut berat.',
    },
    vitaminA: {
      dosisIu: vitAIu,
      kapsulLabel: vitALabel,
      catatan: '100.000 IU (6–11 bln kapsul biru) / 200.000 IU (12–59 bln kapsul merah).',
    },
    diazepamRektal: {
      dosisMg: diazMg,
      volumeMl: diazMl,
      catatan: '0,5 mg/kgBB per rektal bila kejang sedang berlangsung (<10 kg: 5 mg; >=10 kg: 10 mg).',
    },
  };
}

export function evaluateMTBS(input: MTBSExamInput): MTBSResult {
  const { pasien, saga, batuk, diare, demam, telinga, giziAnemia, imunisasi } = input;
  const usia = Math.max(2, Math.min(pasien.usiaBulan || 2, 59));
  const bb = Math.max(1, pasien.beratBadanKg || 1);
  const pb = Math.max(40, pasien.pbTbCm || 50);

  const ambangNapasCepat = getFastBreathingThreshold(usia);
  const napasCepat = pasien.frekuensiNapas >= ambangNapasCepat;
  const demamTinggiParasetamol = pasien.suhuTubuhC >= 38.0;

  const sagaEval = evaluateSaga(saga);
  const adaTandaBahaya = sagaEval.sagaStatus !== 'stabil';

  const zScores = calculateAnthropometryZScores({
    gender: pasien.jenisKelamin,
    usiaBulan: usia,
    beratBadanKg: bb,
    pbTbCm: pb,
    lingkarKepalaCm: pasien.lingkarKepalaCm > 0 ? pasien.lingkarKepalaCm : null,
  });

  const kartuKlasifikasi: ClassificationCard[] = [];

  // 1. SAGA / Tanda Bahaya Umum
  if (sagaEval.sagaStatus === 'gagal_jantung_paru') {
    kartuKlasifikasi.push({
      id: 'saga-gagal-jantung-paru',
      kategori: 'Identifikasi SAGA & Tanda Bahaya',
      judul: 'GAGAL JANTUNG PARU',
      severity: 'merah',
      alasan: [
        'Terdapat tanda kegawatan pada KETIGA komponen SAGA (Penampilan + Usaha Napas + Sirkulasi):',
        ...sagaEval.alasanList,
      ],
      tatalaksana: [
        'Lakukan Bantuan Hidup Dasar (BHD) segera: amankan jalan napas, ventilasi adekuat, dan akses sirkulasi.',
        'Berikan Oksigen 3–5 L/menit melalui nasal prongs atau sungkup.',
        'Beri Diazepam rektal bila kejang saat ini dan cegah gula darah turun.',
        'RUJUK SEGERA ke Rumah Sakit dengan pendampingan tenaga kesehatan.',
      ],
    });
  } else if (sagaEval.sagaStatus === 'penyakit_sangat_berat') {
    kartuKlasifikasi.push({
      id: 'saga-penyakit-sangat-berat',
      kategori: 'Identifikasi SAGA & Tanda Bahaya',
      judul: 'PENYAKIT SANGAT BERAT',
      severity: 'merah',
      alasan: sagaEval.alasanList,
      tatalaksana: [
        'Tindakan Pra-Rujukan Segera: bebaskan jalan napas (bila stridor) & berikan Oksigen 3–5 L/menit nasal prongs.',
        'Bila kejang saat ini, berikan Diazepam rektal sesuai berat badan.',
        'Cegah gula darah turun (ASI / larutan gula bila memungkinkan) & jaga anak tetap hangat.',
        'Berikan dosis pertama antibiotik pra-rujukan (Ampisilin + Gentamisin IM) dan RUJUK SEGERA ke RS.',
      ],
    });
  } else {
    kartuKlasifikasi.push({
      id: 'saga-stabil',
      kategori: 'Identifikasi SAGA & Tanda Bahaya',
      judul: 'STABIL (TIDAK ADA TANDA BAHAYA UMUM / SAGA)',
      severity: 'hijau',
      alasan: ['Tidak ditemukan tanda anamnesis bahaya maupun gangguan komponen SAGA.'],
      tatalaksana: ['Lanjutkan penilaian penyakit utama, status gizi, dan imunisasi sesuai bagan MTBS.'],
    });
  }

  // 2. Batuk / Sukar Bernapas
  let needsAmoxPneumonia = false;
  if (batuk.aktif) {
    const tddk = batuk.tarikanDindingDada || saga.tarikanDindingDada;
    const spo2Rendah = batuk.spo2Persen > 0 && batuk.spo2Persen <= 92;

    if (tddk || spo2Rendah || adaTandaBahaya) {
      const alasan: string[] = [];
      if (tddk) alasan.push('Terdapat tarikan dinding dada ke dalam (TDDK)');
      if (spo2Rendah) alasan.push(`Saturasi oksigen (SpO₂) ${batuk.spo2Persen}% (<= 92%)`);
      if (adaTandaBahaya) alasan.push('Disertai tanda bahaya umum / kegawatan SAGA');

      kartuKlasifikasi.push({
        id: 'batuk-pneumonia-berat',
        kategori: 'Batuk atau Sukar Bernapas',
        judul: 'PNEUMONIA BERAT',
        severity: 'merah',
        alasan,
        tatalaksana: [
          'Berikan Oksigen 3–5 L/menit melalui nasal prongs segera.',
          'Berikan dosis pertama antibiotik yang sesuai (Ampisilin + Gentamisin IM atau Amoksisilin dosis pertama).',
          ...(batuk.wheezing ? ['Berikan bronkodilator kerja cepat (Nebulisasi Salbutamol) untuk mengi/wheezing.'] : []),
          'RUJUK SEGERA ke Rumah Sakit.',
        ],
      });
    } else if (napasCepat) {
      needsAmoxPneumonia = true;
      kartuKlasifikasi.push({
        id: 'batuk-pneumonia',
        kategori: 'Batuk atau Sukar Bernapas',
        judul: 'PNEUMONIA',
        severity: 'kuning',
        alasan: [
          `Napas cepat: ${pasien.frekuensiNapas}x/menit (ambang usia ${usia} bln >= ${ambangNapasCepat}x/menit).`,
          ...(batuk.durasiHari >= 14 ? [`Batuk kronis (${batuk.durasiHari} hari): wajib evaluasi/skoring TB.`] : []),
        ],
        tatalaksana: [
          'Berikan Amoksisilin oral 40–45 mg/kgBB/kali, 2 kali sehari selama 3 hari (5 hari di daerah HIV tinggi).',
          'Beri pelega tenggorokan dan pereda batuk yang aman.',
          ...(batuk.wheezing ? ['Obati wheezing dengan bronkodilator kerja cepat.'] : []),
          ...(batuk.durasiHari >= 14 ? ['Lakukan pemeriksaan/rujukan untuk penegakan diagnosis TB.'] : []),
          'Nasihati ibu kapan kembali segera dan lakukan KUNJUNGAN ULANG setelah 2 hari.',
        ],
      });
    } else {
      kartuKlasifikasi.push({
        id: 'batuk-bukan-pneumonia',
        kategori: 'Batuk atau Sukar Bernapas',
        judul: 'BATUK BUKAN PNEUMONIA',
        severity: 'hijau',
        alasan: [
          `Frekuensi napas ${pasien.frekuensiNapas}x/menit (< ${ambangNapasCepat}x/menit) tanpa TDDK maupun SpO₂ <= 92%.`,
        ],
        tatalaksana: [
          'Beri pelega tenggorokan dan pereda batuk yang aman.',
          ...(batuk.wheezing ? ['Obati wheezing bila ada.'] : []),
          ...(batuk.durasiHari >= 14 ? ['Batuk >= 14 hari: evaluasi lebih lanjut untuk TB atau asma.'] : []),
          'Kunjungan ulang setelah 5 hari jika tidak ada perbaikan; nasihati kapan kembali segera.',
        ],
      });
    }
  }

  // 3. Diare
  let needsOralitTerapiB = false;
  let needsZinc = false;
  let needsKotrimoksazolDisentri = false;
  if (diare.aktif) {
    needsZinc = true;
    const letargisEfektif = diare.letargis || saga.tidakBerinteraksi;
    const tidakBisaMinumEfektif = diare.tidakBisaMinum || saga.tidakBisaMinum;
    const gelisahEfektif = diare.gelisahRewel || saga.gelisahTakTerkendali;

    const tandaBerat: string[] = [];
    if (letargisEfektif) tandaBerat.push('Letargis atau tidak sadar');
    if (diare.mataCekung) tandaBerat.push('Mata cekung');
    if (tidakBisaMinumEfektif) tandaBerat.push('Tidak bisa minum atau malas minum');
    if (diare.turgor === 'sangat_lambat') tandaBerat.push('Cubitan kulit perut kembali sangat lambat (> 2 detik)');

    const tandaSedang: string[] = [];
    if (gelisahEfektif) tandaSedang.push('Gelisah, rewel, atau mudah marah');
    if (diare.mataCekung) tandaSedang.push('Mata cekung');
    if (diare.hausMinumLahap) tandaSedang.push('Haus, minum dengan lahap');
    if (diare.turgor === 'lambat' || diare.turgor === 'sangat_lambat') {
      tandaSedang.push(
        diare.turgor === 'sangat_lambat'
          ? 'Cubitan kulit perut kembali sangat lambat'
          : 'Cubitan kulit perut kembali lambat'
      );
    }

    const dehidrasiBerat = tandaBerat.length >= 2;
    const dehidrasiRinganSedang = !dehidrasiBerat && tandaSedang.length >= 2;

    if (dehidrasiBerat) {
      kartuKlasifikasi.push({
        id: 'diare-dehidrasi-berat',
        kategori: 'Diare (Status Dehidrasi)',
        judul: 'DIARE DEHIDRASI BERAT',
        severity: 'merah',
        alasan: tandaBerat,
        tatalaksana: [
          'Laksanakan RENCANA TERAPI C: berikan cairan Ringer Laktat intravena secepatnya.',
          'Jika belum bisa pasang infus, pasang NGT/rujuk sambil tetap diberi ASI/Oralit.',
          'Berikan Tablet Zinc selama 10 hari bila anak sudah dapat minum.',
          'RUJUK SEGERA bila fasilitas rehidrasi intravena tidak tersedia.',
        ],
      });
    } else if (dehidrasiRinganSedang) {
      needsOralitTerapiB = true;
      kartuKlasifikasi.push({
        id: 'diare-dehidrasi-ringan-sedang',
        kategori: 'Diare (Status Dehidrasi)',
        judul: 'DIARE DEHIDRASI RINGAN / SEDANG',
        severity: 'kuning',
        alasan: tandaSedang,
        tatalaksana: [
          'Laksanakan RENCANA TERAPI B di Puskesmas: berikan Oralit 75 mL/kgBB dalam 3 jam pertama.',
          'Berikan Tablet Zinc selama 10 hari berturut-turut dan lanjutkan pemberian ASI/makanan.',
          'Nilai ulang setelah 3 jam; bila membaik lanjutkan Terapi A di rumah.',
          'Nasihati ibu kapan kembali segera & kontrol ulang 3 hari jika belum membaik.',
        ],
      });
    } else {
      kartuKlasifikasi.push({
        id: 'diare-tanpa-dehidrasi',
        kategori: 'Diare (Status Dehidrasi)',
        judul: 'DIARE TANPA DEHIDRASI',
        severity: 'hijau',
        alasan: ['Tidak terdapat cukup tanda (>= 2) untuk dehidrasi ringan/sedang maupun berat.'],
        tatalaksana: [
          'Laksanakan RENCANA TERAPI A: beri cairan tambahan (ASI lebih sering, Oralit/cairan rumah tangga).',
          'Berikan Tablet Zinc selama 10 hari penuh.',
          'Lanjutkan pemberian makan bergizi & nasihati kapan kembali segera.',
        ],
      });
    }

    if (diare.durasiHari >= 14) {
      if (dehidrasiBerat || dehidrasiRinganSedang) {
        kartuKlasifikasi.push({
          id: 'diare-persisten-berat',
          kategori: 'Diare Persisten (>= 14 Hari)',
          judul: 'DIARE PERSISTEN BERAT',
          severity: 'merah',
          alasan: [`Diare berlangsung ${diare.durasiHari} hari disertai dehidrasi.`],
          tatalaksana: [
            'Atasi dehidrasi terlebih dahulu sebelum merujuk.',
            'RUJUK SEGERA ke Rumah Sakit.',
          ],
        });
      } else {
        kartuKlasifikasi.push({
          id: 'diare-persisten',
          kategori: 'Diare Persisten (>= 14 Hari)',
          judul: 'DIARE PERSISTEN',
          severity: 'kuning',
          alasan: [`Diare berlangsung ${diare.durasiHari} hari tanpa tanda dehidrasi.`],
          tatalaksana: [
            'Nasihati ibu cara pemberian makan anak dengan Diare Persisten.',
            'Berikan suplemen Multivitamin & Mineral (termasuk Zinc) selama 10–14 hari.',
            'Kontrol ulang setelah 3 hari.',
          ],
        });
      }
    }

    if (diare.darahDalamTinja) {
      needsKotrimoksazolDisentri = true;
      kartuKlasifikasi.push({
        id: 'diare-disentri',
        kategori: 'Disentri',
        judul: 'DISENTRI',
        severity: 'kuning',
        alasan: ['Terdapat darah dalam tinja (BAB berdarah).'],
        tatalaksana: [
          'Berikan antibiotik oral untuk Shigella (Kotrimoksazol 4 mg TMP/kgBB/kali 2x sehari selama 5 hari, atau Sefiksim/Siprofloksasin sesuai sensitivitas).',
          'Berikan Tablet Zinc 10 hari dan cairan adekuat.',
          'Kontrol ulang setelah 3 hari.',
        ],
      });
    }
  }

  // 4. Demam (Malaria, Campak, & Infeksi Dengue)
  const isDemamAktif = demam.aktif || pasien.suhuTubuhC > 37.5;
  let hasCampak = false;
  if (isDemamAktif) {
    const usiaBayiKecil = usia <= 3;
    const isEndemisTinggiAtauRendah =
      pasien.endemisMalaria === 'endemis_tinggi' ||
      pasien.endemisMalaria === 'endemis_rendah' ||
      demam.riwayatDaerahEndemis;

    if (
      demam.kakuKuduk ||
      adaTandaBahaya ||
      (usiaBayiKecil && pasien.endemisMalaria === 'non_endemis')
    ) {
      const alasan: string[] = [];
      if (demam.kakuKuduk) alasan.push('Terdapat kaku kuduk');
      if (adaTandaBahaya) alasan.push('Disertai tanda bahaya umum / kegawatan SAGA');
      if (usiaBayiKecil && pasien.endemisMalaria === 'non_endemis') {
        alasan.push('Bayi berumur <= 3 bulan dengan demam (risiko infeksi bakteri berat)');
      }
      kartuKlasifikasi.push({
        id: 'demam-penyakit-berat',
        kategori: 'Demam (Malaria / Infeksi Berat)',
        judul: 'PENYAKIT BERAT DENGAN DEMAM',
        severity: 'merah',
        alasan,
        tatalaksana: [
          'Berikan dosis pertama antibiotik yang sesuai (Ampisilin + Gentamisin IM) dan Artesunat IM/IV bila endemis malaria.',
          'Cegah gula darah turun & berikan Parasetamol bila demam >= 38°C.',
          'RUJUK SEGERA ke Rumah Sakit.',
        ],
      });
    } else if (isEndemisTinggiAtauRendah && demam.hasilMalaria === 'positif') {
      kartuKlasifikasi.push({
        id: 'demam-malaria',
        kategori: 'Demam (Malaria)',
        judul: 'MALARIA',
        severity: 'kuning',
        alasan: ['Pemeriksaan RDT / Mikroskopis Malaria POSITIF.'],
        tatalaksana: [
          'Berikan Obat Anti Malaria (OAM) oral Lini Pertama: DHP selama 3 hari + Primakuin sesuai umur/BB.',
          'Berikan dosis pertama Parasetamol di klinik jika demam >= 38°C.',
          'Kontrol ulang setelah 3 hari jika demam tetap ada.',
        ],
      });
    } else {
      kartuKlasifikasi.push({
        id: 'demam-bukan-malaria',
        kategori: 'Demam (Malaria)',
        judul: isEndemisTinggiAtauRendah ? 'DEMAM MUNGKIN BUKAN MALARIA' : 'DEMAM BUKAN MALARIA',
        severity: 'hijau',
        alasan: [
          isEndemisTinggiAtauRendah
            ? `RDT/Mikroskopis Malaria ${demam.hasilMalaria === 'negatif' ? 'Negatif' : 'belum positif'} tanpa kaku kuduk.`
            : 'Daerah Non-Endemis Malaria tanpa riwayat bepergian dan tanpa kaku kuduk.',
        ],
        tatalaksana: [
          'Berikan Parasetamol bila demam >= 38°C (hindari NSAID bila suspek Dengue).',
          'Cari & obati penyebab demam lainnya.',
          'Kontrol ulang setelah 3 hari jika demam menetap.',
        ],
      });
    }

    if (demam.ruamCampak) {
      hasCampak = true;
      if (demam.kekeruhanKornea || demam.lukaMulutDalamLuas || adaTandaBahaya) {
        kartuKlasifikasi.push({
          id: 'campak-komplikasi-berat',
          kategori: 'Demam (Campak)',
          judul: 'CAMPAK DENGAN KOMPLIKASI BERAT',
          severity: 'merah',
          alasan: [
            'Ruam kemerahan menyeluruh disertai batuk/pilek/mata merah',
            ...(demam.kekeruhanKornea ? ['Kekeruhan pada kornea'] : []),
            ...(demam.lukaMulutDalamLuas ? ['Luka di mulut dalam atau luas'] : []),
          ],
          tatalaksana: [
            'Berikan Vitamin A dosis pertama sesuai umur.',
            'Berikan dosis pertama antibiotik & salep mata Tetrasiklin/Kloramfenikol bila kornea keruh.',
            'RUJUK SEGERA ke Rumah Sakit.',
          ],
        });
      } else if (demam.nanahMata || demam.lukaMulutBiasa) {
        kartuKlasifikasi.push({
          id: 'campak-komplikasi-mata-mulut',
          kategori: 'Demam (Campak)',
          judul: 'CAMPAK DENGAN KOMPLIKASI MATA / MULUT',
          severity: 'kuning',
          alasan: [
            ...(demam.nanahMata ? ['Nanah keluar dari mata'] : []),
            ...(demam.lukaMulutBiasa ? ['Luka di mulut (ringan)'] : []),
          ],
          tatalaksana: [
            'Berikan Vitamin A 2 dosis (hari ke-1 dan hari ke-2).',
            ...(demam.nanahMata ? ['Berikan salep mata Tetrasiklin/Kloramfenikol 3x/hari.'] : []),
            ...(demam.lukaMulutBiasa ? ['Oleskan Gentian Violet 0,25% pada luka mulut.'] : []),
            'Kontrol ulang setelah 3 hari.',
          ],
        });
      } else {
        kartuKlasifikasi.push({
          id: 'campak-tanpa-komplikasi',
          kategori: 'Demam (Campak)',
          judul: 'CAMPAK',
          severity: 'hijau',
          alasan: ['Ruam campak tanpa komplikasi mata, mulut, maupun tanda bahaya.'],
          tatalaksana: [
            'Berikan Vitamin A (hari ke-1 dan hari ke-2 sesuai usia).',
            'Berikan cairan adekuat dan Parasetamol bila demam >= 38°C.',
          ],
        });
      }
    }

    if (demam.durasiHari >= 2 && demam.durasiHari <= 7) {
      if (demam.tandaSyokCctvr || demam.perdarahanSaluranCerna || demam.gangguanOrganBerat) {
        kartuKlasifikasi.push({
          id: 'dengue-berat',
          kategori: 'Demam (Infeksi Dengue)',
          judul: 'DENGUE BERAT',
          severity: 'merah',
          alasan: [
            `Demam hari ke-${demam.durasiHari}`,
            ...(demam.tandaSyokCctvr ? ['Tanda syok CCTVR (ekstremitas dingin, nadi cepat/lemah, CRT > 2 dtk)'] : []),
            ...(demam.perdarahanSaluranCerna ? ['Perdarahan saluran cerna (muntah darah / melena)'] : []),
            ...(demam.gangguanOrganBerat ? ['Gangguan fungsi organ berat / penurunan kesadaran'] : []),
          ],
          tatalaksana: [
            'Berikan cairan kristaloid isotonik intravena sesuai protokol syok Dengue segera.',
            'Berikan Oksigen 3–5 L/menit dan pantau tanda vital ketat tiap 15–30 menit.',
            'JANGAN BERIKAN Aspirin, Ibuprofen, atau NSAID lainnya.',
            'RUJUK SEGERA ke Rumah Sakit.',
          ],
        });
      } else if (demam.warningSigns || (usia < 12 && (demam.gejalaDengueRingan || demam.ujiTourniquetPositif))) {
        kartuKlasifikasi.push({
          id: 'dengue-warning-signs',
          kategori: 'Demam (Infeksi Dengue)',
          judul: 'DENGUE DENGAN WARNING SIGNS',
          severity: 'kuning',
          alasan: [
            ...(demam.warningSigns
              ? ['Terdapat Warning Signs (nyeri perut hebat, muntah persisten, perdarahan mukosa, akumulasi cairan, hepatomegali, atau Ht naik + trombosit turun).']
              : []),
            ...(demam.ujiTourniquetPositif ? ['Uji Tourniquet (Rumple Leede) POSITIF.'] : []),
            ...(usia < 12 ? ['Bayi usia < 12 bulan dengan suspek Dengue memerlukan observasi rawat inap.'] : []),
          ],
          tatalaksana: [
            'Berikan cairan intravena/oral sesuai protokol Dengue Warning Signs.',
            'Pantau tanda vital, diuresis, dan hematokrit/trombosit berkala.',
            'RUJUK / RAWAT INAP untuk observasi ketat. Hindari NSAID/Ibuprofen.',
          ],
        });
      } else if (demam.gejalaDengueRingan || demam.ujiTourniquetPositif) {
        kartuKlasifikasi.push({
          id: 'dengue-tanpa-warning-signs',
          kategori: 'Demam (Infeksi Dengue)',
          judul: 'DENGUE TANPA WARNING SIGNS',
          severity: 'kuning',
          alasan: [
            `Demam hari ke-${demam.durasiHari} disertai gejala suspek Dengue${demam.ujiTourniquetPositif ? ' & Uji Tourniquet POSITIF' : ''} tanpa Warning Signs.`,
          ],
          tatalaksana: [
            'Anjurkan cairan oral adekuat (Oralit, susu, jus buah, air tajin).',
            'Berikan Parasetamol bila demam >= 38°C. DILARANG memberikan Aspirin/Ibuprofen/NSAID.',
            'Kontrol setiap hari hingga fase kritis terlewati & edukasi ibu mengenali Warning Signs.',
          ],
        });
      } else {
        kartuKlasifikasi.push({
          id: 'dengue-bukan',
          kategori: 'Demam (Infeksi Dengue)',
          judul: 'DEMAM MUNGKIN BUKAN DENGUE',
          severity: 'hijau',
          alasan: [`Demam hari ke-${demam.durasiHari} tanpa tanda syok, Warning Signs, maupun kriteria Dengue.`],
          tatalaksana: [
            'Beri Parasetamol bila demam >= 38°C dan pantau bila muncul Warning Signs.',
            'Kontrol ulang setelah 2 hari jika demam masih berlangsung.',
          ],
        });
      }
    }
  }

  // 5. Masalah Telinga
  let needsAmoxTelinga = false;
  if (telinga.aktif) {
    if (telinga.bengkakBelakangTelinga) {
      kartuKlasifikasi.push({
        id: 'telinga-mastoiditis',
        kategori: 'Masalah Telinga',
        judul: 'MASTOIDITIS',
        severity: 'merah',
        alasan: ['Terdapat pembengkakan yang nyeri di belakang telinga.'],
        tatalaksana: [
          'Berikan dosis pertama antibiotik & Parasetamol untuk nyeri.',
          'RUJUK SEGERA ke Rumah Sakit.',
        ],
      });
    } else if (
      telinga.nyeriTelinga ||
      telinga.rasaPenuhBukanSerumen ||
      (telinga.keluarCairan && telinga.durasiCairanHari < 14)
    ) {
      needsAmoxTelinga = true;
      kartuKlasifikasi.push({
        id: 'telinga-infeksi-akut',
        kategori: 'Masalah Telinga',
        judul: 'INFEKSI TELINGA AKUT',
        severity: 'kuning',
        alasan: [
          ...(telinga.nyeriTelinga ? ['Nyeri telinga'] : []),
          ...(telinga.rasaPenuhBukanSerumen ? ['Rasa penuh di telinga (bukan serumen)'] : []),
          ...(telinga.keluarCairan ? [`Keluar cairan/nanah dari telinga ${telinga.durasiCairanHari} hari (< 14 hari)`] : []),
        ],
        tatalaksana: [
          'Berikan Amoksisilin oral 40–45 mg/kgBB/kali, 2 kali sehari selama 5 hari.',
          'Berikan Parasetamol untuk mengatasi nyeri telinga.',
          ...(telinga.keluarCairan ? ['Keringkan telinga dengan bahan penyerap bersih 3x/hari.'] : []),
          'Kontrol ulang setelah 5 hari.',
        ],
      });
    } else if (telinga.keluarCairan && telinga.durasiCairanHari >= 14) {
      kartuKlasifikasi.push({
        id: 'telinga-infeksi-kronis',
        kategori: 'Masalah Telinga',
        judul: 'INFEKSI TELINGA KRONIS',
        severity: 'kuning',
        alasan: [`Tampak cairan/nanah keluar dari telinga selama ${telinga.durasiCairanHari} hari (>= 14 hari).`],
        tatalaksana: [
          'Keringkan telinga dengan bahan penyerap bersih secara rutin.',
          'Berikan tetes telinga kuinolon (Ofloksasin 0,3%) selama 14 hari.',
          'Kontrol ulang setelah 5 hari.',
        ],
      });
    } else {
      kartuKlasifikasi.push({
        id: 'telinga-normal',
        kategori: 'Masalah Telinga',
        judul: 'TIDAK ADA INFEKSI TELINGA',
        severity: 'hijau',
        alasan: ['Tidak ada nyeri telinga, pembengkakan belakang telinga, maupun keluar cairan.'],
        tatalaksana: ['Tidak memerlukan antibiotik telinga.'],
      });
    }
  }

  // 6. Status Gizi & Pertumbuhan
  const lilaTerukur = usia >= 6 && pasien.lilaCm > 0;
  const isSeverelyWasted =
    giziAnemia.edemaBilateral !== 'tidak' ||
    zScores.zBbPbTb < -3 ||
    (lilaTerukur && pasien.lilaCm < 11.5);
  const isModeratelyWasted =
    !isSeverelyWasted &&
    ((zScores.zBbPbTb >= -3 && zScores.zBbPbTb < -2) ||
      (lilaTerukur && pasien.lilaCm >= 11.5 && pasien.lilaCm < 12.5));

  let needsAmoxGiziBuruk = false;
  let hasGiziBuruk = false;

  if (
    giziAnemia.edemaBilateral === '+3' ||
    (isSeverelyWasted && (giziAnemia.komplikasiMedisGizi || adaTandaBahaya || giziAnemia.nafsuMakanBuruk)) ||
    (usia >= 6 && bb < 4)
  ) {
    hasGiziBuruk = true;
    const alasan: string[] = [];
    if (giziAnemia.edemaBilateral !== 'tidak') alasan.push(`Edema bilateral derajat ${giziAnemia.edemaBilateral}`);
    if (zScores.zBbPbTb < -3) alasan.push(`Z-Score BB/PB-TB ${zScores.zBbPbTb} SD (< -3 SD)`);
    if (lilaTerukur && pasien.lilaCm < 11.5) alasan.push(`LILA ${pasien.lilaCm} cm (< 11,5 cm)`);
    if (usia >= 6 && bb < 4) alasan.push(`Umur >= 6 bulan dengan BB < 4 kg (${bb} kg)`);
    if (giziAnemia.komplikasiMedisGizi || adaTandaBahaya || giziAnemia.nafsuMakanBuruk) {
      alasan.push('Disertai komplikasi medis, tanda bahaya, atau nafsu makan buruk');
    }

    kartuKlasifikasi.push({
      id: 'gizi-buruk-komplikasi',
      kategori: 'Status Gizi (BB/PB-TB & LILA)',
      judul: 'GIZI BURUK DENGAN KOMPLIKASI',
      severity: 'merah',
      alasan,
      tatalaksana: [
        'Berikan dosis pertama antibiotik spektrum luas (Ampisilin + Gentamisin).',
        'Cegah & atasi hipoglikemia serta jaga anak tetap hangat.',
        'RUJUK SEGERA ke RS / Pusat Pemulihan Gizi (TFC) untuk rawat inap Gizi Buruk.',
      ],
    });
  } else if (isSeverelyWasted) {
    hasGiziBuruk = true;
    needsAmoxGiziBuruk = true;
    kartuKlasifikasi.push({
      id: 'gizi-buruk-tanpa-komplikasi',
      kategori: 'Status Gizi (BB/PB-TB & LILA)',
      judul: 'GIZI BURUK TANPA KOMPLIKASI',
      severity: 'kuning',
      alasan: [
        ...(giziAnemia.edemaBilateral !== 'tidak' ? [`Edema bilateral derajat ${giziAnemia.edemaBilateral} tanpa komplikasi`] : []),
        ...(zScores.zBbPbTb < -3 ? [`Z-Score BB/PB-TB ${zScores.zBbPbTb} SD (< -3 SD)`] : []),
        ...(lilaTerukur && pasien.lilaCm < 11.5 ? [`LILA ${pasien.lilaCm} cm (< 11,5 cm)`] : []),
        'Nafsu makan baik dan tidak ada komplikasi medis.',
      ],
      tatalaksana: [
        'Berikan Amoksisilin oral 15 mg/kgBB/kali, 3 kali sehari selama 5–7 hari.',
        'Berikan RUTF / formula F100 rawat jalan sesuai berat badan.',
        'Berikan Vitamin A dosis tunggal bila belum mendapat dalam 1 bulan terakhir.',
        'Kunjungan ulang rutin setiap minggu & konseling PMBA.',
      ],
    });
  } else if (isModeratelyWasted) {
    kartuKlasifikasi.push({
      id: 'gizi-kurang',
      kategori: 'Status Gizi (BB/PB-TB & LILA)',
      judul: 'GIZI KURANG',
      severity: 'kuning',
      alasan: [
        ...(zScores.zBbPbTb < -2 ? [`Z-Score BB/PB-TB ${zScores.zBbPbTb} SD (-3 SD s/d < -2 SD)`] : []),
        ...(lilaTerukur && pasien.lilaCm < 12.5 ? [`LILA ${pasien.lilaCm} cm (11,5 – < 12,5 cm)`] : []),
      ],
      tatalaksana: [
        'Lakukan penilaian pemberian makan & konseling PMBA padat protein hewani.',
        'Berikan PMT Pemulihan dan evaluasi adanya penyakit penyerta (misal TB).',
        'Kontrol ulang setelah 7 hari.',
      ],
    });
  } else if (zScores.zBbPbTb > 3) {
    kartuKlasifikasi.push({
      id: 'gizi-obesitas',
      kategori: 'Status Gizi (BB/PB-TB)',
      judul: 'OBESITAS',
      severity: 'kuning',
      alasan: [`Z-Score BB/PB-TB +${zScores.zBbPbTb} SD (> +3 SD).`],
      tatalaksana: [
        'Evaluasi pola makan; rujuk ke dokter/ahli gizi untuk tatalaksana obesitas anak.',
        'Tingkatkan aktivitas bermain aktif & batasi gula tambahan.',
      ],
    });
  } else if (zScores.zBbPbTb > 2) {
    kartuKlasifikasi.push({
      id: 'gizi-lebih',
      kategori: 'Status Gizi (BB/PB-TB)',
      judul: 'GIZI LEBIH',
      severity: 'kuning',
      alasan: [`Z-Score BB/PB-TB +${zScores.zBbPbTb} SD (> +2 SD s/d +3 SD).`],
      tatalaksana: [
        'Konseling gizi seimbang, batasi makanan manis & tinggi lemak.',
        'Pantau pertumbuhan pada kunjungan berikutnya.',
      ],
    });
  } else if (zScores.zBbPbTb > 1) {
    kartuKlasifikasi.push({
      id: 'gizi-risiko-lebih',
      kategori: 'Status Gizi (BB/PB-TB)',
      judul: 'BERISIKO GIZI LEBIH',
      severity: 'hijau',
      alasan: [`Z-Score BB/PB-TB +${zScores.zBbPbTb} SD (> +1 SD s/d +2 SD).`],
      tatalaksana: ['Pertahankan pola makan seimbang sesuai umur & pantau kurva pertumbuhan bulanan.'],
    });
  } else {
    kartuKlasifikasi.push({
      id: 'gizi-baik',
      kategori: 'Status Gizi (BB/PB-TB)',
      judul: 'GIZI BAIK (NORMAL)',
      severity: 'hijau',
      alasan: [
        `Z-Score BB/PB-TB ${zScores.zBbPbTb} SD (-2 SD s/d +1 SD)${lilaTerukur ? `, LILA ${pasien.lilaCm} cm` : ''}.`,
      ],
      tatalaksana: ['Puji ibu, lanjutkan ASI/MP-ASI/makanan keluarga bergizi seimbang.'],
    });
  }

  if (zScores.zPbTbU < -3) {
    kartuKlasifikasi.push({
      id: 'pertumbuhan-sangat-pendek',
      kategori: 'Pertumbuhan Linear (PB/TB menurut Umur)',
      judul: 'SANGAT PENDEK (SEVERELY STUNTED)',
      severity: 'kuning',
      alasan: [`Z-Score PB/TB-U ${zScores.zPbTbU} SD (< -3 SD).`],
      tatalaksana: [
        'Evaluasi penyebab stunting kronis & infeksi berulang.',
        'Konseling PMBA kaya protein hewani + rujuk ke dokter/RS untuk tatalaksana stunting.',
      ],
    });
  } else if (zScores.zPbTbU < -2) {
    kartuKlasifikasi.push({
      id: 'pertumbuhan-pendek',
      kategori: 'Pertumbuhan Linear (PB/TB menurut Umur)',
      judul: 'PENDEK (STUNTED)',
      severity: 'kuning',
      alasan: [`Z-Score PB/TB-U ${zScores.zPbTbU} SD (-3 SD s/d < -2 SD).`],
      tatalaksana: ['Konseling gizi spesifik (protein hewani tiap makan) dan pantau PB/TB bulanan.'],
    });
  }

  if (zScores.zLkU !== null && (zScores.zLkU < -2 || zScores.zLkU > 2)) {
    const isMakro = zScores.zLkU > 2;
    kartuKlasifikasi.push({
      id: isMakro ? 'lk-makrosefali' : 'lk-mikrosefali',
      kategori: 'Lingkar Kepala (LK menurut Umur)',
      judul: isMakro ? 'MAKROSEFALI (> +2 SD)' : 'MIKROSEFALI (< -2 SD)',
      severity: 'kuning',
      alasan: [`Lingkar Kepala ${pasien.lingkarKepalaCm} cm -> Z-Score LK/U ${zScores.zLkU > 0 ? `+${zScores.zLkU}` : zScores.zLkU} SD.`],
      tatalaksana: ['Lakukan skrining perkembangan (SDIDTK/KPSP) dan rujuk ke dokter spesialis anak.'],
    });
  }

  // 7. Anemia
  let needsZatBesi = false;
  const hb = giziAnemia.hbGramDl;
  if (giziAnemia.kepucatan === 'sangat_pucat' || (hb !== null && hb > 0 && hb < 7)) {
    kartuKlasifikasi.push({
      id: 'anemia-berat',
      kategori: 'Anemia',
      judul: 'ANEMIA BERAT',
      severity: 'merah',
      alasan: [
        ...(giziAnemia.kepucatan === 'sangat_pucat'
          ? ['Telapak tangan / konjungtiva / bibir tampak SANGAT PUCAT']
          : []),
        ...(hb !== null && hb > 0 && hb < 7 ? [`Kadar Hb ${hb} g/dL (< 7 g/dL)`] : []),
      ],
      tatalaksana: [
        'Bila anak masih menyusu, teruskan ASI selama perjalanan.',
        'RUJUK SEGERA ke Rumah Sakit untuk evaluasi transfusi darah.',
      ],
    });
  } else if (giziAnemia.kepucatan === 'agak_pucat' || (hb !== null && hb >= 7 && hb < 10)) {
    needsZatBesi = true;
    kartuKlasifikasi.push({
      id: 'anemia-ringan-sedang',
      kategori: 'Anemia',
      judul: 'ANEMIA',
      severity: 'kuning',
      alasan: [
        ...(giziAnemia.kepucatan === 'agak_pucat' ? ['Telapak tangan / konjungtiva tampak agak pucat'] : []),
        ...(hb !== null && hb >= 7 && hb < 10 ? [`Kadar Hb ${hb} g/dL (7 – < 10 g/dL)`] : []),
      ],
      tatalaksana: [
        'Berikan Zat Besi (sirup/drop) setiap hari selama 4 minggu.',
        'Anjurkan makanan kaya zat besi (hati, daging, ikan, sayuran hijau).',
        ...(usia >= 12 ? ['Berikan obat cacing bila belum mendapat dalam 6 bulan terakhir.'] : []),
        'Kontrol ulang setelah 14 hari.',
      ],
    });
  } else {
    kartuKlasifikasi.push({
      id: 'anemia-tidak',
      kategori: 'Anemia',
      judul: 'TIDAK ANEMIA',
      severity: 'hijau',
      alasan: ['Tidak ditemukan kepucatan pada telapak tangan/konjungtiva/mukosa.'],
      tatalaksana: ['Pertahankan asupan makanan bergizi kaya zat besi sesuai umur.'],
    });
  }

  kartuKlasifikasi.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);

  const klasifikasiTertinggi = kartuKlasifikasi.reduce<SeverityLevel>(
    (acc, item) => (SEVERITY_RANK[item.severity] > SEVERITY_RANK[acc] ? item.severity : acc),
    'hijau'
  );

  const imunisasiEval = evaluateImmunizations({
    usiaBulan: usia,
    beratBadanKg: bb,
    sudahDiberikan: imunisasi.sudahDiberikan,
    hasRedClassification: klasifikasiTertinggi === 'merah',
    hasCampak,
    hasGiziBuruk,
  });

  const dosis = calculateDosesByWeight(bb, usia);

  return {
    sagaStatus: sagaEval.sagaStatus,
    sagaComponentsCount: sagaEval.sagaComponentsCount,
    adaAnamnesisBahaya: sagaEval.adaAnamnesisBahaya,
    napasCepat,
    ambangNapasCepat,
    demamTinggiParasetamol,
    zScores,
    klasifikasiTertinggi,
    kartuKlasifikasi,
    imunisasiEval,
    dosis,
    indikasiDosis: {
      parasetamol: demamTinggiParasetamol || (telinga.aktif && telinga.nyeriTelinga),
      amoksisilinPneumonia: needsAmoxPneumonia || needsAmoxTelinga || adaTandaBahaya,
      amoksisilinGiziBuruk: needsAmoxGiziBuruk,
      oralitTerapiB: needsOralitTerapiB,
      zinc: needsZinc,
      kotrimoksazolDisentri: needsKotrimoksazolDisentri,
      zatBesi: needsZatBesi,
      vitaminA: hasCampak || hasGiziBuruk || imunisasi.berikanVitaminAHariIni,
      diazepam: saga.kejangSaatIni,
    },
  };
}

export function buildSoapText(
  input: MTBSExamInput,
  result: MTBSResult,
  adj: AdjustableDoseDrugState
): string {
  const p = input.pasien;
  const z = result.zScores;
  const keluhan: string[] = [];
  if (input.batuk.aktif) keluhan.push(`Batuk ${input.batuk.durasiHari} hr`);
  if (input.diare.aktif) keluhan.push(`Diare ${input.diare.durasiHari} hr${input.diare.darahDalamTinja ? ' (berdarah)' : ''}`);
  if (input.demam.aktif || p.suhuTubuhC > 37.5) keluhan.push(`Demam ${input.demam.durasiHari} hr`);
  if (input.telinga.aktif) keluhan.push('Masalah telinga');

  const pctMg = Math.round(p.beratBadanKg * adj.parasetamolMgPerKg);
  const amoxPneuMg = Math.round(p.beratBadanKg * adj.amoksisilinPneumoniaMgPerKg);
  const amoxGbMg = Math.round(p.beratBadanKg * adj.amoksisilinGiziBurukMgPerKg);
  const kotriMg = Math.round(p.beratBadanKg * adj.kotrimoksazolTmpMgPerKg);

  const lines: string[] = [
    `PASIEN: ${p.namaAnak || '-'} | No.RM: ${p.noRm || '-'} | ${p.jenisKelamin === 'L' ? 'L' : 'P'} | ${p.usiaBulan} bln | Kunjungan ${p.kunjungan}`,
    `S (Subjektif): ${keluhan.length > 0 ? keluhan.join(', ') : 'Kontrol / pemeriksaan MTBS rutin'}.`,
    `O (Objektif): BB ${p.beratBadanKg} kg, PB/TB ${p.pbTbCm} cm${p.usiaBulan >= 6 ? `, LILA ${p.lilaCm} cm` : ''}, LK ${p.lingkarKepalaCm} cm, Suhu ${p.suhuTubuhC}°C, Napas ${p.frekuensiNapas}x/mnt (${result.napasCepat ? 'Napas Cepat' : 'Normal'}). Z-Score: BB/PB-TB ${z.zBbPbTb} SD, PB/TB-U ${z.zPbTbU} SD, IMT/U ${z.zImtU} SD${z.zLkU !== null ? `, LK/U ${z.zLkU} SD` : ''}.`,
    `A (Asesmen MTBS 2022 - ${result.klasifikasiTertinggi.toUpperCase()}):`,
    ...result.kartuKlasifikasi.map((c) => `- [${c.severity.toUpperCase()}] ${c.judul} (${c.kategori})`),
    `P (Plan / Tatalaksana):`,
  ];

  if (result.indikasiDosis.parasetamol) {
    lines.push(
      `- Parasetamol ${pctMg} mg/kali (${adj.parasetamolMgPerKg} mg/kg, ${adj.parasetamolSediaan === 'sirup_120' ? `${roundToHalf((pctMg / 120) * 5)} mL sirup 120mg/5mL` : result.dosis.parasetamol.tablet500Label}) tiap 6 jam bila demam >=38°C/nyeri.`
    );
  }
  if (result.indikasiDosis.amoksisilinPneumonia) {
    lines.push(
      `- Amoksisilin ${amoxPneuMg} mg/kali (${adj.amoksisilinPneumoniaMgPerKg} mg/kg, 2x/hr selama ${adj.amoksisilinDurasi}) - ${adj.amoksisilinSediaan === 'sirup_125' ? `${roundToHalf((amoxPneuMg / 125) * 5)} mL sirup 125mg/5mL` : adj.amoksisilinSediaan === 'sirup_250' ? `${roundToHalf((amoxPneuMg / 250) * 5)} mL sirup 250mg/5mL` : result.dosis.amoksisilinPneumonia.tablet500Label}.`
    );
  }
  if (result.indikasiDosis.amoksisilinGiziBuruk) {
    lines.push(
      `- Amoksisilin Gizi Buruk ${amoxGbMg} mg/kali (${adj.amoksisilinGiziBurukMgPerKg} mg/kg, 3x/hr tiap 8 jam selama 5-7 hari).`
    );
  }
  if (result.indikasiDosis.oralitTerapiB) {
    lines.push(`- Oralit Terapi B: ${result.dosis.oralitTerapiB.volumeMl} mL (${result.dosis.oralitTerapiB.jumlahBungkus} bungkus) habis dalam 3 jam.`);
  }
  if (result.indikasiDosis.zinc) {
    lines.push(`- Tablet Zinc: ${result.dosis.zinc.dosisMg} mg/hari selama 10 hari.`);
  }
  if (result.indikasiDosis.kotrimoksazolDisentri) {
    lines.push(`- Kotrimoksazol Disentri: ${kotriMg} mg TMP/kali (${adj.kotrimoksazolTmpMgPerKg} mg/kg, 2x/hr selama 5 hari).`);
  }
  if (result.imunisasiEval.tundaImunisasi) {
    lines.push(`- Imunisasi: TUNDA IMUNISASI (terdapat klasifikasi MERAH).`);
  } else if (result.imunisasiEval.imunisasiTerlewat.length > 0) {
    lines.push(`- Imunisasi Kejar Hari Ini: ${result.imunisasiEval.imunisasiTerlewat.map((i) => i.nama).join(', ')}.`);
  } else {
    lines.push(`- Imunisasi: Lengkap sesuai usia.`);
  }
  if (input.imunisasi.berikanVitaminAHariIni) {
    lines.push(`- Vitamin A: ${result.imunisasiEval.vitaminARekomendasi.kapsulLabel}.`);
  }
  if (input.imunisasi.belumObatCacing6Bulan && result.imunisasiEval.obatCacingRekomendasi.layakUmur) {
    lines.push(`- Obat Cacing: ${result.imunisasiEval.obatCacingRekomendasi.dosisLabel}.`);
  }
  if (adj.catatanTambahan.trim()) {
    lines.push(`- Catatan: ${adj.catatanTambahan.trim()}`);
  }
  return lines.join('\n');
}

export function createDefaultExamInput(): MTBSExamInput {
  return {
    pasien: {
      noRm: '',
      nik: '',
      namaAnak: '',
      jenisKelamin: 'L',
      kunjungan: 'pertama',
      usiaBulan: 14,
      beratBadanKg: 9.8,
      pbTbCm: 78,
      lilaCm: 13.8,
      lingkarKepalaCm: 46.2,
      suhuTubuhC: 37.2,
      frekuensiNapas: 32,
      endemisMalaria: 'non_endemis',
    },
    saga: {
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
    },
    batuk: {
      aktif: false,
      durasiHari: 3,
      tarikanDindingDada: false,
      wheezing: false,
      spo2Persen: 98,
    },
    diare: {
      aktif: false,
      durasiHari: 2,
      darahDalamTinja: false,
      letargis: false,
      gelisahRewel: false,
      mataCekung: false,
      tidakBisaMinum: false,
      hausMinumLahap: false,
      turgor: 'segera',
    },
    demam: {
      aktif: false,
      durasiHari: 2,
      kakuKuduk: false,
      riwayatDaerahEndemis: false,
      hasilMalaria: 'belum',
      ruamCampak: false,
      kekeruhanKornea: false,
      nanahMata: false,
      lukaMulutDalamLuas: false,
      lukaMulutBiasa: false,
      tandaSyokCctvr: false,
      perdarahanSaluranCerna: false,
      gangguanOrganBerat: false,
      warningSigns: false,
      gejalaDengueRingan: false,
      ujiTourniquetPositif: false,
    },
    telinga: {
      aktif: false,
      bengkakBelakangTelinga: false,
      nyeriTelinga: false,
      rasaPenuhBukanSerumen: false,
      keluarCairan: false,
      durasiCairanHari: 3,
    },
    giziAnemia: {
      edemaBilateral: 'tidak',
      komplikasiMedisGizi: false,
      nafsuMakanBuruk: false,
      kepucatan: 'tidak',
      hbGramDl: null,
    },
    imunisasi: {
      sudahDiberikan: ['hb0', 'bcg', 'opv0', 'dpt1', 'opv1', 'pcv1', 'dpt2', 'opv2', 'pcv2', 'dpt3', 'opv3', 'ipv', 'mr1'],
      berikanVitaminAHariIni: false,
      belumObatCacing6Bulan: false,
    },
  };
}

export const SIMULATION_CASES: SimulationCase[] = [
  {
    id: 'sim-saga-pneumonia-berat',
    badge: 'merah',
    judul: 'Kasus 1: SAGA & Pneumonia Berat',
    ringkasan: 'An. Raka Pratama (L, 9 bln, BB 7,6 kg) sesak napas berat (64x/mnt), SpO₂ 89%, TDDK, sianosis, & letargis.',
    fokusKlinis: 'Segitiga SAGA penuh -> Gagal Jantung Paru (MERAH), Pneumonia Berat, dan peringatan TUNDA IMUNISASI.',
    input: {
      ...createDefaultExamInput(),
      pasien: {
        noRm: 'SIM-001',
        nik: '3273010902250001',
        namaAnak: 'An. Raka Pratama (Simulasi)',
        jenisKelamin: 'L',
        kunjungan: 'pertama',
        usiaBulan: 9,
        beratBadanKg: 7.6,
        pbTbCm: 70,
        lilaCm: 13.0,
        lingkarKepalaCm: 44.5,
        suhuTubuhC: 38.9,
        frekuensiNapas: 64,
        endemisMalaria: 'non_endemis',
      },
      saga: {
        tidakBisaMinum: true,
        muntahSemua: false,
        riwayatKejang: false,
        kejangSaatIni: false,
        tidakBerinteraksi: true,
        gelisahTakTerkendali: false,
        pandanganKosong: true,
        menangisMelengking: false,
        tarikanDindingDada: true,
        stridor: false,
        napasCupingHidung: true,
        posisiNyamanMenolakBerbaring: false,
        tampakPucat: false,
        sianosis: true,
        kutisMarmorata: false,
      },
      batuk: {
        aktif: true,
        durasiHari: 4,
        tarikanDindingDada: true,
        wheezing: false,
        spo2Persen: 89,
      },
    },
  },
  {
    id: 'sim-diare-gizi-kurang',
    badge: 'kuning',
    judul: 'Kasus 2: Diare Dehidrasi Ringan/Sedang + Gizi Kurang',
    ringkasan: 'An. Bagas Wibowo (L, 18 bln, BB 8,4 kg, PB 79 cm, LILA 12,0 cm) diare 3 hari, rewel, mata cekung, cubitan kulit lambat.',
    fokusKlinis: 'Rencana Terapi B (Oralit 75 mL/kgBB dalam 3 jam) + Zinc 20 mg + Konseling Gizi Kurang & plot kurva BB/PB.',
    input: {
      ...createDefaultExamInput(),
      pasien: {
        noRm: 'SIM-002',
        nik: '',
        namaAnak: 'An. Bagas Wibowo (Simulasi)',
        jenisKelamin: 'L',
        kunjungan: 'pertama',
        usiaBulan: 18,
        beratBadanKg: 8.4,
        pbTbCm: 79,
        lilaCm: 12.0,
        lingkarKepalaCm: 46.8,
        suhuTubuhC: 37.3,
        frekuensiNapas: 32,
        endemisMalaria: 'non_endemis',
      },
      diare: {
        aktif: true,
        durasiHari: 3,
        darahDalamTinja: false,
        letargis: false,
        gelisahRewel: true,
        mataCekung: true,
        tidakBisaMinum: false,
        hausMinumLahap: true,
        turgor: 'lambat',
      },
    },
  },
  {
    id: 'sim-dengue-warning',
    badge: 'kuning',
    judul: 'Kasus 3: Dengue dengan Warning Signs',
    ringkasan: 'An. Nabila Putri (P, 30 bln, BB 12,0 kg) demam hari ke-4 (39,1°C), nyeri perut hebat, muntah berulang, uji Tourniquet positif.',
    fokusKlinis: 'Infeksi Dengue Dengan Warning Signs (Rujuk/Rawat Inap), Parasetamol aman (hindari NSAID).',
    input: {
      ...createDefaultExamInput(),
      pasien: {
        noRm: 'SIM-003',
        nik: '3174051208230004',
        namaAnak: 'An. Nabila Putri (Simulasi)',
        jenisKelamin: 'P',
        kunjungan: 'pertama',
        usiaBulan: 30,
        beratBadanKg: 12.0,
        pbTbCm: 90,
        lilaCm: 14.5,
        lingkarKepalaCm: 48.2,
        suhuTubuhC: 39.1,
        frekuensiNapas: 30,
        endemisMalaria: 'non_endemis',
      },
      demam: {
        ...createDefaultExamInput().demam,
        aktif: true,
        durasiHari: 4,
        warningSigns: true,
        gejalaDengueRingan: true,
        ujiTourniquetPositif: true,
      },
    },
  },
  {
    id: 'sim-oma-imunisasi-kejar',
    badge: 'kuning',
    judul: 'Kasus 4: Infeksi Telinga Akut + Imunisasi Kejar 24 Bln',
    ringkasan: 'An. Kirana Larasati (P, 24 bln, BB 11,8 kg) nyeri telinga & keluar cairan 4 hari, belum lengkap imunisasi PCV 3, DPT-HB-Hib & MR lanjutan.',
    fokusKlinis: 'Infeksi Telinga Akut (Amoksisilin 40–45 mg/kg 2x/hr 5 hari) + deteksi otomatis Imunisasi Kejar Hari Ini + Vitamin A & Obat Cacing.',
    input: {
      ...createDefaultExamInput(),
      pasien: {
        noRm: 'SIM-004',
        nik: '3578022004240002',
        namaAnak: 'An. Kirana Larasati (Simulasi)',
        jenisKelamin: 'P',
        kunjungan: 'pertama',
        usiaBulan: 24,
        beratBadanKg: 11.8,
        pbTbCm: 86.5,
        lilaCm: 14.8,
        lingkarKepalaCm: 47.6,
        suhuTubuhC: 38.1,
        frekuensiNapas: 28,
        endemisMalaria: 'non_endemis',
      },
      telinga: {
        aktif: true,
        bengkakBelakangTelinga: false,
        nyeriTelinga: true,
        rasaPenuhBukanSerumen: true,
        keluarCairan: true,
        durasiCairanHari: 4,
      },
      imunisasi: {
        sudahDiberikan: ['hb0', 'bcg', 'opv0', 'dpt1', 'opv1', 'pcv1', 'dpt2', 'opv2', 'pcv2', 'dpt3', 'opv3', 'ipv', 'mr1'],
        berikanVitaminAHariIni: true,
        belumObatCacing6Bulan: true,
      },
    },
  },
];
