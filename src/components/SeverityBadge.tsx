import type { SeverityLevel } from '../types/mtbs';

interface SeverityBadgeProps {
  severity: SeverityLevel;
  size?: 'sm' | 'md';
  customLabel?: string;
}

const LABELS: Record<SeverityLevel, string> = {
  merah: 'MERAH · Rujuk Segera',
  kuning: 'KUNING · Tatalaksana Puskesmas',
  hijau: 'HIJAU · Rawat Rumah / Stabil',
};

const STYLES: Record<SeverityLevel, string> = {
  merah: 'bg-[#DC2626] text-white border-[#B91C1C]',
  kuning: 'bg-[#D97706] text-white border-[#B45309]',
  hijau: 'bg-[#16A34A] text-white border-[#15803D]',
};

export function SeverityBadge({ severity, size = 'md', customLabel }: SeverityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border font-bold tracking-tight whitespace-nowrap shrink-0 ${
        STYLES[severity]
      } ${size === 'sm' ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]'}`}
    >
      {customLabel ?? LABELS[severity]}
    </span>
  );
}
