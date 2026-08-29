import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, Plus } from 'lucide-react';
import { useProjects } from '../../context/ProjectContext';
import { Badge } from '../ui/Badge';

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { projects, selectedProject, selectProject } = useProjects();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
      <button onClick={onMenuClick} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden">
        <Menu size={20} />
      </button>

      <div className="relative">
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span className="max-w-[160px] truncate sm:max-w-[280px]">{selectedProject?.name || 'Select a project'}</span>
          {selectedProject && <Badge tone="blue">{selectedProject.status}</Badge>}
          <ChevronDown size={16} className="text-slate-400" />
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute left-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              {projects.length === 0 && <p className="px-3 py-2 text-sm text-slate-400">No projects yet</p>}
              {projects.map((project) => (
                <button
                  key={project._id}
                  onClick={() => {
                    selectProject(project._id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50 ${
                    project._id === selectedProject?._id ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-700'
                  }`}
                >
                  <span className="truncate">{project.name}</span>
                  <Badge tone="slate">{project.status}</Badge>
                </button>
              ))}
              <button
                onClick={() => {
                  setOpen(false);
                  navigate('/projects');
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2 pt-2.5 text-sm font-semibold text-brand-600 hover:bg-brand-50"
              >
                <Plus size={15} />
                Manage projects
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
