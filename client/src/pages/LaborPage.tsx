import { useEffect, useMemo, useState } from 'react';
import { Hammer, Pencil, Plus, Trash2 } from 'lucide-react';
import { RequireProject } from '../components/layout/RequireProject';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Table, type Column } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { SearchBar, FilterBar } from '../components/ui/SearchBar';
import { Select } from '../components/ui/Input';
import { LaborForm, type LaborFormValues } from '../components/labor/LaborForm';
import { laborService } from '../services/laborService';
import { stageService } from '../services/stageService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/format';
import type { ConstructionStage, Labor, Project } from '../types';

const LABOR_PAYMENT_STATUSES = ['Paid', 'Partially Paid', 'Pending'] as const;
type LaborPaymentStatus = (typeof LABOR_PAYMENT_STATUSES)[number];

function laborStatus(labor: Labor): LaborPaymentStatus {
  if (labor.pendingAmount <= 0) return 'Paid';
  if (labor.paidAmount > 0) return 'Partially Paid';
  return 'Pending';
}

const statusTone: Record<LaborPaymentStatus, 'green' | 'orange' | 'red'> = {
  Paid: 'green',
  'Partially Paid': 'orange',
  Pending: 'red',
};

function LaborContent({ project }: { project: Project }) {
  const { showToast } = useToast();
  const [laborRecords, setLaborRecords] = useState<Labor[]>([]);
  const [stages, setStages] = useState<ConstructionStage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Labor | null>(null);
  const [deleting, setDeleting] = useState<Labor | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([laborService.listByProject(project._id), stageService.listByProject(project._id)])
      .then(([laborList, stageList]) => {
        setLaborRecords(laborList);
        setStages(stageList);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load labor records')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const filtered = useMemo(() => {
    return laborRecords.filter((labor) => {
      const query = search.toLowerCase();
      const matchesSearch = labor.workerName.toLowerCase().includes(query) || labor.role.toLowerCase().includes(query);
      const matchesStage = !stageFilter || (typeof labor.stage === 'string' ? labor.stage : labor.stage?._id) === stageFilter;
      const matchesStatus = !statusFilter || laborStatus(labor) === statusFilter;
      return matchesSearch && matchesStage && matchesStatus;
    });
  }, [laborRecords, search, stageFilter, statusFilter]);

  const stageName = (labor: Labor) => {
    if (!labor.stage) return '-';
    if (typeof labor.stage === 'string') return stages.find((stage) => stage._id === labor.stage)?.name || '-';
    return labor.stage.name;
  };

  const handleSubmit = async (values: LaborFormValues) => {
    try {
      const payload = { ...values, stage: values.stage || undefined };
      if (editing) {
        await laborService.update(editing._id, payload);
        showToast('Labor record updated successfully');
      } else {
        await laborService.create(project._id, payload);
        showToast('Labor record created successfully');
      }
      setModalOpen(false);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to save labor record'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await laborService.remove(deleting._id);
      showToast('Labor record deleted successfully');
      setDeleting(null);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete labor record'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns: Column<Labor>[] = [
    {
      header: 'Worker',
      render: (row) => (
        <div>
          <strong className="font-semibold text-slate-800">{row.workerName}</strong>
          <br />
          <span className="text-xs text-slate-400">{row.role}</span>
        </div>
      ),
    },
    { header: 'Stage', render: (row) => stageName(row) },
    { header: 'Daily Rate', render: (row) => formatCurrency(row.dailyRate) },
    { header: 'Days', render: (row) => row.daysWorked },
    { header: 'Total', render: (row) => <span className="font-semibold">{formatCurrency(row.totalAmount)}</span> },
    { header: 'Paid', render: (row) => formatCurrency(row.paidAmount) },
    {
      header: 'Pending',
      render: (row) => (
        <span className={row.pendingAmount > 0 ? 'font-semibold text-rose-600' : ''}>{formatCurrency(row.pendingAmount)}</span>
      ),
    },
    { header: 'Status', render: (row) => <Badge tone={statusTone[laborStatus(row)]}>{laborStatus(row)}</Badge> },
    {
      header: '',
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          <button
            onClick={() => {
              setEditing(row);
              setModalOpen(true);
            }}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <Pencil size={14} />
          </button>
          <button onClick={() => setDeleting(row)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500">
            <Trash2 size={14} />
          </button>
        </div>
      ),
      className: 'text-right',
    },
  ];

  if (loading) return <LoadingState label="Loading labor records..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Labor"
        title="Construction workers"
        description={project.name}
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            Add Worker
          </Button>
        }
      />

      <FilterBar>
        <div className="w-full max-w-xs">
          <SearchBar value={search} onChange={setSearch} placeholder="Search workers..." />
        </div>
        <Select
          className="!w-auto"
          placeholder="All stages"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          options={stages.map((stage) => ({ label: stage.name, value: stage._id }))}
        />
        <Select
          className="!w-auto"
          placeholder="All statuses"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={LABOR_PAYMENT_STATUSES.map((value) => ({ label: value, value }))}
        />
      </FilterBar>

      <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-900/[0.02] sm:p-4">
        {filtered.length === 0 ? (
          <EmptyState icon={<Hammer size={22} />} title="No labor records found" description="Try adjusting filters or add a new worker." />
        ) : (
          <Table columns={columns} rows={filtered} />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit labor record' : 'Add labor record'} size="lg">
        <LaborForm
          stages={stages}
          defaultValues={
            editing
              ? {
                  workerName: editing.workerName,
                  role: editing.role,
                  phone: editing.phone,
                  stage: typeof editing.stage === 'string' ? editing.stage : editing.stage?._id,
                  dailyRate: editing.dailyRate,
                  daysWorked: editing.daysWorked,
                  paidAmount: editing.paidAmount,
                  startDate: editing.startDate?.slice(0, 10),
                  endDate: editing.endDate?.slice(0, 10),
                  notes: editing.notes,
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title={`Delete "${deleting?.workerName}"?`}
        description="This labor record will be permanently removed."
        confirmLabel="Delete record"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

export default function LaborPage() {
  return <RequireProject>{(project) => <LaborContent project={project} />}</RequireProject>;
}
