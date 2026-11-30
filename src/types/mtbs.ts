import type { AnthropometryZScores, GenderCode } from '../data/whoStandards';

export type SeverityLevel = 'merah' | 'kuning' | 'hijau';
export type TurgorType = 'segera' | 'lambat' | 'sangat_lambat';
export type EndemisMalaria = 'non_endemis' | 'endemis_rendah' | 'endemis_tinggi';
export type HasilMalaria = 'belum' | 'negatif' | 'positif';
export type EdemaGrade = 'tidak' | '+1' | '+2' | '+3';
export type AnemiaPallor = 'tidak' | 'agak_pucat' | 'sangat_pucat';
export type KunjunganType = 'pertama' | 'ulang';
export type SagaStatus = 'gagal_jantung_paru' | 'penyakit_sangat_berat' | 'stabil';

export type ImmunizationId =
  | 'hb0'
  | 'bcg'
  | 'opv0'
  | 'dpt1'
  | 'opv1'
  | 'pcv1'
  | 'dpt2'
  | 'opv2'
  | 'pcv2'
  | 'dpt3'
  | 'opv3'
  | 'ipv'
  | 'mr1'
  | 'je'
  | 'pcv3'
  | 'dpt_lanjutan'
  | 'mr2';

export interface ImmunizationItem {
  id: ImmunizationId;
  nama: string;
  jadwalLabel: string;
  dueMonth: number;
  catatan?: string;
}

export interface ImmunizationAssessment {
  sudahDiberikan: ImmunizationId[];
  berikanVitaminAHariIni: boolean;
  belumObatCacing6Bulan: boolean;
}

export interface ImmunizationEvaluation {
  imunisasiTerlewat: ImmunizationItem[];
  tundaImunisasi: boolean;
  statusImunisasiLengkap: boolean;
  vitaminARekomendasi: {
    dosisIu: number;
    kapsulLabel: string;
    alasan: string;
    indikasiPengobatan: boolean;
  };
  obatCacingRekomendasi: {
    layakUmur: boolean;
    namaObat: string;
    dosisLabel: string;
    catatan: string;
  };
}

export interface PatientEMRVitals {
  noRm: string;
  nik: string;
  namaAnak: string;
  jenisKelamin: GenderCode;
  kunjungan: KunjunganType;
  usiaBulan: number; // 2 - 59
  beratBadanKg: number;
  pbTbCm: number;
  lilaCm: number;
  lingkarKepalaCm: number;
  suhuTubuhC: number;
  frekuensiNapas: number;
  endemisMalaria: EndemisMalaria;
}

export interface SagaAssessment {
  tidakBisaMinum: boolean;
  muntahSemua: boolean;
  riwayatKejang: boolean;
  kejangSaatIni: boolean;
  tidakBerinteraksi: boolean;
  gelisahTakTerkendali: boolean;
  pandanganKosong: boolean;
  menangisMelengking: boolean;
  tarikanDindingDada: boolean;
  stridor: boolean;
  napasCupingHidung: boolean;
  posisiNyamanMenolakBerbaring: boolean;
  tampakPucat: boolean;
  sianosis: boolean;
  kutisMarmorata: boolean;
}

export interface CoughAssessment {
  aktif: boolean;
  durasiHari: number;
  tarikanDindingDada: boolean;
  wheezing: boolean;
  spo2Persen: number;
}

export interface DiarrheaAssessment {
  aktif: boolean;
  durasiHari: number;
  darahDalamTinja: boolean;
  letargis: boolean;
  gelisahRewel: boolean;
  mataCekung: boolean;
  tidakBisaMinum: boolean;
  hausMinumLahap: boolean;
  turgor: TurgorType;
}

export interface FeverAssessment {
  aktif: boolean;
  durasiHari: number;
  kakuKuduk: boolean;
  riwayatDaerahEndemis: boolean;
  hasilMalaria: HasilMalaria;
  ruamCampak: boolean;
  kekeruhanKornea: boolean;
  nanahMata: boolean;
  lukaMulutDalamLuas: boolean;
  lukaMulutBiasa: boolean;
  tandaSyokCctvr: boolean;
  perdarahanSaluranCerna: boolean;
  gangguanOrganBerat: boolean;
  warningSigns: boolean;
  gejalaDengueRingan: boolean;
  ujiTourniquetPositif: boolean;
}

export interface EarAssessment {
  aktif: boolean;
  bengkakBelakangTelinga: boolean;
  nyeriTelinga: boolean;
  rasaPenuhBukanSerumen: boolean;
  keluarCairan: boolean;
  durasiCairanHari: number;
}

export interface GrowthAnemiaAssessment {
  edemaBilateral: EdemaGrade;
  komplikasiMedisGizi: boolean;
  nafsuMakanBuruk: boolean;
  kepucatan: AnemiaPallor;
  hbGramDl: number | null;
}

export interface MTBSExamInput {
  pasien: PatientEMRVitals;
  saga: SagaAssessment;
  batuk: CoughAssessment;
  diare: DiarrheaAssessment;
  demam: FeverAssessment;
  telinga: EarAssessment;
  giziAnemia: GrowthAnemiaAssessment;
  imunisasi: ImmunizationAssessment;
}

export interface ClassificationCard {
  id: string;
  kategori: string;
  judul: string;
  severity: SeverityLevel;
  alasan: string[];
  tatalaksana: string[];
}

export interface AdjustableDoseDrugState {
  parasetamolMgPerKg: number; // aman: 10 - 15
  parasetamolSediaan: 'sirup_120' | 'tablet_500';
  amoksisilinPneumoniaMgPerKg: number; // aman: 40 - 45 (2x/hr)
  amoksisilinSediaan: 'sirup_125' | 'sirup_250' | 'tablet_500';
  amoksisilinDurasi: '3 hari' | '5 hari';
  amoksisilinGiziBurukMgPerKg: number; // aman: 15 (3x/hr)
  kotrimoksazolTmpMgPerKg: number; // aman: 4 (2x/hr)
  catatanTambahan: string;
}

export interface DoseCalculation {
  parasetamol: {
    minMg: number;
    maxMg: number;
    defaultMg: number;
    sirup120MinMl: number;
    sirup120MaxMl: number;
    tablet500Label: string;
    frekuensi: string;
    catatan: string;
  };
  amoksisilinPneumonia: {
    minMg: number;
    maxMg: number;
    dosisPerKaliMg: number;
    sirup125Ml: number;
    sirup250Ml: number;
    tablet500Label: string;
    frekuensi: string;
    catatan: string;
  };
  amoksisilinGiziBuruk: {
    dosisPerKaliMg: number;
    sirup125Ml: number;
    sirup250Ml: number;
    frekuensi: string;
    durasi: string;
    catatan: string;
  };
  oralitTerapiB: {
    volumeMl: number;
    jumlahBungkus: number;
    periode: string;
    catatan: string;
  };
  zinc: {
    dosisMg: number;
    tabletLabel: string;
    durasi: string;
    catatan: string;
  };
  kotrimoksazolDisentri: {
    tmpPerKaliMg: number;
    sirup40Ml: number;
    tablet80Label: string;
    frekuensi: string;
    durasi: string;
    catatan: string;
  };
  zatBesi: {
    dosisHarianMg: number;
    sirup50Ml: number;
    durasi: string;
    catatan: string;
  };
  vitaminA: {
    dosisIu: number;
    kapsulLabel: string;
    catatan: string;
  };
  diazepamRektal: {
    dosisMg: number;
    volumeMl: number;
    catatan: string;
  };
}

export interface MTBSResult {
  sagaStatus: SagaStatus;
  sagaComponentsCount: number;
  adaAnamnesisBahaya: boolean;
  napasCepat: boolean;
  ambangNapasCepat: number;
  demamTinggiParasetamol: boolean;
  zScores: AnthropometryZScores;
  klasifikasiTertinggi: SeverityLevel;
  kartuKlasifikasi: ClassificationCard[];
  imunisasiEval: ImmunizationEvaluation;
  dosis: DoseCalculation;
  indikasiDosis: {
    parasetamol: boolean;
    amoksisilinPneumonia: boolean;
    amoksisilinGiziBuruk: boolean;
    oralitTerapiB: boolean;
    zinc: boolean;
    kotrimoksazolDisentri: boolean;
    zatBesi: boolean;
    vitaminA: boolean;
    diazepam: boolean;
  };
}

export type EmrSyncStatus = 'lokal_offline' | 'pending_sync' | 'terkirim_emr';

export interface EmrEndpointConfig {
  endpointUrl: string;
  apiKey: string;
  namaFaskes: string;
}

export interface SavedExamRecord {
  id: string;
  tanggalIso: string;
  input: MTBSExamInput;
  hasil: MTBSResult;
  adjustableDoses?: AdjustableDoseDrugState;
  emrSyncStatus: EmrSyncStatus;
  faskesTujuan?: string;
  lastSyncError?: string;
  syncedAtIso?: string;
}

export interface SimulationCase {
  id: string;
  badge: SeverityLevel;
  judul: string;
  ringkasan: string;
  fokusKlinis: string;
  input: MTBSExamInput;
}
