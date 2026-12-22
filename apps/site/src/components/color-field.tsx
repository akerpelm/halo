import { useId } from 'react';

type ColorFieldProps = { label: string; value: string; onChange: (value: string) => void };

export function ColorField({ label, value, onChange }: ColorFieldProps) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-label text-ink-soft">
        {label}
      </label>
      <input id={id} type="color" value={value} onChange={(event) => onChange(event.target.value)} className="h-9 w-full cursor-pointer rounded-lg bg-transparent pointer-coarse:h-11" />
    </div>
  );
}
