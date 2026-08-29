import { Mail, MapPin, Phone } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { Table, type Column } from '../ui/Table';
import { EmptyState } from '../ui/States';
import { formatCurrency, formatDate } from '../../utils/format';
import type { Expense, Vendor } from '../../types';

function matchesVendor(expense: Expense, vendorId: string) {
  return (typeof expense.vendor === 'string' ? expense.vendor : expense.vendor?._id) === vendorId;
}

export function VendorDetailModal({
  open,
  onClose,
  vendor,
  expenses,
}: {
  open: boolean;
  onClose: () => void;
  vendor: Vendor | null;
  expenses: Expense[];
}) {
  if (!vendor) return null;

  const vendorExpenses = expenses.filter((expense) => matchesVendor(expense, vendor._id));
  const totalExpenses = vendorExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalPaid = vendorExpenses
    .filter((expense) => expense.paymentStatus === 'Paid')
    .reduce((sum, expense) => sum + expense.amount, 0);
  const pendingAmount = vendorExpenses
    .filter((expense) => expense.paymentStatus !== 'Paid')
    .reduce((sum, expense) => sum + expense.amount, 0);

  const columns: Column<Expense>[] = [
    { header: 'Date', render: (row) => formatDate(row.date) },
    { header: 'Title', render: (row) => <span className="font-semibold text-slate-800">{row.title}</span> },
    { header: 'Category', render: (row) => row.category },
    { header: 'Amount', render: (row) => <span className="font-semibold">{formatCurrency(row.amount)}</span> },
    { header: 'Status', render: (row) => <Badge>{row.paymentStatus}</Badge> },
  ];

  return (
    <Modal open={open} onClose={onClose} title={vendor.name} description={vendor.company} size="lg">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">{vendor.category}</Badge>
          </div>
          <div className="flex flex-col gap-1.5 text-sm text-slate-600">
            {vendor.phone && (
              <span className="flex items-center gap-2">
                <Phone size={14} className="text-slate-400" /> {vendor.phone}
              </span>
            )}
            {vendor.email && (
              <span className="flex items-center gap-2">
                <Mail size={14} className="text-slate-400" /> {vendor.email}
              </span>
            )}
            {vendor.address && (
              <span className="flex items-center gap-2">
                <MapPin size={14} className="text-slate-400" /> {vendor.address}
              </span>
            )}
            {vendor.notes && <span className="mt-1 text-xs text-slate-400">{vendor.notes}</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.02]">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Total Expenses</span>
            <strong className="mt-1 block text-xl font-extrabold text-slate-900">{formatCurrency(totalExpenses)}</strong>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.02]">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Total Paid</span>
            <strong className="mt-1 block text-xl font-extrabold text-emerald-600">{formatCurrency(totalPaid)}</strong>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.02]">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Pending Amount</span>
            <strong className="mt-1 block text-xl font-extrabold text-rose-600">{formatCurrency(pendingAmount)}</strong>
          </div>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold text-slate-700">Expense History</h4>
          {vendorExpenses.length === 0 ? (
            <EmptyState title="No expenses yet" description="Expenses recorded against this vendor will show up here." />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-900/[0.02] sm:p-4">
              <Table columns={columns} rows={vendorExpenses} />
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
