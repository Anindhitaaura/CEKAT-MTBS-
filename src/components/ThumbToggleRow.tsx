interface ThumbToggleRowProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  tone?: 'danger' | 'teal';
}

export function ThumbToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
  tone = 'danger',
}: ThumbToggleRowProps) {
  const activeBox =
    tone === 'danger'
      ? 'bg-red-50/85 border-red-200'
      : 'bg-teal-50/85 border-teal-200';

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 min-h-[52px] ${
        checked ? activeBox : 'bg-white border-slate-200'
      }`}
    >
      <label htmlFor={id} className="flex-1 min-w-0 cursor-pointer select-none">
        <span
          className={`block text-[13px] font-semibold leading-snug ${
            checked
              ? tone === 'danger'
                ? 'text-red-950'
                : 'text-teal-950'
              : 'text-slate-800'
          }`}
        >
          {label}
        </span>
        {description && (
          <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">
            {description}
          </span>
        )}
      </label>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`text-[11px] font-bold uppercase tracking-wide w-9 text-right ${
            checked
              ? tone === 'danger'
                ? 'text-[#DC2626]'
                : 'text-[#0F766E]'
              : 'text-slate-400'
          }`}
        >
          {checked ? 'Ya' : 'Tidak'}
        </span>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={label}
          onClick={() => onChange(!checked)}
          className={`thumb-switch ${tone === 'teal' ? 'thumb-switch-teal' : ''}`}
        >
          <span className="thumb-switch-knob" />
        </button>
      </div>
    </div>
  );
}
