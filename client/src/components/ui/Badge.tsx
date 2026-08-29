type Tone = 'green' | 'orange' | 'red' | 'blue' | 'slate' | 'purple';

const toneClasses: Record<Tone, string> = {
  green: 'bg-emerald-50 text-emerald-700',
  orange: 'bg-amber-50 text-amber-700',
  red: 'bg-rose-50 text-rose-700',
  blue: 'bg-brand-50 text-brand-700',
  slate: 'bg-slate-100 text-slate-600',
  purple: 'bg-violet-50 text-violet-700',
};

const statusTone: Record<string, Tone> = {
  Paid: 'green',
  Completed: 'green',
  'In Progress': 'blue',
  'Partially Paid': 'orange',
  'On Hold': 'orange',
  Delayed: 'red',
  Pending: 'red',
  Planning: 'slate',
  'Not Started': 'slate',
};

export function Badge({ children, tone }: { children: string; tone?: Tone }) {
  const resolvedTone = tone ?? statusTone[children] ?? 'slate';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${toneClasses[resolvedTone]}`}>
      {children}
    </span>
  );
}
