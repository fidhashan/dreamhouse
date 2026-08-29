import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Building2,
  FileText,
  Hammer,
  MapPin,
  Package,
  ReceiptText,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { LoadingState, ErrorState } from '../components/ui/States';
import { useProjects } from '../context/ProjectContext';
import { dashboardService } from '../services/dashboardService';
import { formatCurrency, formatDate } from '../utils/format';
import { getErrorMessage } from '../services/api';
import type { DashboardData } from '../types';

const tabs = [
  { label: 'Stages', icon: Building2, to: '/stages' },
  { label: 'Expenses', icon: ReceiptText, to: '/expenses' },
  { label: 'Materials', icon: Package, to: '/materials' },
  { label: 'Labor', icon: Hammer, to: '/labor' },
  { label: 'Vendors', icon: Users, to: '/vendors' },
  { label: 'Payments', icon: Wallet, to: '/payments' },
  { label: 'Documents', icon: FileText, to: '/documents' },
  { label: 'Reports', icon: TrendingUp, to: '/reports' },
];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects, selectProject, loading: projectsLoading } = useProjects();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const project = projects.find((item) => item._id === id);

  useEffect(() => {
    if (id) selectProject(id);
  }, [id, selectProject]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    dashboardService
      .get(id)
      .then(setDashboard)
      .catch((err) => setError(getErrorMessage(err, 'Failed to load project overview')))
      .finally(() => setLoading(false));
  }, [id]);

  if (projectsLoading || loading) return <LoadingState label="Loading project..." />;
  if (!project) return <ErrorState message="Project not found" onRetry={() => navigate('/projects')} />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Project Overview"
        title={project.name}
        description={project.location ? `${project.location}` : undefined}
        action={<Badge tone="blue">{project.status}</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <span className="text-xs font-semibold uppercase text-slate-400">Estimated Budget</span>
          <strong className="mt-1 block text-xl font-extrabold text-slate-900">{formatCurrency(project.estimatedBudget)}</strong>
        </Card>
        <Card>
          <span className="text-xs font-semibold uppercase text-slate-400">Total Spent</span>
          <strong className="mt-1 block text-xl font-extrabold text-slate-900">{formatCurrency(dashboard?.totalSpent)}</strong>
        </Card>
        <Card>
          <span className="text-xs font-semibold uppercase text-slate-400">Start Date</span>
          <strong className="mt-1 flex items-center gap-1.5 text-lg font-bold text-slate-900">{formatDate(project.startDate)}</strong>
        </Card>
        <Card>
          <span className="text-xs font-semibold uppercase text-slate-400">Expected Completion</span>
          <strong className="mt-1 flex items-center gap-1.5 text-lg font-bold text-slate-900">{formatDate(project.expectedCompletionDate)}</strong>
        </Card>
      </div>

      <Card>
        <CardHeader title="Budget Progress" />
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline gap-2">
            <strong className="text-xl font-extrabold text-slate-900">{formatCurrency(dashboard?.totalSpent)}</strong>
            <span className="text-sm text-slate-400">/ {formatCurrency(project.estimatedBudget)}</span>
          </div>
          <ProgressBar percent={dashboard?.expensePercentage ?? 0} />
          <span className="text-sm font-medium text-slate-500">{(dashboard?.expensePercentage ?? 0).toFixed(1)}% used</span>
        </div>
      </Card>

      {project.description && (
        <Card>
          <CardHeader title="About this project" />
          <p className="text-sm leading-relaxed text-slate-600">{project.description}</p>
          {project.location && (
            <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin size={14} /> {project.location}
            </p>
          )}
        </Card>
      )}

      <Card>
        <CardHeader title="Manage this project" subtitle="Jump into any module — all scoped to this project" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => navigate(tab.to)}
              className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 px-4 py-5 text-center text-sm font-semibold text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              <tab.icon size={20} />
              {tab.label}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
