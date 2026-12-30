import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '../../components/common/Button';
import { PasswordField } from '../../components/forms/PasswordField';
import { PasswordStrength } from '../../components/forms/PasswordStrength';
import { Modal } from '../../components/modals/Modal';
import { useAuth } from '../../hooks/useAuth';
import { passwordSchema } from '../../schemas/authSchemas';
import { parseApiError } from '../../utils/errors';
import { profileApi } from './profileApi';
import { useEffect } from 'react';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmNewPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'New password and confirmation do not match',
    path: ['confirmNewPassword'],
  });

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}


export function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const { logout } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const newPasswordValue = watch('newPassword');

  // Clear typed passwords and validation errors whenever the modal closes
  useEffect(() => {
    if (!isOpen) {
      reset();
    }
  }, [isOpen, reset]);

  const onSubmit = async (values: ChangePasswordFormValues) => {
    try {
      await profileApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmNewPassword: values.confirmNewPassword,
      });

      toast.success('Password changed successfully. Please sign in again.');
      reset();
      onClose();

      // Sign out after password change because session tokens are revoked
      await logout();
    } catch (err) {
      toast.error(parseApiError(err).message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Password"
      description="Enter your current password and choose a secure new password."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <PasswordField
          label="Current Password"
          placeholder="Enter current password"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />

        <div className="space-y-2">
          <PasswordField
            label="New Password"
            placeholder="Choose a strong new password"
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          {newPasswordValue && (
            <PasswordStrength value={newPasswordValue} />
          )}
        </div>

        <PasswordField
          label="Confirm New Password"
          placeholder="Re-enter new password"
          error={errors.confirmNewPassword?.message}
          {...register('confirmNewPassword')}
        />

        <div className="flex items-center justify-end gap-3 pt-4">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>

          <Button type="submit" loading={isSubmitting}>
            Update Password
          </Button>
        </div>
      </form>
    </Modal>
  );
}
