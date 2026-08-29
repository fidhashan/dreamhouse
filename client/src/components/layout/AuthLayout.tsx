import type { ReactNode } from 'react';
import { Home } from 'lucide-react';

export function AuthLayout({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-slate-50 to-brand-100 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/60 bg-white/90 p-8 shadow-2xl shadow-brand-900/5 backdrop-blur">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white">
            <Home size={22} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-500">{eyebrow}</span>
            <h1 className="text-xl font-extrabold text-slate-900">DreamHouse</h1>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}

        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
