import { Link } from 'react-router-dom';
import type { ConstructionStage } from '../../types';
import { ProgressBar } from '../ui/ProgressBar';
import { EmptyState } from '../ui/States';

export function StageProgressList({ stages }: { stages: ConstructionStage[] }) {
  const active = stages.filter((stage) => stage.status !== 'Not Started' || stage.actualCost > 0).slice(0, 8);
  const list = active.length > 0 ? active : stages.slice(0, 8);

  if (list.length === 0) {
    return <EmptyState title="No stages yet" description="Stages are created automatically with every new project." />;
  }

  return (
    <ul className="space-y-4">
      {list.map((stage) => (
        <li key={stage._id}>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-700">{stage.name}</span>
            <span className="text-slate-400">{stage.progress}%</span>
          </div>
          <ProgressBar percent={stage.progress} tone={stage.status === 'Completed' ? 'green' : 'auto'} size="sm" />
        </li>
      ))}
      <Link to="/stages" className="block pt-1 text-center text-sm font-semibold text-brand-600 hover:text-brand-700">
        View all stages
      </Link>
    </ul>
  );
}
