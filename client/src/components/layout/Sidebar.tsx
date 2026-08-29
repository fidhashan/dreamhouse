import { NavLink } from 'react-router-dom';
import {
  Building2,
  FolderKanban,
  Hammer,
  LayoutDashboard,
  LogOut,
  Package,
  ReceiptText,
  Settings,
  TrendingUp,
  Users,
  Wallet,
  FileText,
  Home,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const menu = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/' },
  { label: 'Projects', icon: FolderKanban, to: '/projects' },
  { label: 'Construction Stages', icon: Building2, to: '/stages' },
  { label: 'Expenses', icon: ReceiptText, to: '/expenses' },
  { label: 'Materials', icon: Package, to: '/materials' },
  { label: 'Labor', icon: Hammer, to: '/labor' },
  { label: 'Vendors', icon: Users, to: '/vendors' },
  { label: 'Payments', icon: Wallet, to: '/payments' },
  { label: 'Documents', icon: FileText, to: '/documents' },
  { label: 'Reports', icon: TrendingUp, to: '/reports' },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-slate-950 px-4 py-6 text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-lg font-black">
              <Home size={20} />
            </div>
            <div>
              <strong className="block text-lg font-extrabold leading-tight">DreamHouse</strong>
              <small className="text-xs text-slate-400">Construction Finance</small>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {menu.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <item.icon size={17} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Settings size={17} />
            Settings
          </NavLink>

          <div className="mt-2 flex items-center justify-between rounded-xl bg-white/5 px-3 py-3">
            <div className="min-w-0">
              <strong className="block truncate text-sm">{user?.name || 'Homeowner'}</strong>
              <small className="block truncate text-xs text-slate-400">{user?.email}</small>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
