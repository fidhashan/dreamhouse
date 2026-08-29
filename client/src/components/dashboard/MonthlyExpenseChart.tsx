import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_COLORS, CHART_INK } from '../../utils/chartColors';
import { formatCurrency } from '../../utils/format';
import { EmptyState } from '../ui/States';

export function MonthlyExpenseChart({ data }: { data: { month: string; total: number }[] }) {
  if (data.length === 0) {
    return <EmptyState title="No monthly data" description="Expenses will appear here once you start logging them." />;
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke={CHART_INK.grid} vertical={false} />
          <XAxis dataKey="month" tick={{ fill: CHART_INK.muted, fontSize: 12 }} axisLine={{ stroke: CHART_INK.axis }} tickLine={false} />
          <YAxis
            tick={{ fill: CHART_INK.muted, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={72}
            tickFormatter={(value) => formatCurrency(value)}
          />
          <Tooltip
            cursor={{ fill: '#f9f9f7' }}
            formatter={(value: any) => formatCurrency(Number(value))}
            contentStyle={{ borderRadius: 12, border: '1px solid #e1e0d9', fontSize: 13 }}
          />
          <Bar dataKey="total" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
