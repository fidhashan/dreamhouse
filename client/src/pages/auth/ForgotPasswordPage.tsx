import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { authService } from '../../services/authService';
import { getErrorMessage } from '../../services/api';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email'),
});

type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setFormError('');
    try {
      await authService.forgotPassword(values.email);
      setSent(true);
    } catch (error) {
      setFormError(getErrorMessage(error, 'Something went wrong'));
    }
  };

  return (
    <AuthLayout eyebrow="Account recovery" title="Reset your password" subtitle="Enter your email and we'll send you reset instructions.">
      {sent ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <CheckCircle2 size={36} className="text-emerald-500" />
          <p className="text-sm font-medium text-slate-600">
            If an account exists for that email, reset instructions are on the way.
          </p>
          <Link to="/login" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            Back to login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input label="Email" type="email" placeholder="you@example.com" required {...register('email')} error={errors.email?.message} />

          {formError && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{formError}</div>}

          <Button type="submit" loading={isSubmitting} className="mt-1 w-full">
            Send reset instructions
          </Button>

          <p className="text-center text-sm text-slate-500">
            Remembered it?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
