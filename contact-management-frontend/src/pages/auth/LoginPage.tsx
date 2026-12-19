import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Checkbox } from '../../components/forms/Checkbox';
import { PasswordField } from '../../components/forms/PasswordField';
import { TextField } from '../../components/forms/TextField';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useAuth } from '../../hooks/useAuth';
import { loginSchema, normalizePhone, type LoginFormValues } from '../../schemas/authSchemas';
import { parseApiError } from '../../utils/errors';

export default function LoginPage() {
  const location = useLocation();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', rememberMe: false },
  });

  const onSubmit = handleSubmit(async ({ identifier, password, rememberMe }) => {
    setServerError(null);
    try {
      const trimmed = identifier.trim();
const normalizedIdentifier = trimmed.includes('@') ? trimmed : normalizePhone(trimmed);
await login({ identifier: normalizedIdentifier, password }, rememberMe);
      // On success AuthProvider flips to "authenticated" and PublicOnlyRoute redirects to the dashboard.
    } catch (error) {
      setServerError(parseApiError(error).message);
    }
  });

  return (
    <AuthLayout>
      <header className="mb-7">
        <h1 className="text-3xl font-medium">Welcome back</h1>
        <p className="mt-2 text-sm text-charcoal-500">Sign in to manage your contacts.</p>
      </header>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && <Alert>{serverError}</Alert>}

        <TextField
          label="Email or phone number"
          autoComplete="username"
          placeholder="you@example.com or +1 555 123 4567"
          leadingIcon={<Mail className="h-4 w-4" />}
          error={errors.identifier?.message}
          {...register('identifier')}
        />

        <PasswordField
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Checkbox label="Remember me on this device" {...register('rememberMe')} />

        <Button type="submit" fullWidth loading={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-charcoal-500">
        New here?{' '}
          <Link
            to="/register"
            state={location.state}
            className="font-medium text-bronze-600 underline-offset-4 hover:underline"
          >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
