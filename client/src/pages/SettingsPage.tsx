import { useState } from 'react';
import { Bell, IndianRupee, LogOut, Mail, Phone, User as UserIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const PREF_KEY = 'dreamhouse_notify_prefs';

interface NotifyPrefs {
  budgetAlerts: boolean;
  paymentReminders: boolean;
  stageUpdates: boolean;
}

const DEFAULT_PREFS: NotifyPrefs = { budgetAlerts: true, paymentReminders: true, stageUpdates: true };

function loadPrefs(): NotifyPrefs {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<NotifyPrefs>) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [prefs, setPrefs] = useState<NotifyPrefs>(loadPrefs);

  const togglePref = (key: keyof NotifyPrefs) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(PREF_KEY, JSON.stringify(next));
      return next;
    });
  };

  const prefRows: { key: keyof ReturnType<typeof loadPrefs>; label: string; description: string }[] = [
    { key: 'budgetAlerts', label: 'Budget alerts', description: 'Notify when a stage or project budget is exceeded' },
    { key: 'paymentReminders', label: 'Payment reminders', description: 'Notify about pending and partially paid expenses' },
    { key: 'stageUpdates', label: 'Stage updates', description: 'Notify when a construction stage is completed' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Settings" title="Account & preferences" description="Manage your DreamHouse account and notification preferences." />

      <Card>
        <CardHeader title="Account Information" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-2xl font-black text-brand-600">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2 text-sm">
              <UserIcon size={15} className="text-slate-400" />
              <span className="font-medium text-slate-700">{user?.name}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail size={15} className="text-slate-400" />
              <span className="font-medium text-slate-700">{user?.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Phone size={15} className="text-slate-400" />
              <span className="font-medium text-slate-700">{user?.phone || 'Not added'}</span>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Preferences" />
        <div className="flex items-center justify-between border-b border-slate-50 py-3">
          <div className="flex items-center gap-3">
            <IndianRupee size={16} className="text-slate-400" />
            <div>
              <p className="text-sm font-semibold text-slate-700">Currency</p>
              <p className="text-xs text-slate-400">All amounts are displayed in Indian Rupees</p>
            </div>
          </div>
          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600">INR (₹)</span>
        </div>

        {prefRows.map((row) => (
          <div key={row.key} className="flex items-center justify-between border-b border-slate-50 py-3 last:border-0">
            <div className="flex items-center gap-3">
              <Bell size={16} className="text-slate-400" />
              <div>
                <p className="text-sm font-semibold text-slate-700">{row.label}</p>
                <p className="text-xs text-slate-400">{row.description}</p>
              </div>
            </div>
            <button
              onClick={() => togglePref(row.key)}
              className={`relative h-6 w-11 rounded-full transition-colors ${prefs[row.key] ? 'bg-brand-500' : 'bg-slate-200'}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${prefs[row.key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        ))}
      </Card>

      <Card>
        <CardHeader title="Session" />
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Sign out of DreamHouse on this device.</p>
          <Button variant="danger" onClick={logout}>
            <LogOut size={16} />
            Logout
          </Button>
        </div>
      </Card>
    </div>
  );
}
