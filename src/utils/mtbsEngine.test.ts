import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSoapText,
  calculateDosesByWeight,
  createDefaultAdjustableDoses,
  createDefaultExamInput,
  evaluateMTBS,
  evaluateSaga,
  getFastBreathingThreshold,
  SIMULATION_CASES,
} from './mtbsEngine';
import { buildCsvExport, buildHl7FhirBundle } from './storage';
import { calculateAnthropometryZScores } from '../data/whoStandards';

test('Ambang napas cepat sesuai usia MTBS 2022', () => {
  assert.equal(getFastBreathingThreshold(2), 50);
  assert.equal(getFastBreathingThreshold(11), 50);
  assert.equal(getFastBreathingThreshold(12), 40);
  assert.equal(getFastBreathingThreshold(59), 40);
});

test('SAGA: Gagal Jantung Paru hanya saat ketiga sisi segitiga aktif', () => {
  const input = createDefaultExamInput();
  input.saga.tidakBerinteraksi = true;
  input.saga.napasCupingHidung = true;
  assert.equal(evaluateSaga(input.saga).sagaStatus, 'penyakit_sangat_berat');

  input.saga.sianosis = true;
  assert.equal(evaluateSaga(input.saga).sagaStatus, 'gagal_jantung_paru');
});

test('Imunisasi Kejar mendeteksi jadwal terlewat & Tunda Imunisasi aktif pada klasifikasi Merah', () => {
  const input = createDefaultExamInput();
  input.pasien.usiaBulan = 24;
  input.imunisasi.sudahDiberikan = ['hb0', 'bcg', 'opv0'];
  const stableRes = evaluateMTBS(input);
  assert.equal(stableRes.imunisasiEval.tundaImunisasi, false);
  assert.ok(stableRes.imunisasiEval.imunisasiTerlewat.some((i) => i.id === 'mr2'));
  assert.ok(stableRes.imunisasiEval.imunisasiTerlewat.some((i) => i.id === 'pcv3'));

  input.saga.kejangSaatIni = true;
  const redRes = evaluateMTBS(input);
  assert.equal(redRes.klasifikasiTertinggi, 'merah');
  assert.equal(redRes.imunisasiEval.tundaImunisasi, true);
});

test('Dosis Pneumonia (40-45 mg/kg), Gizi Buruk (15 mg/kg 3x), dan Kotrimoksazol Disentri tepat', () => {
  const doses = calculateDosesByWeight(10, 14);
  assert.equal(doses.amoksisilinPneumonia.minMg, 400);
  assert.equal(doses.amoksisilinPneumonia.maxMg, 450);
  assert.equal(doses.amoksisilinGiziBuruk.dosisPerKaliMg, 150);
  assert.equal(doses.kotrimoksazolDisentri.tmpPerKaliMg, 40);
  assert.equal(doses.oralitTerapiB.volumeMl, 750);
  assert.equal(doses.zinc.dosisMg, 20);
});

test('Demam 2-7 hari dengan Uji Tourniquet Positif memicu suspek Dengue', () => {
  const input = createDefaultExamInput();
  input.pasien.suhuTubuhC = 38.4;
  input.demam.aktif = true;
  input.demam.durasiHari = 3;
  input.demam.ujiTourniquetPositif = true;
  const res = evaluateMTBS(input);
  assert.ok(res.kartuKlasifikasi.some((c) => c.judul === 'DENGUE TANPA WARNING SIGNS'));
});

test('WHO Z-score median menghasilkan sekitar 0 SD dan anak kurus < -2 SD', () => {
  const normal = calculateAnthropometryZScores({
    gender: 'L',
    usiaBulan: 12,
    beratBadanKg: 9.5,
    pbTbCm: 75,
    lingkarKepalaCm: 46.1,
  });
  assert.ok(Math.abs(normal.zBbPbTb) < 0.3);

  const wasted = calculateAnthropometryZScores({
    gender: 'P',
    usiaBulan: 24,
    beratBadanKg: 8.5,
    pbTbCm: 85,
  });
  assert.ok(wasted.zBbPbTb < -3);
});

test('SOAP text dan HL7 FHIR R4 Bundle serta CSV berisi entri standar SATUSEHAT', () => {
  const input = SIMULATION_CASES[3].input;
  const hasil = evaluateMTBS(input);
  const adj = createDefaultAdjustableDoses();
  const soap = buildSoapText(input, hasil, adj);
  assert.ok(soap.includes('S (Subjektif)'));
  assert.ok(soap.includes('O (Objektif)'));
  assert.ok(soap.includes('A (Asesmen MTBS 2022'));
  assert.ok(soap.includes('P (Plan / Tatalaksana)'));

  const record = {
    id: 'test-1',
    tanggalIso: '2026-11-30T06:00:00.000Z',
    input,
    hasil,
    adjustableDoses: adj,
    emrSyncStatus: 'pending_sync' as const,
    faskesTujuan: 'Puskesmas Melati',
  };
  const bundle = buildHl7FhirBundle(record);
  assert.equal(bundle.resourceType, 'Bundle');
  assert.ok(bundle.entry.some((e) => (e.resource as { resourceType: string }).resourceType === 'Patient'));
  assert.ok(bundle.entry.some((e) => (e.resource as { resourceType: string }).resourceType === 'Observation'));
  assert.ok(bundle.entry.some((e) => (e.resource as { resourceType: string }).resourceType === 'Condition'));
  assert.ok(bundle.entry.some((e) => (e.resource as { resourceType: string }).resourceType === 'MedicationRequest'));

  const csv = buildCsvExport([record]);
  assert.ok(csv.includes('INFEKSI TELINGA AKUT'));
});

test('Semua 4 SIMULATION_CASES sesuai badge severitasnya', () => {
  assert.equal(SIMULATION_CASES.length, 4);
  for (const sim of SIMULATION_CASES) {
    const res = evaluateMTBS(sim.input);
    assert.equal(res.klasifikasiTertinggi, sim.badge, `Simulasi ${sim.id} mismatch`);
  }
});
