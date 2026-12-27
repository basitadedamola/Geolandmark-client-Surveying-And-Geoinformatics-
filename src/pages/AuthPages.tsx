import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useForm, type FieldValues, type Path, type UseFormSetError } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { ApiError } from '../api/client';
import { Alert } from '../components/ui/Feedback';
import { Field } from '../components/ui/Field';
import { Logo, LogoMark } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useAuth } from '../features/auth/authContext';
import { isDesktop } from '../lib/runtime';

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
              <ArrowLeft className="size-4" /> Home
            </Link>
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <svg className="absolute inset-0 h-full w-full opacity-30" aria-hidden="true">
          <defs>
            <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M48 0H0V48" fill="none" stroke="#009FBD" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <path d="M120 520 260 380l150 60 120-150 170 90 140-120" fill="none" stroke="#865DFF" strokeWidth="2" />
          <path d="M80 640 230 470l170 70 140-160 160 80 180-130" fill="none" stroke="#009FBD" strokeWidth="1.5" />
          <polygon points="300,250 420,220 470,320 340,360" fill="#009FBD" fillOpacity="0.25" stroke="#009FBD" strokeWidth="2" />
          <polygon points="470,320 600,300 620,410 500,430" fill="#865DFF" fillOpacity="0.25" stroke="#865DFF" strokeWidth="2" />
        </svg>
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <LogoMark className="mb-8 h-16 w-auto" />
          <p className="eyebrow mb-3 text-brand-300">Ife Central LGA · Osun State</p>
          <p className="max-w-md text-3xl leading-tight font-bold">
            Accurate land records start with the surveyor who measured the ground.
          </p>
          <p className="mt-4 max-w-md text-sm text-white/60">
            Surveyor accounts are reviewed by a registry administrator before they can add or change parcels.
          </p>
        </div>
      </div>
    </div>
  );
}

function applyFieldErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>) {
  if (error instanceof ApiError) {
    for (const [field, message] of Object.entries(error.fields)) {
      setError(field as Path<T>, { message });
    }
  }
}

function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? 'text' : 'password'} className="input pr-10" />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink"
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

export function LoginPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  if (user) return <Navigate to={from} replace />;

  const submit = form.handleSubmit(async (values) => {
    setError('');
    try {
      await signIn(values.email, values.password);
      navigate(from, { replace: true });
    } catch (caught) {
      applyFieldErrors(caught, form.setError);
      setError((caught as Error).message);
    }
  });

  return (
    <AuthShell title="Sign in" subtitle="Sign in to record and manage parcels.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email" error={form.formState.errors.email?.message}>
          <input className="input" type="email" autoComplete="email" autoFocus {...form.register('email')} />
        </Field>
        <Field label="Password" error={form.formState.errors.password?.message}>
          <PasswordInput autoComplete="current-password" {...form.register('password')} />
        </Field>
        {error && <Alert tone="error">{error}</Alert>}
        <button type="submit" className="btn-primary w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New surveyor? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Request access</Link>
      </p>
      {isDesktop && (
        <p className="mt-3 text-center text-xs text-muted">
          Connecting to the wrong server? <Link to="/settings" className="font-medium text-brand-600 hover:underline">Change server</Link>
        </p>
      )}
      {import.meta.env.DEV && (
        <div className="mt-8 rounded-xl border border-dashed border-line-strong p-4 text-xs text-muted">
          <p className="font-semibold text-ink">Development-only testing accounts</p>
          <p className="mt-1">These accounts make local testing easier. Production sign-in uses production accounts.</p>
          <p className="mt-1 font-mono">admin@geolandmark.local</p>
          <p className="font-mono">adedamolabasit09@gmail.com</p>
          <p className="font-mono">survabiri@geolandmark.local</p>
          <p className="mt-1">Password: <span className="font-mono">Geolandmark!</span></p>
        </div>
      )}
    </AuthShell>
  );
}

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name').max(120),
    email: z.email('Enter a valid email address'),
    surconNumber: z.string().trim().max(30).optional(),
    phone: z.string().trim().max(30).optional(),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, { path: ['confirm'], message: 'Passwords do not match' });

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', surconNumber: '', phone: '', password: '', confirm: '' },
  });
  const { errors } = form.formState;

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = form.handleSubmit(async ({ confirm: _confirm, ...values }) => {
    setError('');
    try {
      await register({ ...values, surconNumber: values.surconNumber || undefined, phone: values.phone || undefined });
      navigate('/dashboard', { replace: true });
    } catch (caught) {
      applyFieldErrors(caught, form.setError);
      setError((caught as Error).message);
    }
  });

  return (
    <AuthShell title="Request surveyor access" subtitle="An administrator reviews new accounts before they can add records.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" error={errors.fullName?.message}>
          <input className="input" autoComplete="name" autoFocus {...form.register('fullName')} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input className="input" type="email" autoComplete="email" {...form.register('email')} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="SURCON number" optional error={errors.surconNumber?.message}>
            <input className="input font-mono" placeholder="SC/2019/0412" {...form.register('surconNumber')} />
          </Field>
          <Field label="Phone" optional error={errors.phone?.message}>
            <input className="input" type="tel" autoComplete="tel" {...form.register('phone')} />
          </Field>
        </div>
        <Field label="Password" error={errors.password?.message} hint="At least 8 characters with a letter and a number.">
          <PasswordInput autoComplete="new-password" {...form.register('password')} />
        </Field>
        <Field label="Confirm password" error={errors.confirm?.message}>
          <PasswordInput autoComplete="new-password" {...form.register('confirm')} />
        </Field>
        {error && <Alert tone="error">{error}</Alert>}
        <button type="submit" className="btn-primary w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already registered? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
