import type { LucideIcon } from 'lucide-react';

type Tone = 'blue' | 'orange' | 'green' | 'red';

const toneClasses: Record<Tone, string> = {
  blue: 'border-l-brand-500 text-brand-600 bg-brand-50',
  orange: 'border-l-amber-500 text-amber-600 bg-amber-50',
  green: 'border-l-emerald-500 text-emerald-600 bg-emerald-50',
  red: 'border-l-rose-500 text-rose-600 bg-rose-50',
};

export function StatCard({ label, value, tone, icon: Icon }: { label: string; value: string; tone: Tone; icon: LucideIcon }) {
  return (
    <div className={`rounded-2xl border border-slate-200 border-l-4 bg-white p-5 shadow-sm shadow-slate-900/[0.02] ${toneClasses[tone].split(' ')[0]}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${toneClasses[tone].split(' ').slice(1).join(' ')}`}>
          <Icon size={16} />
        </div>
      </div>
      <strong className="mt-3 block text-2xl font-extrabold text-slate-900">{value}</strong>
    </div>
  );
}
