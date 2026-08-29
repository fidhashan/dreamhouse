import { useEffect, useMemo, useState } from 'react';
import { File, FileImage, FileText, Plus, Trash2 } from 'lucide-react';
import { RequireProject } from '../components/layout/RequireProject';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Table, type Column } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { SearchBar } from '../components/ui/SearchBar';
import { Input } from '../components/ui/Input';
import { documentService, fileUrl } from '../services/documentService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { formatDate } from '../utils/format';
import type { Project, ProjectDocument } from '../types';

function formatFileSize(bytes?: number) {
  if (!bytes || bytes <= 0) return '-';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const precision = unitIndex === 0 ? 0 : 1;
  return `${value.toFixed(precision)} ${units[unitIndex]}`;
}

function DocumentIcon({ type }: { type: string }) {
  if (type?.startsWith('image/')) return <FileImage size={16} className="text-brand-500" />;
  if (type === 'application/pdf') return <FileText size={16} className="text-brand-500" />;
  return <File size={16} className="text-brand-500" />;
}

function DocumentsContent({ project }: { project: Project }) {
  const { showToast } = useToast();
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [deleting, setDeleting] = useState<ProjectDocument | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = () => {
    setLoading(true);
    setError('');
    documentService
      .listByProject(project._id)
      .then(setDocuments)
      .catch((err) => setError(getErrorMessage(err, 'Failed to load documents')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const filtered = useMemo(() => {
    return documents.filter((doc) => doc.name.toLowerCase().includes(search.toLowerCase()));
  }, [documents, search]);

  const openUpload = () => {
    setUploadName('');
    setUploadFile(null);
    setModalOpen(true);
  };

  const handleUpload = async () => {
    if (!uploadFile) return;
    setUploading(true);
    try {
      await documentService.upload(project._id, uploadFile, uploadName || undefined);
      showToast('Document uploaded successfully');
      setModalOpen(false);
      setUploadFile(null);
      setUploadName('');
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to upload document'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await documentService.remove(deleting._id);
      showToast('Document deleted successfully');
      setDeleting(null);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete document'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns: Column<ProjectDocument>[] = [
    {
      header: '',
      render: (row) => <DocumentIcon type={row.type} />,
      className: 'w-10',
    },
    { header: 'Name', render: (row) => <span className="font-semibold text-slate-800">{row.name}</span> },
    { header: 'Size', render: (row) => formatFileSize(row.fileSize) },
    { header: 'Uploaded', render: (row) => formatDate(row.createdAt) },
    {
      header: '',
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          <a
            href={fileUrl(row.fileUrl)}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50"
          >
            View
          </a>
          <button onClick={() => setDeleting(row)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500">
            <Trash2 size={14} />
          </button>
        </div>
      ),
      className: 'text-right',
    },
  ];

  if (loading) return <LoadingState label="Loading documents..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Documents"
        title="Project documents"
        description={project.name}
        action={
          <Button onClick={openUpload}>
            <Plus size={16} />
            Upload Document
          </Button>
        }
      />

      <div className="w-full max-w-xs">
        <SearchBar value={search} onChange={setSearch} placeholder="Search documents..." />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-900/[0.02] sm:p-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText size={22} />}
            title="No documents found"
            description="Upload bills, receipts, agreements or drawings to keep everything in one place."
          />
        ) : (
          <Table columns={columns} rows={filtered} />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Upload document" size="sm">
        <div className="flex flex-col gap-4">
          <Input
            label="Document name"
            placeholder="e.g. Cement bill - March"
            value={uploadName}
            onChange={(event) => setUploadName(event.target.value)}
          />

          <label className="flex flex-col">
            <span className="mb-1.5 text-sm font-semibold text-slate-700">File</span>
            <input
              type="file"
              onChange={(event) => setUploadFile(event.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-700"
            />
          </label>

          <div className="mt-1 flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="button" className="flex-1" loading={uploading} disabled={!uploadFile} onClick={handleUpload}>
              Upload
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title={`Delete "${deleting?.name}"?`}
        description="This document will be permanently removed."
        confirmLabel="Delete document"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

export default function DocumentsPage() {
  return <RequireProject>{(project) => <DocumentsContent project={project} />}</RequireProject>;
}
