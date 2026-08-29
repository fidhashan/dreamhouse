export function ProgressBar({
  percent,
  tone = 'auto',
  size = 'md',
}: {
  percent: number;
  tone?: 'auto' | 'green' | 'orange' | 'red' | 'blue';
  size?: 'sm' | 'md';
}) {
  const clamped = Math.max(0, Math.min(percent, 100));
  const resolvedTone =
    tone === 'auto' ? (percent >= 100 ? 'red' : percent >= 80 ? 'orange' : 'blue') : tone;

  const colors: Record<string, string> = {
    green: 'bg-emerald-500',
    orange: 'bg-amber-500',
    red: 'bg-rose-500',
    blue: 'bg-brand-500',
  };

  return (
    <div className={`w-full overflow-hidden rounded-full bg-slate-100 ${size === 'sm' ? 'h-1.5' : 'h-2.5'}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${colors[resolvedTone]}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
