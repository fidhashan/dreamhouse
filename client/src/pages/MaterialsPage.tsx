import { useEffect, useMemo, useState } from 'react';
import { Package, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { MaterialForm, type MaterialFormValues } from '../components/materials/MaterialForm';
import { materialService } from '../services/materialService';
import { stageService } from '../services/stageService';
import { vendorService } from '../services/vendorService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import type { ConstructionStage, Material, Project, Vendor } from '../types';

function MaterialsContent({ project }: { project: Project }) {
  const { showToast } = useToast();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [stages, setStages] = useState<ConstructionStage[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [deleting, setDeleting] = useState<Material | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([materialService.listByProject(project._id), stageService.listByProject(project._id), vendorService.listByProject(project._id)])
      .then(([materialList, stageList, vendorList]) => {
        setMaterials(materialList);
        setStages(stageList);
        setVendors(vendorList);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load materials')))
      .finally(() => setLoading(false));
  };

  useEffect(load, [project._id]);

  const categoryOptions = useMemo(() => {
    const distinct = Array.from(new Set(materials.map((material) => material.category).filter(Boolean)));
    return distinct.map((value) => ({ label: value, value }));
  }, [materials]);

  const filtered = useMemo(() => {
    return materials.filter((material) => {
      const matchesSearch = material.materialName.toLowerCase().includes(search.toLowerCase());
      const matchesStage = !stageFilter || (typeof material.stage === 'string' ? material.stage : material.stage?._id) === stageFilter;
      const matchesCategory = !categoryFilter || material.category === categoryFilter;
      return matchesSearch && matchesStage && matchesCategory;
    });
  }, [materials, search, stageFilter, categoryFilter]);

  const stageName = (material: Material) => {
    if (!material.stage) return '-';
    if (typeof material.stage === 'string') return stages.find((stage) => stage._id === material.stage)?.name || '-';
    return material.stage.name;
  };

  const vendorName = (material: Material) => {
    if (!material.vendor) return '-';
    if (typeof material.vendor === 'string') return vendors.find((vendor) => vendor._id === material.vendor)?.name || '-';
    return material.vendor.name;
  };

  const handleSubmit = async (values: MaterialFormValues) => {
    try {
      const payload = { ...values, stage: values.stage || undefined, vendor: values.vendor || undefined };
      if (editing) {
        await materialService.update(editing._id, payload);
        showToast('Material updated successfully');
      } else {
        await materialService.create(project._id, payload);
        showToast('Material created successfully');
      }
      setModalOpen(false);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to save material'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await materialService.remove(deleting._id);
      showToast('Material deleted successfully');
      setDeleting(null);
      load();
    } catch (error) {
      showToast(getErrorMessage(error, 'Failed to delete material'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns: Column<Material>[] = [
    { header: 'Material', render: (row) => <span className="font-semibold text-slate-800">{row.materialName}</span> },
    { header: 'Category', render: (row) => row.category },
    { header: 'Quantity', render: (row) => `${row.quantity} ${row.unit}` },
    { header: 'Unit Price', render: (row) => formatCurrency(row.pricePerUnit) },
    { header: 'Total', render: (row) => <span className="font-semibold">{formatCurrency(row.totalCost)}</span> },
    { header: 'Stage', render: (row) => stageName(row) },
    { header: 'Vendor', render: (row) => vendorName(row) },
    { header: 'Date', render: (row) => formatDate(row.purchaseDate) },
    { header: 'Payment Status', render: (row) => <Badge>{row.paymentStatus}</Badge> },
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

  if (loading) return <LoadingState label="Loading materials..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Materials"
        title="Construction material purchases"
        description={project.name}
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            Add Material
          </Button>
        }
      />

      <FilterBar>
        <div className="w-full max-w-xs">
          <SearchBar value={search} onChange={setSearch} placeholder="Search materials..." />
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
          options={categoryOptions}
        />
      </FilterBar>

      <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-900/[0.02] sm:p-4">
        {filtered.length === 0 ? (
          <EmptyState icon={<Package size={22} />} title="No materials found" description="Try adjusting filters or add a new material." />
        ) : (
          <Table columns={columns} rows={filtered} />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit material' : 'Add material'} size="lg">
        <MaterialForm
          stages={stages}
          vendors={vendors}
          defaultValues={
            editing
              ? {
                  materialName: editing.materialName,
                  category: editing.category,
                  quantity: editing.quantity,
                  unit: editing.unit,
                  pricePerUnit: editing.pricePerUnit,
                  purchaseDate: editing.purchaseDate?.slice(0, 10),
                  stage: typeof editing.stage === 'string' ? editing.stage : editing.stage?._id,
                  vendor: typeof editing.vendor === 'string' ? editing.vendor : editing.vendor?._id,
                  paymentStatus: editing.paymentStatus,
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
        title={`Delete "${deleting?.materialName}"?`}
        description="This material entry will be permanently removed."
        confirmLabel="Delete material"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

export default function MaterialsPage() {
  return <RequireProject>{(project) => <MaterialsContent project={project} />}</RequireProject>;
}
