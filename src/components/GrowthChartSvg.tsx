import { useState } from 'react';
import {
  calculateAnthropometryZScores,
  getGrowthCurveDataset,
  type GenderCode,
  type GrowthChartType,
} from '../data/whoStandards';

interface GrowthChartSvgProps {
  gender: GenderCode;
  usiaBulan: number;
  beratBadanKg: number;
  pbTbCm: number;
  lingkarKepalaCm: number;
}

const CHART_TABS: Array<{ id: GrowthChartType; label: string }> = [
  { id: 'bb_pb_tb', label: 'BB/PB-TB' },
  { id: 'pb_tb_u', label: 'PB/TB-U' },
  { id: 'imt_u', label: 'IMT/U' },
  { id: 'lk_u', label: 'LK/U' },
];

function interpretZScore(chart: GrowthChartType, z: number | null): {
  label: string;
  toneClass: string;
} {
  if (z === null) {
    return { label: 'Data belum diisi', toneClass: 'text-slate-600 bg-slate-100 border-slate-200' };
  }
  if (chart === 'bb_pb_tb' || chart === 'imt_u') {
    if (z < -3) return { label: 'Gizi Buruk (< -3 SD)', toneClass: 'text-[#DC2626] bg-red-50 border-red-200' };
    if (z < -2) return { label: 'Gizi Kurang (-3 s/d < -2 SD)', toneClass: 'text-[#D97706] bg-amber-50 border-amber-200' };
    if (z <= 1) return { label: 'Gizi Baik / Normal (-2 s/d +1 SD)', toneClass: 'text-[#16A34A] bg-emerald-50 border-emerald-200' };
    if (z <= 2) return { label: 'Berisiko Gizi Lebih (> +1 s/d +2 SD)', toneClass: 'text-[#D97706] bg-amber-50 border-amber-200' };
    if (z <= 3) return { label: 'Gizi Lebih (> +2 s/d +3 SD)', toneClass: 'text-[#D97706] bg-amber-50 border-amber-200' };
    return { label: 'Obesitas (> +3 SD)', toneClass: 'text-[#DC2626] bg-red-50 border-red-200' };
  }
  if (chart === 'pb_tb_u') {
    if (z < -3) return { label: 'Sangat Pendek / Severely Stunted (< -3 SD)', toneClass: 'text-[#DC2626] bg-red-50 border-red-200' };
    if (z < -2) return { label: 'Pendek / Stunted (-3 s/d < -2 SD)', toneClass: 'text-[#D97706] bg-amber-50 border-amber-200' };
    if (z <= 3) return { label: 'Tinggi Badan Normal (-2 s/d +3 SD)', toneClass: 'text-[#16A34A] bg-emerald-50 border-emerald-200' };
    return { label: 'Tinggi (> +3 SD)', toneClass: 'text-[#D97706] bg-amber-50 border-amber-200' };
  }
  // lk_u
  if (z < -2) return { label: 'Mikrosefali (< -2 SD)', toneClass: 'text-[#D97706] bg-amber-50 border-amber-200' };
  if (z > 2) return { label: 'Makrosefali (> +2 SD)', toneClass: 'text-[#D97706] bg-amber-50 border-amber-200' };
  return { label: 'Lingkar Kepala Normal (-2 s/d +2 SD)', toneClass: 'text-[#16A34A] bg-emerald-50 border-emerald-200' };
}

export function GrowthChartSvg({
  gender,
  usiaBulan,
  beratBadanKg,
  pbTbCm,
  lingkarKepalaCm,
}: GrowthChartSvgProps) {
  const [activeChart, setActiveChart] = useState<GrowthChartType>('bb_pb_tb');

  const dataset = getGrowthCurveDataset(activeChart, gender, usiaBulan);
  const zScores = calculateAnthropometryZScores({
    gender,
    usiaBulan,
    beratBadanKg,
    pbTbCm,
    lingkarKepalaCm: lingkarKepalaCm > 0 ? lingkarKepalaCm : null,
  });

  const patientX = activeChart === 'bb_pb_tb' ? pbTbCm : usiaBulan;
  const patientY =
    activeChart === 'bb_pb_tb'
      ? beratBadanKg
      : activeChart === 'pb_tb_u'
        ? pbTbCm
        : activeChart === 'imt_u'
          ? zScores.imt
          : lingkarKepalaCm;

  const activeZ =
    activeChart === 'bb_pb_tb'
      ? zScores.zBbPbTb
      : activeChart === 'pb_tb_u'
        ? zScores.zPbTbU
        : activeChart === 'imt_u'
          ? zScores.zImtU
          : zScores.zLkU;

  const interpretation = interpretZScore(activeChart, activeZ);

  const pts = dataset.points;
  const xMin = pts[0].x;
  const xMax = pts[pts.length - 1].x;

  const curveMinY = Math.min(...pts.map((p) => p.sdNeg3));
  const curveMaxY = Math.max(...pts.map((p) => p.sdPos3));
  const hasValidPoint = patientY > 0;
  const yMin = Math.floor(Math.min(curveMinY, hasValidPoint ? patientY : curveMinY) - 1);
  const yMax = Math.ceil(Math.max(curveMaxY, hasValidPoint ? patientY : curveMaxY) + 1);

  const width = 400;
  const height = 228;
  const pad = { top: 16, right: 34, bottom: 28, left: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const toSvgX = (x: number) => {
    const clamped = Math.max(xMin, Math.min(xMax, x));
    return pad.left + ((clamped - xMin) / (xMax - xMin || 1)) * plotW;
  };
  const toSvgY = (y: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, y));
    return pad.top + (1 - (clamped - yMin) / (yMax - yMin || 1)) * plotH;
  };

  const buildPolyline = (key: 'sdNeg3' | 'sdNeg2' | 'sd0' | 'sdPos1' | 'sdPos2' | 'sdPos3') =>
    pts.map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p[key]).toFixed(1)}`).join(' ');

  const normalBandPoints = [
    ...pts.map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.sdPos1).toFixed(1)}`),
    ...[...pts].reverse().map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.sdNeg2).toFixed(1)}`),
  ].join(' ');

  const px = toSvgX(patientX);
  const py = toSvgY(patientY);
  const lastPt = pts[pts.length - 1];

  const yTicks = 4;
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) =>
    Math.round((yMin + ((yMax - yMin) * i) / yTicks) * 10) / 10
  );

  const xTickIndices = [0, Math.floor((pts.length - 1) / 2), pts.length - 1];

  return (
    <div className="app-card p-3.5 space-y-2.5" data-testid="who-growth-chart">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[13.5px] font-bold text-slate-900 truncate">{dataset.title}</h3>
          <p className="text-[10.5px] text-slate-500 truncate">{dataset.subtitle}</p>
        </div>
        <span
          className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono font-bold whitespace-nowrap shrink-0 ${interpretation.toneClass}`}
        >
          {activeZ !== null ? `${activeZ > 0 ? `+${activeZ}` : activeZ} SD` : 'Belum diisi'}
        </span>
      </div>

      {/* Chart Selector Tabs */}
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
        {CHART_TABS.map((tab) => {
          const active = activeChart === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveChart(tab.id)}
              className={`min-h-9 rounded-lg text-[11px] font-bold cursor-pointer ${
                active
                  ? gender === 'L'
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'bg-rose-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SVG Kurva WHO */}
      <div className="rounded-xl border border-slate-200 bg-white p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label={`Grafik Kurva WHO ${dataset.title}`}
        >
          {/* Zona Gizi Baik (-2 SD s/d +1 SD) */}
          <polygon points={normalBandPoints} fill="#ECFDF5" opacity="0.8" />

          {/* Grid Horizontal */}
          {yTickValues.map((val) => {
            const y = toSvgY(val);
            return (
              <g key={val}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="0.8"
                  strokeDasharray="2 2"
                />
                <text
                  x={pad.left - 5}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-500 text-[8.5px] font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Grid Vertikal */}
          {xTickIndices.map((idx) => {
            const pt = pts[idx];
            const x = toSvgX(pt.x);
            return (
              <g key={pt.x}>
                <line
                  x1={x}
                  y1={pad.top}
                  x2={x}
                  y2={height - pad.bottom}
                  stroke="#E2E8F0"
                  strokeWidth="0.8"
                  strokeDasharray="2 2"
                />
                <text
                  x={x}
                  y={height - pad.bottom + 12}
                  textAnchor="middle"
                  className="fill-slate-500 text-[8.5px] font-mono"
                >
                  {pt.x}
                </text>
              </g>
            );
          })}

          {/* Kurva Standar WHO MTBS: -3 & +3 Merah, -2/+1/+2 Kuning, 0 Hijau */}
          <polyline fill="none" stroke="#DC2626" strokeWidth="1.6" points={buildPolyline('sdPos3')} />
          <polyline fill="none" stroke="#D97706" strokeWidth="1.4" points={buildPolyline('sdPos2')} />
          <polyline
            fill="none"
            stroke="#D97706"
            strokeWidth="1.2"
            strokeDasharray="4 2"
            points={buildPolyline('sdPos1')}
          />
          <polyline fill="none" stroke="#16A34A" strokeWidth="2.2" points={buildPolyline('sd0')} />
          <polyline fill="none" stroke="#D97706" strokeWidth="1.5" points={buildPolyline('sdNeg2')} />
          <polyline fill="none" stroke="#DC2626" strokeWidth="1.7" points={buildPolyline('sdNeg3')} />

          {/* Label Ujung Kanan SD */}
          <text x={width - pad.right + 4} y={toSvgY(lastPt.sdPos3) + 3} className="fill-red-600 text-[8px] font-bold">+3</text>
          <text x={width - pad.right + 4} y={toSvgY(lastPt.sdPos2) + 3} className="fill-amber-700 text-[8px] font-bold">+2</text>
          <text x={width - pad.right + 4} y={toSvgY(lastPt.sdPos1) + 3} className="fill-amber-600 text-[8px] font-bold">+1</text>
          <text x={width - pad.right + 4} y={toSvgY(lastPt.sd0) + 3} className="fill-emerald-700 text-[8px] font-bold">0</text>
          <text x={width - pad.right + 4} y={toSvgY(lastPt.sdNeg2) + 3} className="fill-amber-700 text-[8px] font-bold">-2</text>
          <text x={width - pad.right + 4} y={toSvgY(lastPt.sdNeg3) + 3} className="fill-red-600 text-[8px] font-bold">-3</text>

          {/* Label Sumbu */}
          <text
            x={pad.left + plotW / 2}
            y={height - 4}
            textAnchor="middle"
            className="fill-slate-600 text-[8.5px] font-semibold"
          >
            {dataset.xLabel} ({dataset.xUnit}) · Sumbu Y ({dataset.yUnit})
          </text>

          {/* Titik Plot Pin Pasien */}
          {hasValidPoint && (
            <g>
              <line
                x1={px}
                y1={pad.top}
                x2={px}
                y2={height - pad.bottom}
                stroke="#0F766E"
                strokeWidth="1.1"
                strokeDasharray="3 2"
                opacity="0.65"
              />
              <line
                x1={pad.left}
                y1={py}
                x2={px}
                y2={py}
                stroke="#0F766E"
                strokeWidth="1.1"
                strokeDasharray="3 2"
                opacity="0.45"
              />
              <circle cx={px} cy={py} r="9" fill="#0F766E" opacity="0.2" />
              <circle cx={px} cy={py} r="4.8" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.8" />
            </g>
          )}
        </svg>

        {/* Legenda & Interpretasi Z-Score Otomatis */}
        <div className="px-2 pb-1 pt-2 border-t border-slate-100 space-y-1.5 text-[10.5px]">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-slate-600">
                <span className="w-2.5 h-0.5 bg-[#DC2626] inline-block" /> &plusmn;3 SD
              </span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <span className="w-2.5 h-0.5 bg-[#D97706] inline-block" /> -2 / +1 / +2 SD
              </span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <span className="w-2.5 h-0.5 bg-[#16A34A] inline-block" /> 0 SD
              </span>
            </div>
            {hasValidPoint && (
              <span className="font-mono font-bold text-slate-800 whitespace-nowrap">
                Pin: {patientX} {dataset.xUnit} / {patientY} {dataset.yUnit}
              </span>
            )}
          </div>

          <div
            className={`rounded-lg border px-2.5 py-1.5 font-bold text-[11px] flex items-center justify-between gap-2 ${interpretation.toneClass}`}
          >
            <span>Interpretasi {dataset.title.split(' ')[0]}:</span>
            <span className="whitespace-nowrap">{interpretation.label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
