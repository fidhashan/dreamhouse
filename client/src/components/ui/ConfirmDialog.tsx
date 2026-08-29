import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  loading?: boolean;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  loading,
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} title="" size="sm">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className={`flex h-12 w-12 items-center justify-center rounded-full ${danger ? 'bg-rose-50 text-rose-500' : 'bg-brand-50 text-brand-600'}`}>
          <AlertTriangle size={22} />
        </div>
        <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        {description && <p className="text-sm text-slate-500">{description}</p>}
        <div className="mt-2 flex w-full gap-3">
          <Button variant="outline" className="flex-1" onClick={onCancel} type="button">
            Cancel
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} className="flex-1" onClick={onConfirm} loading={loading} type="button">
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
