import type { EmrEndpointConfig, EmrSyncStatus, SavedExamRecord } from '../types/mtbs';

const STORAGE_KEY = 'cekat_mtbs_emr_history_v3';
const EMR_CONFIG_KEY = 'cekat_mtbs_emr_config_v1';
const IDB_NAME = 'cekat_mtbs_offline_db';
const IDB_STORE = 'exam_records';
const IDB_VERSION = 1;

function openOfflineDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function mirrorAllToIndexedDb(records: SavedExamRecord[]): Promise<void> {
  const db = await openOfflineDb();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    store.clear();
    for (const rec of records) {
      store.put(rec);
    }
  } catch {
    // Abaikan error IndexedDB jika mode privat ketat
  }
}

export async function hydrateHistoryFromIndexedDb(): Promise<SavedExamRecord[]> {
  const local = loadExamHistory();
  const db = await openOfflineDb();
  if (!db) return local;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => {
        const idbRecords = Array.isArray(req.result) ? (req.result as SavedExamRecord[]) : [];
        if (idbRecords.length > local.length) {
          idbRecords.sort((a, b) => b.tanggalIso.localeCompare(a.tanggalIso));
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(idbRecords));
          } catch {
            // noop
          }
          resolve(idbRecords);
        } else {
          resolve(local);
        }
      };
      req.onerror = () => resolve(local);
    } catch {
      resolve(local);
    }
  });
}

export function loadExamHistory(): SavedExamRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveExamRecord(record: SavedExamRecord): SavedExamRecord[] {
  const existing = loadExamHistory();
  const updated = [record, ...existing.filter((item) => item.id !== record.id)];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika kapasitas localStorage penuh
  }
  void mirrorAllToIndexedDb(updated);
  return updated;
}

export function updateRecordEmrSync(
  id: string,
  status: EmrSyncStatus,
  extra?: { faskesTujuan?: string; lastSyncError?: string; syncedAtIso?: string }
): SavedExamRecord[] {
  const existing = loadExamHistory();
  const updated = existing.map((item) =>
    item.id === id
      ? {
          ...item,
          emrSyncStatus: status,
          faskesTujuan: extra?.faskesTujuan ?? item.faskesTujuan,
          lastSyncError: extra?.lastSyncError,
          syncedAtIso: extra?.syncedAtIso ?? item.syncedAtIso,
        }
      : item
  );
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // noop
  }
  void mirrorAllToIndexedDb(updated);
  return updated;
}

export function deleteExamRecord(id: string): SavedExamRecord[] {
  const existing = loadExamHistory();
  const updated = existing.filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // noop
  }
  void mirrorAllToIndexedDb(updated);
  return updated;
}

export function loadEmrConfig(): EmrEndpointConfig {
  const fallback: EmrEndpointConfig = {
    endpointUrl: 'https://simpus.puskesmas.go.id/api/fhir/mtbs',
    apiKey: '',
    namaFaskes: 'Puskesmas · Poli MTBS',
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(EMR_CONFIG_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<EmrEndpointConfig>;
    return {
      endpointUrl: parsed.endpointUrl || fallback.endpointUrl,
      apiKey: parsed.apiKey || '',
      namaFaskes: parsed.namaFaskes || fallback.namaFaskes,
    };
  } catch {
    return fallback;
  }
}

export function saveEmrConfig(config: EmrEndpointConfig): void {
  try {
    window.localStorage.setItem(EMR_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // noop
  }
}

export function formatTanggalIndo(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function buildHl7FhirBundle(record: SavedExamRecord) {
  const { pasien } = record.input;
  const { hasil, adjustableDoses } = record;
  const patientId = `patient-${record.id}`;

  const entries: Array<Record<string, unknown>> = [
    {
      fullUrl: `urn:uuid:${patientId}`,
      resource: {
        resourceType: 'Patient',
        id: patientId,
        identifier: [
          ...(pasien.noRm
            ? [{ system: 'http://sys-ids.kemkes.go.id/mrn', value: pasien.noRm }]
            : []),
          ...(pasien.nik
            ? [{ system: 'https://fhir.kemkes.go.id/id/nik', value: pasien.nik }]
            : []),
        ],
        name: [{ text: pasien.namaAnak || 'Pasien Balita MTBS' }],
        gender: pasien.jenisKelamin === 'L' ? 'male' : 'female',
        extension: [
          {
            url: 'https://fhir.kemkes.go.id/r4/StructureDefinition/age-months',
            valueInteger: pasien.usiaBulan,
          },
        ],
      },
    },
    {
      fullUrl: `urn:uuid:obs-bb-${record.id}`,
      resource: {
        resourceType: 'Observation',
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs' }] }],
        code: { coding: [{ system: 'http://loinc.org', code: '29463-7', display: 'Body weight' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: record.tanggalIso,
        valueQuantity: { value: pasien.beratBadanKg, unit: 'kg', system: 'http://unitsofmeasure.org', code: 'kg' },
      },
    },
    {
      fullUrl: `urn:uuid:obs-tb-${record.id}`,
      resource: {
        resourceType: 'Observation',
        status: 'final',
        code: { coding: [{ system: 'http://loinc.org', code: '8302-2', display: 'Body height' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: record.tanggalIso,
        valueQuantity: { value: pasien.pbTbCm, unit: 'cm', system: 'http://unitsofmeasure.org', code: 'cm' },
      },
    },
    {
      fullUrl: `urn:uuid:obs-temp-${record.id}`,
      resource: {
        resourceType: 'Observation',
        status: 'final',
        code: { coding: [{ system: 'http://loinc.org', code: '8310-5', display: 'Body temperature' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: record.tanggalIso,
        valueQuantity: { value: pasien.suhuTubuhC, unit: 'Cel', system: 'http://unitsofmeasure.org', code: 'Cel' },
      },
    },
    {
      fullUrl: `urn:uuid:obs-rr-${record.id}`,
      resource: {
        resourceType: 'Observation',
        status: 'final',
        code: { coding: [{ system: 'http://loinc.org', code: '9279-1', display: 'Respiratory rate' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: record.tanggalIso,
        valueQuantity: { value: pasien.frekuensiNapas, unit: '/min' },
      },
    },
    {
      fullUrl: `urn:uuid:obs-zscore-${record.id}`,
      resource: {
        resourceType: 'Observation',
        status: 'final',
        code: { text: 'WHO Anthropometry Z-Score Summary (MTBS 2022)' },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: record.tanggalIso,
        component: [
          { code: { text: 'BB/PB-TB Z-Score' }, valueQuantity: { value: hasil.zScores.zBbPbTb, unit: 'SD' } },
          { code: { text: 'PB/TB-U Z-Score' }, valueQuantity: { value: hasil.zScores.zPbTbU, unit: 'SD' } },
          { code: { text: 'IMT/U Z-Score' }, valueQuantity: { value: hasil.zScores.zImtU, unit: 'SD' } },
          ...(hasil.zScores.zLkU !== null
            ? [{ code: { text: 'LK/U Z-Score' }, valueQuantity: { value: hasil.zScores.zLkU, unit: 'SD' } }]
            : []),
        ],
      },
    },
  ];

  // Condition resources for every classification
  hasil.kartuKlasifikasi.forEach((c, idx) => {
    entries.push({
      fullUrl: `urn:uuid:cond-${record.id}-${idx}`,
      resource: {
        resourceType: 'Condition',
        clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: 'active' }] },
        severity: { text: c.severity.toUpperCase() },
        category: [{ text: c.kategori }],
        code: { text: c.judul },
        subject: { reference: `urn:uuid:${patientId}` },
        recordedDate: record.tanggalIso,
        note: c.tatalaksana.map((t) => ({ text: t })),
      },
    });
  });

  // MedicationRequest resources for active indications
  if (hasil.indikasiDosis.parasetamol) {
    const mg = adjustableDoses
      ? Math.round(pasien.beratBadanKg * adjustableDoses.parasetamolMgPerKg)
      : hasil.dosis.parasetamol.defaultMg;
    entries.push({
      fullUrl: `urn:uuid:med-pct-${record.id}`,
      resource: {
        resourceType: 'MedicationRequest',
        status: 'active',
        intent: 'order',
        medicationCodeableConcept: { text: 'Parasetamol' },
        subject: { reference: `urn:uuid:${patientId}` },
        dosageInstruction: [{ text: `${mg} mg tiap 6 jam bila demam >= 38°C atau nyeri` }],
      },
    });
  }

  if (hasil.indikasiDosis.amoksisilinPneumonia) {
    const mg = adjustableDoses
      ? Math.round(pasien.beratBadanKg * adjustableDoses.amoksisilinPneumoniaMgPerKg)
      : hasil.dosis.amoksisilinPneumonia.dosisPerKaliMg;
    entries.push({
      fullUrl: `urn:uuid:med-amox-${record.id}`,
      resource: {
        resourceType: 'MedicationRequest',
        status: 'active',
        intent: 'order',
        medicationCodeableConcept: { text: 'Amoksisilin Oral' },
        subject: { reference: `urn:uuid:${patientId}` },
        dosageInstruction: [
          { text: `${mg} mg tiap 12 jam (2x/hari) selama ${adjustableDoses?.amoksisilinDurasi ?? '3 hari'}` },
        ],
      },
    });
  }

  if (hasil.indikasiDosis.zinc) {
    entries.push({
      fullUrl: `urn:uuid:med-zinc-${record.id}`,
      resource: {
        resourceType: 'MedicationRequest',
        status: 'active',
        intent: 'order',
        medicationCodeableConcept: { text: 'Zinc Sulfate' },
        subject: { reference: `urn:uuid:${patientId}` },
        dosageInstruction: [{ text: `${hasil.dosis.zinc.dosisMg} mg/hari selama 10 hari` }],
      },
    });
  }

  return {
    resourceType: 'Bundle',
    id: `cekat-mtbs-${record.id}`,
    type: 'transaction',
    timestamp: record.tanggalIso,
    meta: {
      profile: ['https://fhir.kemkes.go.id/r4/StructureDefinition/MTBS-Bundle'],
      sourceSystem: 'CEKAT-MTBS PWA 2022',
    },
    entry: entries,
  };
}

export async function sendRecordToEmrApi(
  record: SavedExamRecord,
  config: EmrEndpointConfig
): Promise<{ ok: boolean; error?: string }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, error: 'Offline (tanpa koneksi internet). Masuk antrean Pending Sync.' };
  }
  const url = config.endpointUrl.trim();
  if (!url || !/^https?:\/\//i.test(url)) {
    return { ok: false, error: 'URL Endpoint EMR tidak valid.' };
  }
  try {
    const bundle = buildHl7FhirBundle(record);
    const headers: Record<string, string> = {
      'Content-Type': 'application/fhir+json',
    };
    if (config.apiKey.trim()) {
      headers['Authorization'] = `Bearer ${config.apiKey.trim()}`;
    }
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(bundle),
    });
    if (!res.ok) {
      return { ok: false, error: `Server merespons HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal menghubungi server EMR (antrean tetap aman).',
    };
  }
}

export function buildCsvExport(records: SavedExamRecord[]): string {
  const headers = [
    'ID',
    'Tanggal',
    'No_RM',
    'NIK',
    'Nama_Anak',
    'JK',
    'Umur_Bln',
    'BB_kg',
    'PB_TB_cm',
    'Suhu_C',
    'Napas_x_mnt',
    'Z_BB_TB',
    'Z_TB_U',
    'Klasifikasi_Tertinggi',
    'Daftar_Klasifikasi',
    'Status_EMR',
  ];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = records.map((r) => [
    r.id,
    r.tanggalIso,
    r.input.pasien.noRm,
    r.input.pasien.nik,
    r.input.pasien.namaAnak,
    r.input.pasien.jenisKelamin,
    r.input.pasien.usiaBulan,
    r.input.pasien.beratBadanKg,
    r.input.pasien.pbTbCm,
    r.input.pasien.suhuTubuhC,
    r.input.pasien.frekuensiNapas,
    r.hasil.zScores.zBbPbTb,
    r.hasil.zScores.zPbTbU,
    r.hasil.klasifikasiTertinggi.toUpperCase(),
    r.hasil.kartuKlasifikasi.map((c) => c.judul).join(' | '),
    r.emrSyncStatus,
  ]);
  return [headers.map(esc).join(','), ...rows.map((row) => row.map(esc).join(','))].join('\n');
}
