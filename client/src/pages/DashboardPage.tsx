import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, IndianRupee, PlusCircle, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { RequireProject } from '../components/layout/RequireProject';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Badge } from '../components/ui/Badge';
import { LoadingState, ErrorState } from '../components/ui/States';
import { StatCard } from '../components/dashboard/StatCard';
import { ExpenseBreakdownChart } from '../components/dashboard/ExpenseBreakdownChart';
import { MonthlyExpenseChart } from '../components/dashboard/MonthlyExpenseChart';
import { StageProgressList } from '../components/dashboard/StageProgressList';
import { dashboardService } from '../services/dashboardService';
import { expenseService } from '../services/expenseService';
import { formatCurrency, formatDate, monthLabel } from '../utils/format';
import { getErrorMessage } from '../services/api';
import type { DashboardData, Expense, Project } from '../types';

function DashboardContent({ project }: { project: Project }) {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([dashboardService.get(project._id), expenseService.listByProject(project._id)])
      .then(([dashboardData, expenseList]) => {
        setDashboard(dashboardData);
        setExpenses(expenseList);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const categoryData = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.forEach((expense) => {
      totals.set(expense.category, (totals.get(expense.category) || 0) + Number(expense.amount || 0));
    });
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const monthlyData = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.forEach((expense) => {
      const label = monthLabel(expense.date);
      totals.set(label, (totals.get(label) || 0) + Number(expense.amount || 0));
    });
    return Array.from(totals.entries())
      .map(([month, total]) => ({ month, total }))
      .slice(-12);
  }, [expenses]);

  const currentStage = useMemo(() => {
    if (!dashboard) return null;
    return dashboard.stages.find((stage) => stage.status === 'In Progress') || dashboard.stages.find((stage) => stage.progress > 0 && stage.progress < 100);
  }, [dashboard]);

  const alerts = useMemo(() => {
    const items: { message: string; tone: 'red' | 'orange' }[] = [];
    if (!dashboard) return items;
    dashboard.stages.forEach((stage) => {
      if (stage.estimatedBudget > 0 && stage.actualCost > stage.estimatedBudget) {
        items.push({ message: `${stage.name} exceeded budget by ${formatCurrency(stage.actualCost - stage.estimatedBudget)}`, tone: 'red' });
      }
    });
    if (dashboard.pending > 0) {
      items.push({ message: `${formatCurrency(dashboard.pending)} in payments are pending`, tone: 'orange' });
    }
    if (dashboard.expensePercentage >= 90) {
      items.push({ message: 'Project budget is almost exhausted', tone: 'red' });
    }
    return items;
  }, [dashboard]);

  if (loading) return <LoadingState label="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!dashboard) return null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description={`${project.name}${project.location ? ` · ${project.location}` : ''}`}
        action={
          <Button onClick={() => navigate('/expenses')}>
            <PlusCircle size={16} />
            Add Expense
          </Button>
        }
      />

      {alerts.length > 0 && (
        <div className="flex flex-col gap-2">
          {alerts.map((alert, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                alert.tone === 'red' ? 'border-rose-100 bg-rose-50 text-rose-700' : 'border-amber-100 bg-amber-50 text-amber-700'
              }`}
            >
              <AlertTriangle size={16} />
              {alert.message}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Project Budget" value={formatCurrency(dashboard.totalBudget)} tone="blue" icon={Wallet} />
        <StatCard label="Total Spent" value={formatCurrency(dashboard.totalSpent)} tone="orange" icon={TrendingUp} />
        <StatCard label="Remaining Budget" value={formatCurrency(dashboard.remainingBudget)} tone="green" icon={TrendingDown} />
        <StatCard label="Pending Payments" value={formatCurrency(dashboard.pending)} tone="red" icon={IndianRupee} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Budget Progress" />
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline gap-2">
              <strong className="text-2xl font-extrabold text-slate-900">{formatCurrency(dashboard.totalSpent)}</strong>
              <span className="text-sm text-slate-400">/ {formatCurrency(dashboard.totalBudget)}</span>
            </div>
            <ProgressBar percent={dashboard.expensePercentage} />
            <span className="text-sm font-medium text-slate-500">{dashboard.expensePercentage.toFixed(1)}% used</span>
          </div>
        </Card>

        <Card>
          <CardHeader title="Current Construction Stage" />
          {currentStage ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <strong className="text-lg font-bold text-slate-800">{currentStage.name}</strong>
                <Badge tone="blue">{currentStage.status}</Badge>
              </div>
              <ProgressBar percent={currentStage.progress} />
              <span className="text-sm font-medium text-slate-500">Progress {currentStage.progress}%</span>
            </div>
          ) : (
            <p className="text-sm text-slate-400">No stage is currently in progress.</p>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Monthly Expenses" subtitle="Spending trend across months" />
          <MonthlyExpenseChart data={monthlyData} />
        </Card>

        <Card>
          <CardHeader title="Expense Breakdown" subtitle="Spending by category" />
          <ExpenseBreakdownChart data={categoryData} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Recent Expenses" action={<Button variant="ghost" size="sm" onClick={() => navigate('/expenses')}>View all</Button>} />
          {dashboard.recentExpenses.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No expenses recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Description</th>
                    <th className="pb-2">Category</th>
                    <th className="pb-2 text-right">Amount</th>
                    <th className="pb-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.recentExpenses.map((expense) => (
                    <tr key={expense._id} className="border-t border-slate-50">
                      <td className="py-2.5 text-slate-500">{formatDate(expense.date)}</td>
                      <td className="py-2.5 font-medium text-slate-700">{expense.title}</td>
                      <td className="py-2.5 text-slate-500">{expense.category}</td>
                      <td className="py-2.5 text-right font-semibold text-slate-800">{formatCurrency(expense.amount)}</td>
                      <td className="py-2.5 text-right">
                        <Badge>{expense.paymentStatus}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Construction Progress" />
          <StageProgressList stages={dashboard.stages} />
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return <RequireProject>{(project) => <DashboardContent project={project} />}</RequireProject>;
}
