import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderPlus } from 'lucide-react';
import { useProjects } from '../../context/ProjectContext';
import { EmptyState, LoadingState } from '../ui/States';
import { Button } from '../ui/Button';
import type { Project } from '../../types';

export function RequireProject({ children }: { children: (project: Project) => ReactNode }) {
  const { selectedProject, loading } = useProjects();
  const navigate = useNavigate();

  if (loading) return <LoadingState label="Loading your project..." />;

  if (!selectedProject) {
    return (
      <EmptyState
        icon={<FolderPlus size={22} />}
        title="No project selected"
        description="Create your first house construction project to start tracking budgets, stages and expenses."
        action={
          <Button className="mt-2" onClick={() => navigate('/projects')}>
            Create a project
          </Button>
        }
      />
    );
  }

  return <>{children(selectedProject)}</>;
}
