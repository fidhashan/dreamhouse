import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Building2, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { RequireProject } from '../components/layout/RequireProject';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { StageForm, type StageFormValues } from '../components/stages/StageForm';
import { stageService } from '../services/stageService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import type { ConstructionStage, Project } from '../types';

function StagesContent({ project }: { project: Project }) {
  const { showToast } = useToast();
  const [stages, setStages] = useState<ConstructionStage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ConstructionStage | null>(null);
  const [deleting, setDeleting] = useState<ConstructionStage | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = () => {
    setLoading(true);
    setError('');
    stageService
      .listByProject(project._id)
      .then(setStages)
      .catch((err) => setError(getErrorMessage(err, 'Failed to load stages')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const handleSubmit = async (values: StageFormValues) => {
    try {
      if (editing) {
        await stageService.update(editing._id, values);
        showToast('Stage updated successfully');
      } else {
        await stageService.create(project._id, { ...values, order: stages.length });
        showToast('Stage created successfully');
      }
      setModalOpen(false);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to save stage'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await stageService.remove(deleting._id);
      showToast('Stage deleted successfully');
      setDeleting(null);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete stage'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const markComplete = async (stage: ConstructionStage) => {
    try {
      await stageService.update(stage._id, { status: 'Completed', progress: 100 });
      showToast(`${stage.name} marked as completed`);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to update stage'), 'error');
    }
  };

  const moveStage = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= stages.length) return;
    const reordered = [...stages];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setStages(reordered);
    try {
      await Promise.all(reordered.map((stage, idx) => stageService.update(stage._id, { order: idx })));
    } catch {
      showToast('Failed to reorder stages', 'error');
      load();
    }
  };

  if (loading) return <LoadingState label="Loading stages..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Construction Stages"
        title="Stage-by-stage tracking"
        description={project.name}
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            Add Stage
          </Button>
        }
      />

      {stages.length === 0 ? (
        <EmptyState icon={<Building2 size={22} />} title="No stages yet" description="Add construction stages to start tracking stage-wise budgets." />
      ) : (
        <div className="flex flex-col gap-3">
          {stages.map((stage, index) => {
            const remaining = stage.estimatedBudget - stage.actualCost;
            const overBudget = stage.estimatedBudget > 0 && stage.actualCost > stage.estimatedBudget;
            return (
              <div key={stage._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col gap-0.5 pt-1">
                      <button
                        onClick={() => moveStage(index, -1)}
                        disabled={index === 0}
                        className="text-slate-300 hover:text-slate-600 disabled:opacity-30"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => moveStage(index, 1)}
                        disabled={index === stages.length - 1}
                        className="text-slate-300 hover:text-slate-600 disabled:opacity-30"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-base font-bold text-slate-800">
                          {index + 1}. {stage.name}
                        </strong>
                        <Badge tone={stage.status === 'Completed' ? 'green' : stage.status === 'Delayed' ? 'red' : stage.status === 'In Progress' ? 'blue' : 'slate'}>
                          {stage.status}
                        </Badge>
                        {overBudget && <Badge tone="red">Over budget</Badge>}
                      </div>
                      {stage.description && <p className="mt-1 text-sm text-slate-500">{stage.description}</p>}
                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(stage.startDate)} → {formatDate(stage.expectedEndDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-1.5">
                    {stage.status !== 'Completed' && (
                      <button onClick={() => markComplete(stage)} title="Mark as completed" className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600">
                        <CheckCircle2 size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setEditing(stage);
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => setDeleting(stage)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-400">Budget</span>
                    <strong className="block text-sm font-bold text-slate-800">{formatCurrency(stage.estimatedBudget)}</strong>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-400">Spent</span>
                    <strong className="block text-sm font-bold text-slate-800">{formatCurrency(stage.actualCost)}</strong>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-400">Remaining</span>
                    <strong className={`block text-sm font-bold ${remaining < 0 ? 'text-rose-600' : 'text-slate-800'}`}>{formatCurrency(remaining)}</strong>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-400">Progress</span>
                    <strong className="block text-sm font-bold text-slate-800">{stage.progress}%</strong>
                  </div>
                </div>
                <div className="mt-3">
                  <ProgressBar percent={stage.progress} tone={stage.status === 'Completed' ? 'green' : 'blue'} size="sm" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit stage' : 'Add construction stage'}>
        <StageForm
          defaultValues={
            editing
              ? {
                  name: editing.name,
                  description: editing.description,
                  estimatedBudget: editing.estimatedBudget,
                  progress: editing.progress,
                  status: editing.status,
                  startDate: editing.startDate?.slice(0, 10),
                  expectedEndDate: editing.expectedEndDate?.slice(0, 10),
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title={`Delete "${deleting?.name}"?`}
        description="Expenses linked to this stage will remain but lose their stage reference."
        confirmLabel="Delete stage"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

export default function StagesPage() {
  return <RequireProject>{(project) => <StagesContent project={project} />}</RequireProject>;
}
