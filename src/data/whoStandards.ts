export type GenderCode = 'L' | 'P';

export type GrowthChartType = 'bb_pb_tb' | 'pb_tb_u' | 'imt_u' | 'lk_u';

export interface GrowthCurvePoint {
  x: number;
  sdNeg3: number;
  sdNeg2: number;
  sd0: number;
  sdPos1: number;
  sdPos2: number;
  sdPos3: number;
}

export interface GrowthCurveDataset {
  id: GrowthChartType;
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  points: GrowthCurvePoint[];
}

interface RawPoint {
  x: number;
  sdNeg3: number;
  sdNeg2: number;
  sd0: number;
  sdPos2: number;
  sdPos3: number;
}

function withPos1(raw: RawPoint[]): GrowthCurvePoint[] {
  return raw.map((p) => ({
    ...p,
    sdPos1: Math.round(((p.sd0 + p.sdPos2) / 2) * 10) / 10,
  }));
}

// Referensi Kurva Pertumbuhan Anak WHO 2006 (Buku Bagan MTBS Kemenkes RI 2022 hal. 70–81)
const BB_PB_BOYS: GrowthCurvePoint[] = withPos1([
  { x: 45, sdNeg3: 1.9, sdNeg2: 2.0, sd0: 2.4, sdPos2: 3.0, sdPos3: 3.3 },
  { x: 50, sdNeg3: 2.6, sdNeg2: 2.8, sd0: 3.3, sdPos2: 4.0, sdPos3: 4.4 },
  { x: 55, sdNeg3: 3.6, sdNeg2: 3.8, sd0: 4.5, sdPos2: 5.4, sdPos3: 6.0 },
  { x: 60, sdNeg3: 4.7, sdNeg2: 5.0, sd0: 6.0, sdPos2: 7.1, sdPos3: 7.8 },
  { x: 65, sdNeg3: 5.7, sdNeg2: 6.1, sd0: 7.2, sdPos2: 8.6, sdPos3: 9.4 },
  { x: 70, sdNeg3: 6.7, sdNeg2: 7.2, sd0: 8.4, sdPos2: 10.0, sdPos3: 11.0 },
  { x: 75, sdNeg3: 7.6, sdNeg2: 8.1, sd0: 9.5, sdPos2: 11.3, sdPos3: 12.4 },
  { x: 80, sdNeg3: 8.4, sdNeg2: 9.0, sd0: 10.5, sdPos2: 12.5, sdPos3: 13.7 },
  { x: 85, sdNeg3: 9.3, sdNeg2: 10.0, sd0: 11.6, sdPos2: 13.8, sdPos3: 15.1 },
  { x: 90, sdNeg3: 10.2, sdNeg2: 11.0, sd0: 12.8, sdPos2: 15.2, sdPos3: 16.6 },
  { x: 95, sdNeg3: 11.1, sdNeg2: 11.9, sd0: 13.9, sdPos2: 16.6, sdPos3: 18.2 },
  { x: 100, sdNeg3: 12.1, sdNeg2: 13.0, sd0: 15.2, sdPos2: 18.0, sdPos3: 19.7 },
  { x: 105, sdNeg3: 13.1, sdNeg2: 14.1, sd0: 16.5, sdPos2: 19.6, sdPos3: 21.5 },
  { x: 110, sdNeg3: 14.3, sdNeg2: 15.3, sd0: 18.0, sdPos2: 21.5, sdPos3: 23.6 },
]);

const BB_PB_GIRLS: GrowthCurvePoint[] = withPos1([
  { x: 45, sdNeg3: 1.9, sdNeg2: 2.1, sd0: 2.5, sdPos2: 3.0, sdPos3: 3.3 },
  { x: 50, sdNeg3: 2.6, sdNeg2: 2.8, sd0: 3.4, sdPos2: 4.0, sdPos3: 4.5 },
  { x: 55, sdNeg3: 3.5, sdNeg2: 3.8, sd0: 4.5, sdPos2: 5.5, sdPos3: 6.1 },
  { x: 60, sdNeg3: 4.5, sdNeg2: 4.9, sd0: 5.9, sdPos2: 7.0, sdPos3: 7.8 },
  { x: 65, sdNeg3: 5.5, sdNeg2: 5.9, sd0: 7.0, sdPos2: 8.4, sdPos3: 9.3 },
  { x: 70, sdNeg3: 6.4, sdNeg2: 6.9, sd0: 8.2, sdPos2: 9.8, sdPos3: 10.9 },
  { x: 75, sdNeg3: 7.2, sdNeg2: 7.8, sd0: 9.3, sdPos2: 11.1, sdPos3: 12.2 },
  { x: 80, sdNeg3: 8.0, sdNeg2: 8.7, sd0: 10.2, sdPos2: 12.3, sdPos3: 13.6 },
  { x: 85, sdNeg3: 8.9, sdNeg2: 9.6, sd0: 11.4, sdPos2: 13.6, sdPos3: 15.0 },
  { x: 90, sdNeg3: 9.8, sdNeg2: 10.6, sd0: 12.5, sdPos2: 15.0, sdPos3: 16.5 },
  { x: 95, sdNeg3: 10.8, sdNeg2: 11.6, sd0: 13.7, sdPos2: 16.4, sdPos3: 18.1 },
  { x: 100, sdNeg3: 11.7, sdNeg2: 12.7, sd0: 15.0, sdPos2: 18.0, sdPos3: 19.8 },
  { x: 105, sdNeg3: 12.8, sdNeg2: 13.8, sd0: 16.4, sdPos2: 19.7, sdPos3: 21.8 },
  { x: 110, sdNeg3: 14.0, sdNeg2: 15.1, sd0: 17.9, sdPos2: 21.7, sdPos3: 24.1 },
]);

const BB_TB_BOYS: GrowthCurvePoint[] = withPos1([
  { x: 65, sdNeg3: 5.9, sdNeg2: 6.3, sd0: 7.4, sdPos2: 8.8, sdPos3: 9.6 },
  { x: 70, sdNeg3: 6.8, sdNeg2: 7.3, sd0: 8.6, sdPos2: 10.2, sdPos3: 11.2 },
  { x: 75, sdNeg3: 7.7, sdNeg2: 8.3, sd0: 9.7, sdPos2: 11.5, sdPos3: 12.6 },
  { x: 80, sdNeg3: 8.5, sdNeg2: 9.2, sd0: 10.7, sdPos2: 12.7, sdPos3: 13.9 },
  { x: 85, sdNeg3: 9.4, sdNeg2: 10.1, sd0: 11.8, sdPos2: 14.0, sdPos3: 15.3 },
  { x: 90, sdNeg3: 10.4, sdNeg2: 11.1, sd0: 13.0, sdPos2: 15.4, sdPos3: 16.8 },
  { x: 95, sdNeg3: 11.3, sdNeg2: 12.1, sd0: 14.1, sdPos2: 16.8, sdPos3: 18.4 },
  { x: 100, sdNeg3: 12.2, sdNeg2: 13.1, sd0: 15.4, sdPos2: 18.3, sdPos3: 20.0 },
  { x: 105, sdNeg3: 13.3, sdNeg2: 14.2, sd0: 16.7, sdPos2: 19.9, sdPos3: 21.8 },
  { x: 110, sdNeg3: 14.4, sdNeg2: 15.5, sd0: 18.2, sdPos2: 21.8, sdPos3: 23.9 },
  { x: 115, sdNeg3: 15.7, sdNeg2: 16.9, sd0: 19.9, sdPos2: 23.9, sdPos3: 26.3 },
  { x: 120, sdNeg3: 17.1, sdNeg2: 18.4, sd0: 21.8, sdPos2: 26.3, sdPos3: 29.0 },
]);

const BB_TB_GIRLS: GrowthCurvePoint[] = withPos1([
  { x: 65, sdNeg3: 5.6, sdNeg2: 6.1, sd0: 7.2, sdPos2: 8.7, sdPos3: 9.6 },
  { x: 70, sdNeg3: 6.5, sdNeg2: 7.0, sd0: 8.4, sdPos2: 10.0, sdPos3: 11.1 },
  { x: 75, sdNeg3: 7.3, sdNeg2: 7.9, sd0: 9.4, sdPos2: 11.3, sdPos3: 12.5 },
  { x: 80, sdNeg3: 8.2, sdNeg2: 8.8, sd0: 10.4, sdPos2: 12.5, sdPos3: 13.8 },
  { x: 85, sdNeg3: 9.1, sdNeg2: 9.8, sd0: 11.6, sdPos2: 13.8, sdPos3: 15.2 },
  { x: 90, sdNeg3: 10.0, sdNeg2: 10.8, sd0: 12.7, sdPos2: 15.2, sdPos3: 16.8 },
  { x: 95, sdNeg3: 10.9, sdNeg2: 11.8, sd0: 13.9, sdPos2: 16.7, sdPos3: 18.4 },
  { x: 100, sdNeg3: 11.9, sdNeg2: 12.8, sd0: 15.2, sdPos2: 18.3, sdPos3: 20.2 },
  { x: 105, sdNeg3: 13.0, sdNeg2: 14.0, sd0: 16.6, sdPos2: 20.0, sdPos3: 22.2 },
  { x: 110, sdNeg3: 14.2, sdNeg2: 15.3, sd0: 18.2, sdPos2: 22.1, sdPos3: 24.5 },
  { x: 115, sdNeg3: 15.5, sdNeg2: 16.7, sd0: 20.0, sdPos2: 24.4, sdPos3: 27.1 },
  { x: 120, sdNeg3: 16.9, sdNeg2: 18.3, sd0: 22.0, sdPos2: 27.0, sdPos3: 30.1 },
]);

const PB_U_BOYS: GrowthCurvePoint[] = withPos1([
  { x: 2, sdNeg3: 52.4, sdNeg2: 54.4, sd0: 58.4, sdPos2: 62.4, sdPos3: 64.4 },
  { x: 6, sdNeg3: 61.2, sdNeg2: 63.3, sd0: 67.6, sdPos2: 71.9, sdPos3: 74.0 },
  { x: 9, sdNeg3: 65.2, sdNeg2: 67.5, sd0: 72.0, sdPos2: 76.5, sdPos3: 78.7 },
  { x: 12, sdNeg3: 68.6, sdNeg2: 71.0, sd0: 75.7, sdPos2: 80.5, sdPos3: 82.9 },
  { x: 18, sdNeg3: 74.2, sdNeg2: 76.9, sd0: 82.3, sdPos2: 87.7, sdPos3: 90.4 },
  { x: 24, sdNeg3: 78.7, sdNeg2: 81.7, sd0: 87.8, sdPos2: 93.9, sdPos3: 97.0 },
]);

const PB_U_GIRLS: GrowthCurvePoint[] = withPos1([
  { x: 2, sdNeg3: 51.0, sdNeg2: 53.0, sd0: 57.1, sdPos2: 61.1, sdPos3: 63.2 },
  { x: 6, sdNeg3: 58.9, sdNeg2: 61.2, sd0: 65.7, sdPos2: 70.3, sdPos3: 72.5 },
  { x: 9, sdNeg3: 62.9, sdNeg2: 65.3, sd0: 70.1, sdPos2: 75.0, sdPos3: 77.4 },
  { x: 12, sdNeg3: 66.3, sdNeg2: 68.9, sd0: 74.0, sdPos2: 79.2, sdPos3: 81.7 },
  { x: 18, sdNeg3: 72.0, sdNeg2: 74.9, sd0: 80.7, sdPos2: 86.5, sdPos3: 89.4 },
  { x: 24, sdNeg3: 76.7, sdNeg2: 80.0, sd0: 86.4, sdPos2: 92.9, sdPos3: 96.1 },
]);

const TB_U_BOYS: GrowthCurvePoint[] = withPos1([
  { x: 24, sdNeg3: 78.0, sdNeg2: 81.0, sd0: 87.1, sdPos2: 93.2, sdPos3: 96.3 },
  { x: 30, sdNeg3: 81.7, sdNeg2: 85.1, sd0: 91.9, sdPos2: 98.7, sdPos3: 102.1 },
  { x: 36, sdNeg3: 85.0, sdNeg2: 88.7, sd0: 96.1, sdPos2: 103.5, sdPos3: 107.2 },
  { x: 42, sdNeg3: 88.0, sdNeg2: 91.9, sd0: 99.9, sdPos2: 107.8, sdPos3: 111.7 },
  { x: 48, sdNeg3: 90.7, sdNeg2: 94.9, sd0: 103.3, sdPos2: 111.7, sdPos3: 115.9 },
  { x: 54, sdNeg3: 93.3, sdNeg2: 97.7, sd0: 106.7, sdPos2: 115.7, sdPos3: 120.2 },
  { x: 59, sdNeg3: 95.6, sdNeg2: 100.2, sd0: 109.4, sdPos2: 118.7, sdPos3: 123.3 },
]);

const TB_U_GIRLS: GrowthCurvePoint[] = withPos1([
  { x: 24, sdNeg3: 76.0, sdNeg2: 79.3, sd0: 85.7, sdPos2: 92.2, sdPos3: 95.4 },
  { x: 30, sdNeg3: 79.9, sdNeg2: 83.6, sd0: 90.7, sdPos2: 97.7, sdPos3: 101.3 },
  { x: 36, sdNeg3: 83.6, sdNeg2: 87.4, sd0: 95.1, sdPos2: 102.7, sdPos3: 106.5 },
  { x: 42, sdNeg3: 86.8, sdNeg2: 90.9, sd0: 99.0, sdPos2: 107.2, sdPos3: 111.2 },
  { x: 48, sdNeg3: 89.8, sdNeg2: 94.1, sd0: 102.7, sdPos2: 111.3, sdPos3: 115.7 },
  { x: 54, sdNeg3: 92.5, sdNeg2: 97.1, sd0: 106.2, sdPos2: 115.2, sdPos3: 119.8 },
  { x: 59, sdNeg3: 94.7, sdNeg2: 99.5, sd0: 108.9, sdPos2: 118.3, sdPos3: 123.0 },
]);

const IMT_U_BOYS: GrowthCurvePoint[] = withPos1([
  { x: 2, sdNeg3: 12.6, sdNeg2: 13.7, sd0: 16.3, sdPos2: 19.4, sdPos3: 21.1 },
  { x: 6, sdNeg3: 13.6, sdNeg2: 14.7, sd0: 17.3, sdPos2: 20.5, sdPos3: 22.3 },
  { x: 12, sdNeg3: 13.4, sdNeg2: 14.4, sd0: 16.8, sdPos2: 19.8, sdPos3: 21.6 },
  { x: 18, sdNeg3: 13.1, sdNeg2: 14.1, sd0: 16.4, sdPos2: 19.3, sdPos3: 21.0 },
  { x: 24, sdNeg3: 12.9, sdNeg2: 13.8, sd0: 16.0, sdPos2: 18.9, sdPos3: 20.6 },
  { x: 36, sdNeg3: 12.4, sdNeg2: 13.4, sd0: 15.6, sdPos2: 18.4, sdPos3: 20.0 },
  { x: 48, sdNeg3: 12.1, sdNeg2: 13.1, sd0: 15.3, sdPos2: 18.2, sdPos3: 19.9 },
  { x: 59, sdNeg3: 11.9, sdNeg2: 12.9, sd0: 15.2, sdPos2: 18.3, sdPos3: 20.2 },
]);

const IMT_U_GIRLS: GrowthCurvePoint[] = withPos1([
  { x: 2, sdNeg3: 12.1, sdNeg2: 13.2, sd0: 15.8, sdPos2: 19.0, sdPos3: 20.9 },
  { x: 6, sdNeg3: 13.0, sdNeg2: 14.1, sd0: 16.9, sdPos2: 20.2, sdPos3: 22.1 },
  { x: 12, sdNeg3: 12.8, sdNeg2: 13.9, sd0: 16.4, sdPos2: 19.5, sdPos3: 21.4 },
  { x: 18, sdNeg3: 12.6, sdNeg2: 13.6, sd0: 16.0, sdPos2: 19.1, sdPos3: 20.9 },
  { x: 24, sdNeg3: 12.4, sdNeg2: 13.4, sd0: 15.7, sdPos2: 18.7, sdPos3: 20.5 },
  { x: 36, sdNeg3: 12.1, sdNeg2: 13.1, sd0: 15.4, sdPos2: 18.4, sdPos3: 20.3 },
  { x: 48, sdNeg3: 11.8, sdNeg2: 12.9, sd0: 15.3, sdPos2: 18.5, sdPos3: 20.6 },
  { x: 59, sdNeg3: 11.6, sdNeg2: 12.7, sd0: 15.2, sdPos2: 18.8, sdPos3: 21.1 },
]);

const LK_U_BOYS: GrowthCurvePoint[] = withPos1([
  { x: 2, sdNeg3: 35.6, sdNeg2: 36.8, sd0: 39.1, sdPos2: 41.5, sdPos3: 42.6 },
  { x: 6, sdNeg3: 39.7, sdNeg2: 40.9, sd0: 43.3, sdPos2: 45.8, sdPos3: 47.0 },
  { x: 12, sdNeg3: 42.2, sdNeg2: 43.5, sd0: 46.1, sdPos2: 48.6, sdPos3: 49.9 },
  { x: 18, sdNeg3: 43.5, sdNeg2: 44.8, sd0: 47.4, sdPos2: 50.1, sdPos3: 51.4 },
  { x: 24, sdNeg3: 44.2, sdNeg2: 45.5, sd0: 48.3, sdPos2: 51.0, sdPos3: 52.3 },
  { x: 36, sdNeg3: 45.2, sdNeg2: 46.6, sd0: 49.5, sdPos2: 52.3, sdPos3: 53.7 },
  { x: 48, sdNeg3: 45.8, sdNeg2: 47.3, sd0: 50.2, sdPos2: 53.1, sdPos3: 54.6 },
  { x: 59, sdNeg3: 46.2, sdNeg2: 47.7, sd0: 50.7, sdPos2: 53.6, sdPos3: 55.1 },
]);

const LK_U_GIRLS: GrowthCurvePoint[] = withPos1([
  { x: 2, sdNeg3: 34.8, sdNeg2: 35.9, sd0: 38.3, sdPos2: 40.7, sdPos3: 41.9 },
  { x: 6, sdNeg3: 38.4, sdNeg2: 39.7, sd0: 42.2, sdPos2: 44.6, sdPos3: 45.9 },
  { x: 12, sdNeg3: 40.9, sdNeg2: 42.2, sd0: 44.9, sdPos2: 47.6, sdPos3: 48.9 },
  { x: 18, sdNeg3: 42.2, sdNeg2: 43.5, sd0: 46.2, sdPos2: 49.0, sdPos3: 50.3 },
  { x: 24, sdNeg3: 43.0, sdNeg2: 44.4, sd0: 47.2, sdPos2: 50.0, sdPos3: 51.4 },
  { x: 36, sdNeg3: 44.2, sdNeg2: 45.6, sd0: 48.5, sdPos2: 51.4, sdPos3: 52.9 },
  { x: 48, sdNeg3: 44.9, sdNeg2: 46.4, sd0: 49.3, sdPos2: 52.3, sdPos3: 53.8 },
  { x: 59, sdNeg3: 45.4, sdNeg2: 46.9, sd0: 49.9, sdPos2: 52.9, sdPos3: 54.4 },
]);

export function getGrowthCurveDataset(
  chartType: GrowthChartType,
  gender: GenderCode,
  usiaBulan: number
): GrowthCurveDataset {
  const isBoy = gender === 'L';
  const isUnder24 = usiaBulan < 24;

  if (chartType === 'bb_pb_tb') {
    if (isUnder24) {
      return {
        id: 'bb_pb_tb',
        title: `BB menurut PB (${isBoy ? 'Laki-laki' : 'Perempuan'}, 0–24 bln)`,
        subtitle: 'Kurva WHO Berat Badan terhadap Panjang Badan (telentang)',
        xLabel: 'Panjang Badan',
        yLabel: 'Berat Badan',
        xUnit: 'cm',
        yUnit: 'kg',
        points: isBoy ? BB_PB_BOYS : BB_PB_GIRLS,
      };
    }
    return {
      id: 'bb_pb_tb',
      title: `BB menurut TB (${isBoy ? 'Laki-laki' : 'Perempuan'}, 24–59 bln)`,
      subtitle: 'Kurva WHO Berat Badan terhadap Tinggi Badan (berdiri)',
      xLabel: 'Tinggi Badan',
      yLabel: 'Berat Badan',
      xUnit: 'cm',
      yUnit: 'kg',
      points: isBoy ? BB_TB_BOYS : BB_TB_GIRLS,
    };
  }

  if (chartType === 'pb_tb_u') {
    if (isUnder24) {
      return {
        id: 'pb_tb_u',
        title: `PB menurut Umur (${isBoy ? 'Laki-laki' : 'Perempuan'}, 0–24 bln)`,
        subtitle: 'Identifikasi status perawakan / stunting (< -2 SD)',
        xLabel: 'Umur',
        yLabel: 'Panjang Badan',
        xUnit: 'bln',
        yUnit: 'cm',
        points: isBoy ? PB_U_BOYS : PB_U_GIRLS,
      };
    }
    return {
      id: 'pb_tb_u',
      title: `TB menurut Umur (${isBoy ? 'Laki-laki' : 'Perempuan'}, 24–59 bln)`,
      subtitle: 'Identifikasi status perawakan / stunting (< -2 SD)',
      xLabel: 'Umur',
      yLabel: 'Tinggi Badan',
      xUnit: 'bln',
      yUnit: 'cm',
      points: isBoy ? TB_U_BOYS : TB_U_GIRLS,
    };
  }

  if (chartType === 'imt_u') {
    return {
      id: 'imt_u',
      title: `IMT menurut Umur (${isBoy ? 'Laki-laki' : 'Perempuan'}, 0–5 thn)`,
      subtitle: 'Indeks Massa Tubuh terhadap umur (kg/m²)',
      xLabel: 'Umur',
      yLabel: 'IMT',
      xUnit: 'bln',
      yUnit: 'kg/m²',
      points: isBoy ? IMT_U_BOYS : IMT_U_GIRLS,
    };
  }

  return {
    id: 'lk_u',
    title: `Lingkar Kepala / Umur (${isBoy ? 'Laki-laki' : 'Perempuan'}, 0–5 thn)`,
    subtitle: 'Deteksi Mikrosefali (< -2 SD) & Makrosefali (> +2 SD)',
    xLabel: 'Umur',
    yLabel: 'Lingkar Kepala',
    xUnit: 'bln',
    yUnit: 'cm',
    points: isBoy ? LK_U_BOYS : LK_U_GIRLS,
  };
}

export function interpolateCurveAtX(points: GrowthCurvePoint[], xVal: number): GrowthCurvePoint {
  if (xVal <= points[0].x) return points[0];
  if (xVal >= points[points.length - 1].x) return points[points.length - 1];

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (xVal >= a.x && xVal <= b.x) {
      const t = (xVal - a.x) / (b.x - a.x || 1);
      return {
        x: xVal,
        sdNeg3: a.sdNeg3 + (b.sdNeg3 - a.sdNeg3) * t,
        sdNeg2: a.sdNeg2 + (b.sdNeg2 - a.sdNeg2) * t,
        sd0: a.sd0 + (b.sd0 - a.sd0) * t,
        sdPos1: a.sdPos1 + (b.sdPos1 - a.sdPos1) * t,
        sdPos2: a.sdPos2 + (b.sdPos2 - a.sdPos2) * t,
        sdPos3: a.sdPos3 + (b.sdPos3 - a.sdPos3) * t,
      };
    }
  }
  return points[0];
}

export function computeZScoreFromRef(ref: GrowthCurvePoint, observedY: number): number {
  let z = 0;
  if (observedY >= ref.sd0) {
    if (observedY <= ref.sdPos2) {
      z = ((observedY - ref.sd0) / (ref.sdPos2 - ref.sd0 || 0.1)) * 2;
    } else if (observedY <= ref.sdPos3) {
      z = 2 + (observedY - ref.sdPos2) / (ref.sdPos3 - ref.sdPos2 || 0.1);
    } else {
      const step = ref.sdPos3 - ref.sdPos2 || 0.1;
      z = 3 + (observedY - ref.sdPos3) / step;
    }
  } else {
    if (observedY >= ref.sdNeg2) {
      z = -((ref.sd0 - observedY) / (ref.sd0 - ref.sdNeg2 || 0.1)) * 2;
    } else if (observedY >= ref.sdNeg3) {
      z = -2 - (ref.sdNeg2 - observedY) / (ref.sdNeg2 - ref.sdNeg3 || 0.1);
    } else {
      const step = ref.sdNeg2 - ref.sdNeg3 || 0.1;
      z = -3 - (ref.sdNeg3 - observedY) / step;
    }
  }
  return Math.round(z * 100) / 100;
}

export interface AnthropometryZScores {
  imt: number;
  zBbPbTb: number;
  zPbTbU: number;
  zImtU: number;
  zLkU: number | null;
}

export function calculateAnthropometryZScores(params: {
  gender: GenderCode;
  usiaBulan: number;
  beratBadanKg: number;
  pbTbCm: number;
  lingkarKepalaCm?: number | null;
}): AnthropometryZScores {
  const { gender, usiaBulan, beratBadanKg, pbTbCm, lingkarKepalaCm } = params;
  const heightM = Math.max(pbTbCm, 30) / 100;
  const imt = Math.round((beratBadanKg / (heightM * heightM)) * 10) / 10;

  const bbDataset = getGrowthCurveDataset('bb_pb_tb', gender, usiaBulan);
  const pbDataset = getGrowthCurveDataset('pb_tb_u', gender, usiaBulan);
  const imtDataset = getGrowthCurveDataset('imt_u', gender, usiaBulan);
  const lkDataset = getGrowthCurveDataset('lk_u', gender, usiaBulan);

  const zBbPbTb = computeZScoreFromRef(interpolateCurveAtX(bbDataset.points, pbTbCm), beratBadanKg);
  const zPbTbU = computeZScoreFromRef(interpolateCurveAtX(pbDataset.points, usiaBulan), pbTbCm);
  const zImtU = computeZScoreFromRef(interpolateCurveAtX(imtDataset.points, usiaBulan), imt);
  const zLkU =
    lingkarKepalaCm && lingkarKepalaCm > 20
      ? computeZScoreFromRef(interpolateCurveAtX(lkDataset.points, usiaBulan), lingkarKepalaCm)
      : null;

  return { imt, zBbPbTb, zPbTbU, zImtU, zLkU };
}
