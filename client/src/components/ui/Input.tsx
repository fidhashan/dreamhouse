import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react';

interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

const baseFieldClasses =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100';

function FieldLabel({ label, required, error }: { label?: string; required?: boolean; error?: string }) {
  if (!label) return null;
  return (
    <span className="mb-1.5 flex items-center justify-between text-sm font-semibold text-slate-700">
      <span>
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </span>
      {error && <span className="text-xs font-medium text-rose-500">{error}</span>}
    </span>
  );
}

export const Input = forwardRef<HTMLInputElement, FieldWrapperProps & InputHTMLAttributes<HTMLInputElement>>(
  ({ label, error, hint, required, className = '', ...rest }, ref) => (
    <label className="flex flex-col">
      <FieldLabel label={label} required={required} error={error} />
      <input
        ref={ref}
        className={`${baseFieldClasses} ${error ? 'border-rose-300' : 'border-slate-200'} ${className}`}
        {...rest}
      />
      {hint && !error && <span className="mt-1 text-xs text-slate-400">{hint}</span>}
    </label>
  ),
);
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, FieldWrapperProps & TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ label, error, hint, required, className = '', rows = 3, ...rest }, ref) => (
    <label className="flex flex-col">
      <FieldLabel label={label} required={required} error={error} />
      <textarea
        ref={ref}
        rows={rows}
        className={`${baseFieldClasses} resize-y ${error ? 'border-rose-300' : 'border-slate-200'} ${className}`}
        {...rest}
      />
      {hint && !error && <span className="mt-1 text-xs text-slate-400">{hint}</span>}
    </label>
  ),
);
Textarea.displayName = 'Textarea';

interface SelectProps extends FieldWrapperProps, SelectHTMLAttributes<HTMLSelectElement> {
  options: { label: string; value: string }[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, required, options, placeholder, className = '', ...rest }, ref) => (
    <label className="flex flex-col">
      <FieldLabel label={label} required={required} error={error} />
      <select
        ref={ref}
        className={`${baseFieldClasses} ${error ? 'border-rose-300' : 'border-slate-200'} ${className}`}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && !error && <span className="mt-1 text-xs text-slate-400">{hint}</span>}
    </label>
  ),
);
Select.displayName = 'Select';
