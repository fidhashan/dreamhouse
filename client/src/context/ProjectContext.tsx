import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { projectService } from '../services/projectService';
import { useAuth } from './AuthContext';
import type { Project } from '../types';

const SELECTED_KEY = 'dreamhouse_selected_project';

interface ProjectContextValue {
  projects: Project[];
  selectedProject: Project | null;
  loading: boolean;
  selectProject: (id: string) => void;
  refreshProjects: () => Promise<Project[]>;
}

const ProjectContext = createContext<ProjectContextValue | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(() => localStorage.getItem(SELECTED_KEY));
  const [loading, setLoading] = useState(true);

  const refreshProjects = useCallback(async () => {
    const list = await projectService.list();
    setProjects(list);
    return list;
  }, []);

  useEffect(() => {
    if (!user) {
      setProjects([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    refreshProjects()
      .then((list) => {
        setSelectedId((current) => {
          if (current && list.some((project) => project._id === current)) return current;
          return list[0]?._id ?? null;
        });
      })
      .finally(() => setLoading(false));
  }, [user, refreshProjects]);

  const selectProject = useCallback((id: string) => {
    setSelectedId(id);
    localStorage.setItem(SELECTED_KEY, id);
  }, []);

  const selectedProject = projects.find((project) => project._id === selectedId) ?? null;

  return (
    <ProjectContext.Provider value={{ projects, selectedProject, loading, selectProject, refreshProjects }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProjects must be used within ProjectProvider');
  return ctx;
}
