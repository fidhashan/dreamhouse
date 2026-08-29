import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/api';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setFormError('');
    try {
      await login(values.email, values.password);
      navigate('/');
    } catch (error) {
      setFormError(getErrorMessage(error, 'Invalid email or password'));
    }
  };

  return (
    <AuthLayout eyebrow="Welcome back" title="Login to your account" subtitle="Track your house construction budget and expenses.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="Email" type="email" placeholder="you@example.com" required {...register('email')} error={errors.email?.message} />
        <Input label="Password" type="password" placeholder="Enter your password" required {...register('password')} error={errors.password?.message} />

        <div className="-mt-1 text-right">
          <Link to="/forgot-password" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            Forgot password?
          </Link>
        </div>

        {formError && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{formError}</div>}

        <Button type="submit" loading={isSubmitting} className="mt-1 w-full">
          Login
        </Button>

        <p className="text-center text-sm text-slate-500">
          New here?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
