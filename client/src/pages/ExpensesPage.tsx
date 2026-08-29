import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, ReceiptText, Trash2 } from 'lucide-react';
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
import { ExpenseForm, type ExpenseFormValues } from '../components/expenses/ExpenseForm';
import { expenseService } from '../services/expenseService';
import { stageService } from '../services/stageService';
import { vendorService } from '../services/vendorService';
import { documentService } from '../services/documentService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import { EXPENSE_CATEGORIES, PAYMENT_STATUSES } from '../types';
import type { ConstructionStage, Expense, Project, Vendor } from '../types';

function ExpensesContent({ project }: { project: Project }) {
  const { showToast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stages, setStages] = useState<ConstructionStage[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([expenseService.listByProject(project._id), stageService.listByProject(project._id), vendorService.listByProject(project._id)])
      .then(([expenseList, stageList, vendorList]) => {
        setExpenses(expenseList);
        setStages(stageList);
        setVendors(vendorList);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load expenses')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const filtered = useMemo(() => {
    return expenses.filter((expense) => {
      const matchesSearch = expense.title.toLowerCase().includes(search.toLowerCase());
      const matchesStage = !stageFilter || (typeof expense.stage === 'string' ? expense.stage : expense.stage?._id) === stageFilter;
      const matchesCategory = !categoryFilter || expense.category === categoryFilter;
      const matchesStatus = !statusFilter || expense.paymentStatus === statusFilter;
      return matchesSearch && matchesStage && matchesCategory && matchesStatus;
    });
  }, [expenses, search, stageFilter, categoryFilter, statusFilter]);

  const stageName = (expense: Expense) => {
    if (!expense.stage) return '-';
    if (typeof expense.stage === 'string') return stages.find((stage) => stage._id === expense.stage)?.name || '-';
    return expense.stage.name;
  };

  const vendorName = (expense: Expense) => {
    if (!expense.vendor) return '-';
    if (typeof expense.vendor === 'string') return vendors.find((vendor) => vendor._id === expense.vendor)?.name || '-';
    return expense.vendor.name;
  };

  const handleSubmit = async (values: ExpenseFormValues) => {
    try {
      const payload = { ...values, stage: values.stage || undefined, vendor: values.vendor || undefined };
      let saved: Expense;
      if (editing) {
        saved = await expenseService.update(editing._id, payload);
        showToast('Expense updated successfully');
      } else {
        saved = await expenseService.create(project._id, payload);
        showToast('Expense created successfully');
      }

      if (pendingFile) {
        const document = await documentService.upload(project._id, pendingFile, `Receipt - ${values.title}`);
        await expenseService.update(saved._id, { receipt: document.fileUrl } as Partial<Expense>);
      }

      setModalOpen(false);
      setPendingFile(null);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to save expense'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await expenseService.remove(deleting._id);
      showToast('Expense deleted successfully');
      setDeleting(null);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete expense'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns: Column<Expense>[] = [
    { header: 'Date', render: (row) => formatDate(row.date) },
    { header: 'Title', render: (row) => <span className="font-semibold text-slate-800">{row.title}</span> },
    { header: 'Stage', render: (row) => stageName(row) },
    { header: 'Category', render: (row) => row.category },
    { header: 'Vendor', render: (row) => vendorName(row) },
    { header: 'Amount', render: (row) => <span className="font-semibold">{formatCurrency(row.amount)}</span> },
    { header: 'Status', render: (row) => <Badge>{row.paymentStatus}</Badge> },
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

  if (loading) return <LoadingState label="Loading expenses..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Expenses"
        title="Construction expenses"
        description={project.name}
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setPendingFile(null);
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            Add Expense
          </Button>
        }
      />

      <FilterBar>
        <div className="w-full max-w-xs">
          <SearchBar value={search} onChange={setSearch} placeholder="Search expenses..." />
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
          placeholder="All categories"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={EXPENSE_CATEGORIES.map((value) => ({ label: value, value }))}
        />
        <Select
          className="!w-auto"
          placeholder="All statuses"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={PAYMENT_STATUSES.map((value) => ({ label: value, value }))}
        />
      </FilterBar>

      <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-900/[0.02] sm:p-4">
        {filtered.length === 0 ? (
          <EmptyState icon={<ReceiptText size={22} />} title="No expenses found" description="Try adjusting filters or add a new expense." />
        ) : (
          <Table columns={columns} rows={filtered} />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit expense' : 'Add expense'} size="lg">
        <ExpenseForm
          stages={stages}
          vendors={vendors}
          defaultValues={
            editing
              ? {
                  title: editing.title,
                  amount: editing.amount,
                  date: editing.date?.slice(0, 10),
                  stage: typeof editing.stage === 'string' ? editing.stage : editing.stage?._id,
                  category: editing.category,
                  vendor: typeof editing.vendor === 'string' ? editing.vendor : editing.vendor?._id,
                  paymentMethod: editing.paymentMethod,
                  paymentStatus: editing.paymentStatus,
                  description: editing.description,
                  notes: editing.notes,
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          onFileSelect={setPendingFile}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title={`Delete "${deleting?.title}"?`}
        description="This expense will be permanently removed."
        confirmLabel="Delete expense"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

export default function ExpensesPage() {
  return <RequireProject>{(project) => <ExpensesContent project={project} />}</RequireProject>;
}
