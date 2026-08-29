import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CHART_COLORS } from '../../utils/chartColors';
import { formatCurrency } from '../../utils/format';
import { EmptyState } from '../ui/States';

export function ExpenseBreakdownChart({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return <EmptyState title="No expenses yet" description="Add expenses to see the category breakdown." />;
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="h-[220px] w-full sm:w-1/2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="#fcfcfb" strokeWidth={2}>
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: any) => formatCurrency(Number(value))} contentStyle={{ borderRadius: 12, border: '1px solid #e1e0d9', fontSize: 13 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="flex-1 space-y-2.5">
        {data.map((entry, index) => (
          <li key={entry.name} className="flex items-center justify-between gap-3 border-b border-slate-50 pb-2 text-sm last:border-0">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CHART_COLORS[index % CHART_COLORS.length] }} />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-800">
              {formatCurrency(entry.value)} <span className="font-normal text-slate-400">({((entry.value / total) * 100).toFixed(0)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
