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

const schema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Invalid email'),
    phone: z.string().optional(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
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
      await registerUser(values);
      navigate('/');
    } catch (error) {
      setFormError(getErrorMessage(error, 'Registration failed'));
    }
  };

  return (
    <AuthLayout eyebrow="Get started" title="Create your account" subtitle="Set up DreamHouse to plan and track your home construction.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="Full name" placeholder="Enter your name" required {...register('name')} error={errors.name?.message} />
        <Input label="Email" type="email" placeholder="you@example.com" required {...register('email')} error={errors.email?.message} />
        <Input label="Phone" placeholder="Phone number" {...register('phone')} error={errors.phone?.message} />
        <Input label="Password" type="password" placeholder="At least 6 characters" required {...register('password')} error={errors.password?.message} />
        <Input
          label="Confirm password"
          type="password"
          placeholder="Re-enter password"
          required
          {...register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />

        {formError && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{formError}</div>}

        <Button type="submit" loading={isSubmitting} className="mt-1 w-full">
          Create account
        </Button>

        <p className="text-center text-sm text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
