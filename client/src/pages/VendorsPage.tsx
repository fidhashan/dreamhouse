import { useEffect, useMemo, useState } from 'react';
import { Mail, Pencil, Phone, Plus, Trash2, Users } from 'lucide-react';
import { RequireProject } from '../components/layout/RequireProject';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { SearchBar, FilterBar } from '../components/ui/SearchBar';
import { Select } from '../components/ui/Input';
import { VendorForm, type VendorFormValues } from '../components/vendors/VendorForm';
import { VendorDetailModal } from '../components/vendors/VendorDetailModal';
import { vendorService } from '../services/vendorService';
import { expenseService } from '../services/expenseService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/format';
import { VENDOR_CATEGORIES } from '../types';
import type { Expense, Project, Vendor } from '../types';

function matchesVendor(expense: Expense, vendorId: string) {
  return (typeof expense.vendor === 'string' ? expense.vendor : expense.vendor?._id) === vendorId;
}

function VendorsContent({ project }: { project: Project }) {
  const { showToast } = useToast();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vendor | null>(null);
  const [deleting, setDeleting] = useState<Vendor | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [viewing, setViewing] = useState<Vendor | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([vendorService.listByProject(project._id), expenseService.listByProject(project._id)])
      .then(([vendorList, expenseList]) => {
        setVendors(vendorList);
        setExpenses(expenseList);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load vendors')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const filtered = useMemo(() => {
    return vendors.filter((vendor) => {
      const term = search.toLowerCase();
      const matchesSearch =
        !term || vendor.name.toLowerCase().includes(term) || (vendor.company ?? '').toLowerCase().includes(term);
      const matchesCategory = !categoryFilter || vendor.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [vendors, search, categoryFilter]);

  const vendorTotal = (vendor: Vendor) =>
    expenses.filter((expense) => matchesVendor(expense, vendor._id)).reduce((sum, expense) => sum + expense.amount, 0);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (vendor: Vendor) => {
    setEditing(vendor);
    setModalOpen(true);
  };

  const handleSubmit = async (values: VendorFormValues) => {
    try {
      if (editing) {
        await vendorService.update(editing._id, values);
        showToast('Vendor updated successfully');
      } else {
        await vendorService.create(project._id, values);
        showToast('Vendor created successfully');
      }
      setModalOpen(false);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to save vendor'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await vendorService.remove(deleting._id);
      showToast('Vendor deleted successfully');
      setDeleting(null);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete vendor'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) return <LoadingState label="Loading vendors..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Vendors"
        title="Suppliers & contractors"
        description={project.name}
        action={
          <Button onClick={openCreate}>
            <Plus size={16} />
            Add Vendor
          </Button>
        }
      />

      <FilterBar>
        <div className="w-full max-w-xs">
          <SearchBar value={search} onChange={setSearch} placeholder="Search vendors..." />
        </div>
        <Select
          className="!w-auto"
          placeholder="All categories"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={VENDOR_CATEGORIES.map((value) => ({ label: value, value }))}
        />
      </FilterBar>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={22} />}
          title="No vendors found"
          description={vendors.length === 0 ? 'Add your first supplier or contractor to start tracking them.' : 'Try adjusting your search or filters.'}
          action={
            vendors.length === 0 ? (
              <Button className="mt-2" onClick={openCreate}>
                <Plus size={16} />
                Add vendor
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((vendor) => (
            <div
              key={vendor._id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02]"
            >
              <div className="flex items-start justify-between gap-2">
                <Badge tone="blue">{vendor.category}</Badge>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(vendor)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleting(vendor)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <button className="text-left" onClick={() => setViewing(vendor)}>
                <strong className="block text-lg font-bold text-slate-800">{vendor.name}</strong>
                {vendor.company && <span className="mt-0.5 block text-sm text-slate-500">{vendor.company}</span>}
              </button>

              <div className="flex flex-col gap-1 text-xs text-slate-400">
                {vendor.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone size={12} /> {vendor.phone}
                  </span>
                )}
                {vendor.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail size={12} /> {vendor.email}
                  </span>
                )}
              </div>

              <strong className="text-sm font-semibold text-slate-700">Total: {formatCurrency(vendorTotal(vendor))}</strong>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit vendor' : 'Add vendor'} size="lg">
        <VendorForm
          submitLabel={editing ? 'Save changes' : 'Add vendor'}
          defaultValues={
            editing
              ? {
                  name: editing.name,
                  company: editing.company,
                  phone: editing.phone,
                  email: editing.email,
                  address: editing.address,
                  category: editing.category,
                  notes: editing.notes,
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <VendorDetailModal open={!!viewing} onClose={() => setViewing(null)} vendor={viewing} expenses={expenses} />

      <ConfirmDialog
        open={!!deleting}
        title={`Delete "${deleting?.name}"?`}
        description="This vendor will be permanently removed."
        confirmLabel="Delete vendor"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

export default function VendorsPage() {
  return <RequireProject>{(project) => <VendorsContent project={project} />}</RequireProject>;
}
