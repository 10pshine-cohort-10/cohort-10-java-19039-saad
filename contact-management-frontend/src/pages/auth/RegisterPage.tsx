import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Checkbox } from '../../components/forms/Checkbox';
import { PasswordField } from '../../components/forms/PasswordField';
import { PasswordStrength } from '../../components/forms/PasswordStrength';
import { TextField } from '../../components/forms/TextField';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useAuth } from '../../hooks/useAuth';
import { normalizePhone, registerSchema, type RegisterFormValues } from '../../schemas/authSchemas';
import { parseApiError } from '../../utils/errors';

const FORM_FIELDS = ['firstName', 'lastName', 'email', 'phone', 'password', 'confirmPassword'] as const;
type ServerField = (typeof FORM_FIELDS)[number];

const isFormField = (field: string): field is ServerField => (FORM_FIELDS as readonly string[]).includes(field);

export default function RegisterPage() {
  const location = useLocation();
  const { register: registerAccount } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const password = watch('password');

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await registerAccount({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: normalizePhone(values.phone),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      toast.success('Account created. Welcome aboard!');
      // AuthProvider is now "authenticated"; PublicOnlyRoute redirects to the dashboard.
    } catch (error) {
      const parsed = parseApiError(error);
      let mapped = false;
      for (const [field, message] of Object.entries(parsed.fieldErrors)) {
        if (isFormField(field)) {
          setError(field, { type: 'server', message });
          mapped = true;
        }
      }
      if (!mapped) {
        setServerError(parsed.message);
      }
    }
  });

  return (
    <AuthLayout>
      <header className="mb-7">
        <h1 className="text-3xl font-medium">Create your account</h1>
        <p className="mt-2 text-sm text-charcoal-500">Start organising your contacts in minutes.</p>
      </header>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && <Alert>{serverError}</Alert>}

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="First name"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <TextField
            label="Last name"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          leadingIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="+1 555 123 4567"
          leadingIcon={<Phone className="h-4 w-4" />}
          error={errors.phone?.message}
          {...register('phone')}
        />

        <div>
          <PasswordField
            label="Password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            error={errors.password?.message}
            {...register('password')}
          />
          <PasswordStrength value={password} />
        </div>

        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Checkbox
          label={
            <>
              I agree to the <strong className="font-medium text-charcoal-800">Terms of Service</strong> and{' '}
              <strong className="font-medium text-charcoal-800">Privacy Policy</strong>
            </>
          }
          error={errors.acceptTerms?.message}
          {...register('acceptTerms')}
        />

        <Button type="submit" fullWidth loading={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-charcoal-500">
        Already have an account?{' '}
        <Link
            to="/login"
            state={location.state}
            className="font-medium text-bronze-600 underline-offset-4 hover:underline"
          >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
