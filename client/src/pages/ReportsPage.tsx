import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Download, IndianRupee, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { RequireProject } from '../components/layout/RequireProject';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ErrorState, LoadingState } from '../components/ui/States';
import { StatCard } from '../components/dashboard/StatCard';
import { ExpenseBreakdownChart } from '../components/dashboard/ExpenseBreakdownChart';
import { MonthlyExpenseChart } from '../components/dashboard/MonthlyExpenseChart';
import { dashboardService } from '../services/dashboardService';
import { expenseService } from '../services/expenseService';
import { stageService } from '../services/stageService';
import { vendorService } from '../services/vendorService';
import { formatCurrency, monthLabel } from '../utils/format';
import { downloadCsv } from '../utils/csv';
import { getErrorMessage } from '../services/api';
import type { ConstructionStage, DashboardData, Expense, Project, Vendor } from '../types';

function ReportsContent({ project }: { project: Project }) {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stages, setStages] = useState<ConstructionStage[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([
      dashboardService.get(project._id),
      expenseService.listByProject(project._id),
      stageService.listByProject(project._id),
      vendorService.listByProject(project._id),
    ])
      .then(([dashboardData, expenseList, stageList, vendorList]) => {
        setDashboard(dashboardData);
        setExpenses(expenseList);
        setStages(stageList);
        setVendors(vendorList);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load reports')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const categoryData = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.forEach((expense) => totals.set(expense.category, (totals.get(expense.category) || 0) + Number(expense.amount || 0)));
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const monthlyData = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.forEach((expense) => totals.set(monthLabel(expense.date), (totals.get(monthLabel(expense.date)) || 0) + Number(expense.amount || 0)));
    return Array.from(totals.entries()).map(([month, total]) => ({ month, total }));
  }, [expenses]);

  const vendorReport = useMemo(() => {
    return vendors
      .map((vendor) => {
        const vendorExpenses = expenses.filter((expense) => (typeof expense.vendor === 'string' ? expense.vendor : expense.vendor?._id) === vendor._id);
        const total = vendorExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
        const paid = vendorExpenses.filter((e) => e.paymentStatus === 'Paid').reduce((sum, e) => sum + Number(e.amount || 0), 0);
        return { vendor, total, paid, pending: total - paid, count: vendorExpenses.length };
      })
      .filter((row) => row.count > 0)
      .sort((a, b) => b.total - a.total);
  }, [vendors, expenses]);

  const exportOverall = () => {
    if (!dashboard) return;
    downloadCsv(`${project.name}-overall-report.csv`, [
      { Metric: 'Total Budget', Value: dashboard.totalBudget },
      { Metric: 'Total Spent', Value: dashboard.totalSpent },
      { Metric: 'Remaining', Value: dashboard.remainingBudget },
      { Metric: 'Pending Payments', Value: dashboard.pending },
    ]);
  };

  const exportStages = () => {
    downloadCsv(
      `${project.name}-stage-report.csv`,
      stages.map((stage) => ({
        Stage: stage.name,
        Budget: stage.estimatedBudget,
        Spent: stage.actualCost,
        Remaining: stage.estimatedBudget - stage.actualCost,
        'Variance %': stage.estimatedBudget ? (((stage.actualCost - stage.estimatedBudget) / stage.estimatedBudget) * 100).toFixed(1) : '0',
      })),
    );
  };

  const exportCategory = () => {
    downloadCsv(
      `${project.name}-category-report.csv`,
      categoryData.map((item) => ({ Category: item.name, Amount: item.value })),
    );
  };

  const exportMonthly = () => {
    downloadCsv(
      `${project.name}-monthly-report.csv`,
      monthlyData.map((item) => ({ Month: item.month, Total: item.total })),
    );
  };

  const exportVendors = () => {
    downloadCsv(
      `${project.name}-vendor-report.csv`,
      vendorReport.map((row) => ({ Vendor: row.vendor.name, Category: row.vendor.category, Total: row.total, Paid: row.paid, Pending: row.pending })),
    );
  };

  if (loading) return <LoadingState label="Building reports..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!dashboard) return null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Reports"
        title="Financial reports"
        description={project.name}
        action={
          <Button variant="outline" onClick={exportOverall}>
            <Download size={16} />
            Export Overview CSV
          </Button>
        }
      />

      <Card>
        <CardHeader title="Overall Financial Report" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Budget" value={formatCurrency(dashboard.totalBudget)} tone="blue" icon={Wallet} />
          <StatCard label="Total Spent" value={formatCurrency(dashboard.totalSpent)} tone="orange" icon={TrendingUp} />
          <StatCard label="Remaining" value={formatCurrency(dashboard.remainingBudget)} tone="green" icon={TrendingDown} />
          <StatCard label="Pending" value={formatCurrency(dashboard.pending)} tone="red" icon={IndianRupee} />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Stage-wise Report"
          subtitle="Budget vs actual cost per construction stage"
          action={
            <Button size="sm" variant="ghost" onClick={exportStages}>
              <Download size={14} />
              Export
            </Button>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                <th className="pb-2">Stage</th>
                <th className="pb-2 text-right">Budget</th>
                <th className="pb-2 text-right">Spent</th>
                <th className="pb-2 text-right">Remaining</th>
                <th className="pb-2 text-right">Variance</th>
              </tr>
            </thead>
            <tbody>
              {stages.map((stage) => {
                const remaining = stage.estimatedBudget - stage.actualCost;
                const overBudget = stage.estimatedBudget > 0 && stage.actualCost > stage.estimatedBudget;
                return (
                  <tr key={stage._id} className="border-t border-slate-50">
                    <td className="py-2.5 font-medium text-slate-700">
                      {stage.name}
                      {overBudget && (
                        <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                          <AlertTriangle size={12} /> Over budget
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right">{formatCurrency(stage.estimatedBudget)}</td>
                    <td className="py-2.5 text-right">{formatCurrency(stage.actualCost)}</td>
                    <td className={`py-2.5 text-right font-semibold ${remaining < 0 ? 'text-rose-600' : 'text-slate-700'}`}>{formatCurrency(remaining)}</td>
                    <td className={`py-2.5 text-right font-semibold ${overBudget ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {stage.estimatedBudget ? (((stage.actualCost - stage.estimatedBudget) / stage.estimatedBudget) * 100).toFixed(1) : '0.0'}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Category-wise Report"
            action={
              <Button size="sm" variant="ghost" onClick={exportCategory}>
                <Download size={14} />
                Export
              </Button>
            }
          />
          <ExpenseBreakdownChart data={categoryData} />
        </Card>

        <Card>
          <CardHeader
            title="Monthly Report"
            action={
              <Button size="sm" variant="ghost" onClick={exportMonthly}>
                <Download size={14} />
                Export
              </Button>
            }
          />
          <MonthlyExpenseChart data={monthlyData} />
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Vendor Report"
          subtitle="Spending grouped by vendor"
          action={
            <Button size="sm" variant="ghost" onClick={exportVendors}>
              <Download size={14} />
              Export
            </Button>
          }
        />
        {vendorReport.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">No vendor spending recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="pb-2">Vendor</th>
                  <th className="pb-2">Category</th>
                  <th className="pb-2 text-right">Total</th>
                  <th className="pb-2 text-right">Paid</th>
                  <th className="pb-2 text-right">Pending</th>
                </tr>
              </thead>
              <tbody>
                {vendorReport.map((row) => (
                  <tr key={row.vendor._id} className="border-t border-slate-50">
                    <td className="py-2.5 font-medium text-slate-700">{row.vendor.name}</td>
                    <td className="py-2.5">
                      <Badge tone="slate">{row.vendor.category}</Badge>
                    </td>
                    <td className="py-2.5 text-right font-semibold">{formatCurrency(row.total)}</td>
                    <td className="py-2.5 text-right text-emerald-600">{formatCurrency(row.paid)}</td>
                    <td className="py-2.5 text-right text-rose-600">{formatCurrency(row.pending)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function ReportsPage() {
  return <RequireProject>{(project) => <ReportsContent project={project} />}</RequireProject>;
}
