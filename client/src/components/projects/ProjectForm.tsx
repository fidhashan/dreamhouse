import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Textarea, Select } from '../ui/Input';
import { Button } from '../ui/Button';

const schema = z.object({
  name: z.string().min(2, 'Project name is required'),
  location: z.string().optional(),
  estimatedBudget: z.coerce.number().positive('Budget must be greater than 0'),
  startDate: z.string().optional(),
  expectedCompletionDate: z.string().optional(),
  status: z.enum(['Planning', 'In Progress', 'On Hold', 'Completed']),
  description: z.string().optional(),
});

export type ProjectFormValues = z.infer<typeof schema>;

export function ProjectForm({
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save project',
}: {
  defaultValues?: Partial<ProjectFormValues>;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, ProjectFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'Planning', ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input label="Project name" placeholder="My Dream House" required {...register('name')} error={errors.name?.message} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Location" placeholder="Thrissur" {...register('location')} error={errors.location?.message} />
        <Input
          label="Estimated budget (₹)"
          type="number"
          step="1"
          placeholder="3000000"
          required
          {...register('estimatedBudget')}
          error={errors.estimatedBudget?.message}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Start date" type="date" {...register('startDate')} error={errors.startDate?.message} />
        <Input
          label="Expected completion"
          type="date"
          {...register('expectedCompletionDate')}
          error={errors.expectedCompletionDate?.message}
        />
      </div>
      <Select
        label="Status"
        {...register('status')}
        options={[
          { label: 'Planning', value: 'Planning' },
          { label: 'In Progress', value: 'In Progress' },
          { label: 'On Hold', value: 'On Hold' },
          { label: 'Completed', value: 'Completed' },
        ]}
      />
      <Textarea label="Description" placeholder="Notes about this project" {...register('description')} error={errors.description?.message} />

      <div className="mt-1 flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
