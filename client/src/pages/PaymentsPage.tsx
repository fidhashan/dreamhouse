import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Pencil, Plus, Trash2, Wallet } from 'lucide-react';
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
import { StatCard } from '../components/dashboard/StatCard';
import { PaymentForm, type PaymentFormValues } from '../components/payments/PaymentForm';
import { paymentService } from '../services/paymentService';
import { expenseService } from '../services/expenseService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import { PAYMENT_METHODS } from '../types';
import type { Expense, Payment, Project } from '../types';

function PaymentsContent({ project }: { project: Project }) {
  const { showToast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [deleting, setDeleting] = useState<Payment | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([paymentService.listByProject(project._id), expenseService.listByProject(project._id)])
      .then(([paymentList, expenseList]) => {
        setPayments(paymentList);
        setExpenses(expenseList);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load payments')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const stats = useMemo(() => {
    const totalPayments = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const paid = expenses.filter((expense) => expense.paymentStatus === 'Paid').reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const pending = expenses.filter((expense) => expense.paymentStatus === 'Pending').reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const partiallyPaid = expenses
      .filter((expense) => expense.paymentStatus === 'Partially Paid')
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    return { totalPayments, paid, pending, partiallyPaid };
  }, [payments, expenses]);

  const expenseTitle = (payment: Payment) => {
    if (!payment.expense) return '-';
    if (typeof payment.expense === 'string') return expenses.find((expense) => expense._id === payment.expense)?.title || '-';
    return payment.expense.title;
  };

  const filtered = useMemo(() => {
    return payments.filter((payment) => {
      const term = search.toLowerCase();
      const matchesSearch =
        !term ||
        (payment.referenceNumber || '').toLowerCase().includes(term) ||
        (payment.notes || '').toLowerCase().includes(term);
      const matchesMethod = !methodFilter || payment.paymentMethod === methodFilter;
      return matchesSearch && matchesMethod;
    });
  }, [payments, search, methodFilter]);

  const handleSubmit = async (values: PaymentFormValues) => {
    try {
      const payload = { ...values, expense: values.expense || undefined };
      if (editing) {
        await paymentService.update(editing._id, payload);
        showToast('Payment updated successfully');
      } else {
        await paymentService.create(project._id, payload);
        showToast('Payment recorded successfully');
      }
      setModalOpen(false);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to save payment'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await paymentService.remove(deleting._id);
      showToast('Payment deleted successfully');
      setDeleting(null);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete payment'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns: Column<Payment>[] = [
    { header: 'Date', render: (row) => formatDate(row.paymentDate) },
    { header: 'Amount', render: (row) => <span className="font-semibold">{formatCurrency(row.amount)}</span> },
    { header: 'Method', render: (row) => <Badge tone="slate">{row.paymentMethod}</Badge> },
    { header: 'Reference Number', render: (row) => row.referenceNumber || '-' },
    { header: 'Linked Expense', render: (row) => expenseTitle(row) },
    { header: 'Notes', render: (row) => <span className="line-clamp-1 max-w-[220px] text-slate-500">{row.notes || '-'}</span> },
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

  if (loading) return <LoadingState label="Loading payments..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Payments"
        title="Payment tracking"
        description={project.name}
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            Record Payment
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Payments" value={formatCurrency(stats.totalPayments)} tone="blue" icon={Wallet} />
        <StatCard label="Paid" value={formatCurrency(stats.paid)} tone="green" icon={CheckCircle2} />
        <StatCard label="Pending" value={formatCurrency(stats.pending)} tone="red" icon={AlertCircle} />
        <StatCard label="Partially Paid" value={formatCurrency(stats.partiallyPaid)} tone="orange" icon={Clock} />
      </div>

      <FilterBar>
        <div className="w-full max-w-xs">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by reference or notes..." />
        </div>
        <Select
          className="!w-auto"
          placeholder="All methods"
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          options={PAYMENT_METHODS.map((value) => ({ label: value, value }))}
        />
      </FilterBar>

      <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-900/[0.02] sm:p-4">
        {filtered.length === 0 ? (
          <EmptyState icon={<Wallet size={22} />} title="No payments found" description="Try adjusting filters or record a new payment." />
        ) : (
          <Table columns={columns} rows={filtered} />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit payment' : 'Record payment'} size="lg">
        <PaymentForm
          expenses={expenses}
          defaultValues={
            editing
              ? {
                  expense: typeof editing.expense === 'string' ? editing.expense : editing.expense?._id,
                  amount: editing.amount,
                  paymentDate: editing.paymentDate?.slice(0, 10),
                  paymentMethod: editing.paymentMethod,
                  referenceNumber: editing.referenceNumber,
                  notes: editing.notes,
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete this payment?"
        description="This payment will be permanently removed."
        confirmLabel="Delete payment"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

export default function PaymentsPage() {
  return <RequireProject>{(project) => <PaymentsContent project={project} />}</RequireProject>;
}
