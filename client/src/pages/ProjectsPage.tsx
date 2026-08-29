import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Plus, Trash2, Pencil, FolderKanban } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/States';
import { ProjectForm, type ProjectFormValues } from '../components/projects/ProjectForm';
import { useProjects } from '../context/ProjectContext';
import { useToast } from '../context/ToastContext';
import { projectService } from '../services/projectService';
import { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import type { Project } from '../types';

export default function ProjectsPage() {
  const { projects, refreshProjects, selectProject, selectedProject } = useProjects();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setModalOpen(true);
  };

  const handleSubmit = async (values: ProjectFormValues) => {
    try {
      if (editing) {
        await projectService.update(editing._id, values);
        showToast('Project updated successfully');
      } else {
        const created = await projectService.create(values);
        showToast('Project created successfully');
        selectProject(created._id);
      }
      await refreshProjects();
      setModalOpen(false);
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to save project'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await projectService.remove(deleting._id);
      showToast('Project deleted successfully');
      await refreshProjects();
      setDeleting(null);
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete project'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Projects"
        title="Your house projects"
        description="Manage every house construction project you're tracking."
        action={
          <Button onClick={openCreate}>
            <Plus size={16} />
            New Project
          </Button>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={22} />}
          title="No projects yet"
          description="Create your first project to start planning your dream house budget."
          action={
            <Button className="mt-2" onClick={openCreate}>
              <Plus size={16} />
              Create project
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            return (
              <div
                key={project._id}
                className={`flex flex-col gap-3 rounded-2xl border bg-white p-5 shadow-sm shadow-slate-900/[0.02] transition-colors ${
                  selectedProject?._id === project._id ? 'border-brand-300 ring-2 ring-brand-100' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <Badge>{project.status}</Badge>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(project)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleting(project)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <button className="text-left" onClick={() => navigate(`/projects/${project._id}`)}>
                  <strong className="block text-lg font-bold text-slate-800">{project.name}</strong>
                  {project.location && (
                    <span className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
                      <MapPin size={13} /> {project.location}
                    </span>
                  )}
                </button>

                <strong className="text-xl font-extrabold text-slate-900">{formatCurrency(project.estimatedBudget)}</strong>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Start {formatDate(project.startDate)}</span>
                  <span>Due {formatDate(project.expectedCompletionDate)}</span>
                </div>

                <div className="mt-1 flex gap-2">
                  <Button
                    size="sm"
                    variant={selectedProject?._id === project._id ? 'secondary' : 'outline'}
                    className="flex-1"
                    onClick={() => selectProject(project._id)}
                  >
                    {selectedProject?._id === project._id ? 'Selected' : 'Select'}
                  </Button>
                  <Button size="sm" variant="ghost" className="flex-1" onClick={() => navigate(`/projects/${project._id}`)}>
                    View details
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit project' : 'Create new project'} size="lg">
        <ProjectForm
          submitLabel={editing ? 'Save changes' : 'Create project'}
          defaultValues={
            editing
              ? {
                  name: editing.name,
                  location: editing.location,
                  estimatedBudget: editing.estimatedBudget,
                  startDate: editing.startDate?.slice(0, 10),
                  expectedCompletionDate: editing.expectedCompletionDate?.slice(0, 10),
                  status: editing.status,
                  description: editing.description,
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
        description="This will permanently remove the project along with all its stages, expenses, materials, labor and documents."
        confirmLabel="Delete project"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
