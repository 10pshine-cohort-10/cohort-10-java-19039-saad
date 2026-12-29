
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Mail, Pencil, Phone, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '../../components/common/Button';
import { TextField } from '../../components/forms/TextField';
import { ChangePasswordModal } from '../../features/profile/ChangePasswordModal';
import { profileApi } from '../../features/profile/profileApi';
import { useAuth } from '../../hooks/useAuth';
import { phoneSchema } from '../../schemas/authSchemas';
import { parseApiError } from '../../utils/errors';
import { formatDate, initials } from '../../utils/format';

const editProfileSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().min(1, 'Last name is required').max(100),
  phone: phoneSchema,
});

type EditProfileFormValues = z.infer<typeof editProfileSchema>;

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    values: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    },
  });

  if (!user) return null;

  const onSaveProfile = async (values: EditProfileFormValues) => {
    try {
      const updated = await profileApi.updateProfile({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        phone: values.phone.trim(),
      });

      // Publish the updated user through AuthProvider.
      updateUser({ ...user, ...updated });

      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (err) {
      toast.error(parseApiError(err).message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Title */}
      <div>
        <h2 className="font-display text-2xl font-semibold text-charcoal-900 sm:text-3xl">
          Account Settings
        </h2>
        <p className="mt-1 text-sm text-charcoal-500">
          Manage your personal details and security credentials.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sand-200 font-display text-2xl font-semibold text-charcoal-800">
              {initials(user.firstName, user.lastName)}
            </span>
            <div>
              <h3 className="font-display text-xl font-medium text-charcoal-900">
                {user.firstName} {user.lastName}
              </h3>
              <p className="text-xs text-charcoal-500">
                Member since {formatDate(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isEditing ? (
              <Button
                variant="secondary"
                onClick={() => setIsEditing(true)}
                leadingIcon={<Pencil className="h-4 w-4" />}
              >
                Edit Profile
              </Button>
            ) : (
              <Button
                variant="secondary"
                disabled={isSubmitting}
                onClick={() => {
                  reset();
                  setIsEditing(false);
                }}
              >
                Cancel
              </Button>
            )}

            <Button
              variant="secondary"
              onClick={() => setPasswordModalOpen(true)}
              leadingIcon={<KeyRound className="h-4 w-4" />}
            >
              Change Password
            </Button>
          </div>
        </div>

        <hr className="my-6 border-sand-200" />

        {/* View / Edit Mode */}
        {isEditing ? (
          <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="First Name"
                error={errors.firstName?.message}
                {...register('firstName')}
              />
              <TextField
                label="Last Name"
                error={errors.lastName?.message}
                {...register('lastName')}
              />
              <TextField
                label="Phone Number"
                error={errors.phone?.message}
                {...register('phone')}
              />
              <div>
                <label className="block text-xs font-medium text-charcoal-600">
                  Email Address
                </label>
                <input
                  type="text"
                  disabled
                  value={user.email}
                  className="mt-1 w-full cursor-not-allowed rounded-xl border border-sand-300 bg-sand-100/50 px-3 py-2 text-sm text-charcoal-500"
                />
                <p className="mt-1 text-[11px] text-charcoal-400">
                  Email address cannot be changed.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" loading={isSubmitting}>
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 text-bronze-600" />
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-charcoal-400">
                  Full Name
                </dt>
                <dd className="mt-1 text-sm font-medium text-charcoal-800">
                  {user.firstName} {user.lastName}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-bronze-600" />
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-charcoal-400">
                  Email Address
                </dt>
                <dd className="mt-1 text-sm font-medium text-charcoal-800">
                  {user.email}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-bronze-600" />
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-charcoal-400">
                  Phone Number
                </dt>
                <dd className="mt-1 text-sm font-medium text-charcoal-800">
                  {user.phone}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-bronze-600" />
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-charcoal-400">
                  Security & Sessions
                </dt>
                <dd className="mt-1 inline-flex items-center rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-medium text-success-600">
                  Active & Authenticated
                </dd>
              </div>
            </div>
          </dl>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-sand-200 pt-6">
          <p className="text-xs text-charcoal-400">
            Sign out of your account on this device.
          </p>
          <Button variant="secondary" onClick={() => logout()}>
            Sign out
          </Button>
        </div>
      </div>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </div>
  );
}
