import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
// FIX 1 + FIX 2: useRef added for the latest-onClose ref and the form-session counter
import { useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Button } from '../../components/common/Button';
import { TextField } from '../../components/forms/TextField';
import { Modal } from '../../components/modals/Modal';
import { contactFormSchema, type ContactFormValues } from '../../schemas/contactSchema';
import type { CreateContactPayload } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { contactApi } from './contactApi';

interface ContactFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  contactId?: number | null;
}

type LoadedContact = Awaited<ReturnType<typeof contactApi.getContactById>>;

const DEFAULT_VALUES: ContactFormValues = {
  firstName: '',
  lastName: '',
  title: '',
  company: '',
  jobPosition: '',
  notes: '',
  avatarUrl: '',
  website: '',
  address: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
  birthday: '',
  emails: [{ email: '', label: 'WORK', isPrimary: true }],
  phoneNumbers: [{ phoneNumber: '', label: 'WORK', isPrimary: true }],
};

/** Maps a loaded contact to form values (kept outside the component to keep it simple). */
function toFormValues(contact: LoadedContact): ContactFormValues {
  return {
    firstName: contact.firstName,
    lastName: contact.lastName,
    title: contact.title || '',
    company: contact.company || '',
    jobPosition: contact.jobPosition || '',
    notes: contact.notes || '',
    avatarUrl: contact.avatarUrl || '',
    website: contact.website || '',
    address: contact.address || '',
    city: contact.city || '',
    state: contact.state || '',
    country: contact.country || '',
    postalCode: contact.postalCode || '',
    birthday: contact.birthday || '',
    emails: contact.emails.map((e) => ({
      email: e.email,
      label: e.label,
      isPrimary: e.isPrimary,
    })),
    phoneNumbers: contact.phoneNumbers.map((p) => ({
      phoneNumber: p.phoneNumber,
      label: p.label,
      isPrimary: p.isPrimary,
    })),
  };
}

export function ContactFormModal({
  isOpen,
  onClose,
  onSuccess,
  contactId,
}: ContactFormModalProps) {
  const isEdit = Boolean(contactId);
  const [loadingInitial, setLoadingInitial] = useState(false);

  // FIX 1: always holds the latest onClose, so effects never depend on its identity
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // FIX 2: form-session counter, bumped whenever the form opens/closes or the contact changes
  const sessionRef = useRef(0);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const {
    fields: emailFields,
    append: appendEmail,
    remove: removeEmail,
  } = useFieldArray({
    control,
    name: 'emails',
  });

  const {
    fields: phoneFields,
    append: appendPhone,
    remove: removePhone,
  } = useFieldArray({
    control,
    name: 'phoneNumbers',
  });

  const watchedEmails = watch('emails');
  const watchedPhones = watch('phoneNumbers');

  // FIX 2: start a new session whenever the open state or the selected contact changes.
  // Declared BEFORE the load effect so the counter is already bumped when a load starts.
  useEffect(() => {
    sessionRef.current += 1;
  }, [isOpen, contactId]);

  // FIX 1 + FIX 2: loads/resets only when isOpen or contactId changes (onClose is NOT a
  // dependency anymore), and a late response from an earlier session is ignored.
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    if (!contactId) {
      reset(DEFAULT_VALUES);
      setLoadingInitial(false);
      return;
    }

    let active = true; // becomes false when the form closes or another contact is opened
    setLoadingInitial(true);
    contactApi
      .getContactById(contactId)
      .then((contact) => {
        if (active) {
          reset(toFormValues(contact));
        }
      })
      .catch((err) => {
        if (active) {
          toast.error(parseApiError(err).message);
          onCloseRef.current();
        }
      })
      .finally(() => {
        if (active) {
          setLoadingInitial(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isOpen, contactId, reset]);

  const setPrimaryEmail = (indexToPrimary: number) => {
    watchedEmails.forEach((_, idx) => {
      setValue(`emails.${idx}.isPrimary`, idx === indexToPrimary);
    });
  };

  const setPrimaryPhone = (indexToPrimary: number) => {
    watchedPhones.forEach((_, idx) => {
      setValue(`phoneNumbers.${idx}.isPrimary`, idx === indexToPrimary);
    });
  };

  const onSubmit = async (values: ContactFormValues) => {
    // FIX 2: remember which form session this save belongs to
    const session = sessionRef.current;
    try {
      // Filter out empty emails or phones
      const payload: CreateContactPayload = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        title: values.title?.trim() || null,
        company: values.company?.trim() || null,
        jobPosition: values.jobPosition?.trim() || null,
        notes: values.notes?.trim() || null,
        avatarUrl: values.avatarUrl?.trim() || null,
        website: values.website?.trim() || null,
        address: values.address?.trim() || null,
        city: values.city?.trim() || null,
        state: values.state?.trim() || null,
        country: values.country?.trim() || null,
        postalCode: values.postalCode?.trim() || null,
        birthday: values.birthday || null,
        emails: values.emails
          .filter((e) => e.email.trim().length > 0)
          .map((e) => ({
            email: e.email.trim(),
            label: e.label,
            isPrimary: e.isPrimary,
          })),
        phoneNumbers: values.phoneNumbers
          .filter((p) => p.phoneNumber.trim().length > 0)
          .map((p) => ({
            phoneNumber: p.phoneNumber.trim(),
            label: p.label,
            isPrimary: p.isPrimary,
          })),
      };

      if (isEdit && contactId) {
        await contactApi.updateContact(contactId, payload);
        toast.success('Contact updated successfully');
      } else {
        await contactApi.createContact(payload);
        toast.success('Contact created successfully');
      }

      // The list refresh always happens after a successful save...
      onSuccess();
      // ...but only close the form if it is still the same session (not a newly opened one)
      if (session === sessionRef.current) {
        onCloseRef.current();
      }
    } catch (err) {
      if (session === sessionRef.current) {
        toast.error(parseApiError(err).message);
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Contact' : 'Create New Contact'}
      description="Add complete personal, work, and contact details."
      maxWidth="2xl"
    >
      {loadingInitial ? (
        <div className="py-12 text-center text-sm text-charcoal-400">Loading contact information...</div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-bronze-600">
              Basic Information
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                label="First Name *"
                placeholder="e.g. Eleanor"
                error={errors.firstName?.message}
                {...register('firstName')}
              />
              <TextField
                label="Last Name *"
                placeholder="e.g. Vance"
                error={errors.lastName?.message}
                {...register('lastName')}
              />
              <TextField
                label="Job Title"
                placeholder="e.g. Chief Technology Officer"
                error={errors.title?.message}
                {...register('title')}
              />
              <TextField
                label="Company"
                placeholder="e.g. Acme Corporation"
                error={errors.company?.message}
                {...register('company')}
              />
            </div>
          </div>

          {/* Email Addresses */}
          <div className="border-t border-sand-200 pt-5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-bronze-600">
                Email Addresses
              </h4>
              <button
                type="button"
                onClick={() => appendEmail({ email: '', label: 'WORK', isPrimary: emailFields.length === 0 })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-700 hover:text-bronze-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Email
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {emailFields.map((field, index) => (
                <div key={field.id} className="flex flex-col gap-2 rounded-xl bg-sand-50 p-3 sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <input
                      type="email"
                      placeholder="name@domain.com"
                      aria-label={`Email address ${index + 1}`}
                      className="w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-sm text-charcoal-800 placeholder:text-charcoal-400 focus:border-bronze-500 focus:outline-none focus:ring-1 focus:ring-bronze-500"
                      {...register(`emails.${index}.email`)}
                    />
                    {errors.emails?.[index]?.email && (
                      <p className="mt-1 text-xs text-danger-600">{errors.emails[index]?.email?.message}</p>
                    )}
                  </div>

                  {/* FIX 3: accessible name that identifies the contact method and the row */}
                  <select
                    aria-label={`Label for email ${index + 1}`}
                    className="rounded-lg border border-sand-300 bg-white px-2.5 py-2 text-xs font-medium text-charcoal-700 focus:outline-none"
                    {...register(`emails.${index}.label`)}
                  >
                    <option value="WORK">Work</option>
                    <option value="PERSONAL">Personal</option>
                    <option value="OTHER">Other</option>
                  </select>

                  <label className="flex cursor-pointer items-center gap-1.5 text-xs text-charcoal-600">
                    <input
                      type="radio"
                      name="primaryEmailRadio"
                      checked={Boolean(watchedEmails?.[index]?.isPrimary)}
                      onChange={() => setPrimaryEmail(index)}
                      className="accent-charcoal-800"
                    />
                    Primary
                  </label>

                  {/* FIX 4: the remove button is always available, including for the last row */}
                  <button
                    type="button"
                    onClick={() => removeEmail(index)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-sand-200 hover:text-danger-600"
                    title="Remove email"
                    aria-label={`Remove email ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Phone Numbers */}
          <div className="border-t border-sand-200 pt-5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-bronze-600">
                Phone Numbers
              </h4>
              <button
                type="button"
                onClick={() => appendPhone({ phoneNumber: '', label: 'WORK', isPrimary: phoneFields.length === 0 })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-700 hover:text-bronze-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Phone
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {phoneFields.map((field, index) => (
                <div key={field.id} className="flex flex-col gap-2 rounded-xl bg-sand-50 p-3 sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <input
                      type="tel"
                      placeholder="+1 555 123 4567"
                      aria-label={`Phone number ${index + 1}`}
                      className="w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-sm text-charcoal-800 placeholder:text-charcoal-400 focus:border-bronze-500 focus:outline-none focus:ring-1 focus:ring-bronze-500"
                      {...register(`phoneNumbers.${index}.phoneNumber`)}
                    />
                    {errors.phoneNumbers?.[index]?.phoneNumber && (
                      <p className="mt-1 text-xs text-danger-600">{errors.phoneNumbers[index]?.phoneNumber?.message}</p>
                    )}
                  </div>

                  {/* FIX 3: accessible name that identifies the contact method and the row */}
                  <select
                    aria-label={`Label for phone ${index + 1}`}
                    className="rounded-lg border border-sand-300 bg-white px-2.5 py-2 text-xs font-medium text-charcoal-700 focus:outline-none"
                    {...register(`phoneNumbers.${index}.label`)}
                  >
                    <option value="WORK">Work</option>
                    <option value="MOBILE">Mobile</option>
                    <option value="HOME">Home</option>
                    <option value="PERSONAL">Personal</option>
                    <option value="OTHER">Other</option>
                  </select>

                  <label className="flex cursor-pointer items-center gap-1.5 text-xs text-charcoal-600">
                    <input
                      type="radio"
                      name="primaryPhoneRadio"
                      checked={Boolean(watchedPhones?.[index]?.isPrimary)}
                      onChange={() => setPrimaryPhone(index)}
                      className="accent-charcoal-800"
                    />
                    Primary
                  </label>

                  {/* FIX 4: the remove button is always available, including for the last row */}
                  <button
                    type="button"
                    onClick={() => removePhone(index)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-sand-200 hover:text-danger-600"
                    title="Remove phone"
                    aria-label={`Remove phone ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Address & Extra Information */}
          <div className="border-t border-sand-200 pt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-bronze-600">
              Address & Details
            </h4>
            {/* FIX 5: every field now shows its own validation error */}
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <TextField
                  label="Street Address"
                  placeholder="e.g. 742 Evergreen Terrace"
                  error={errors.address?.message}
                  {...register('address')}
                />
              </div>
              <TextField
                label="City"
                placeholder="Springfield"
                error={errors.city?.message}
                {...register('city')}
              />
              <TextField
                label="State / Province"
                placeholder="IL"
                error={errors.state?.message}
                {...register('state')}
              />
              <TextField
                label="Postal Code"
                placeholder="62704"
                error={errors.postalCode?.message}
                {...register('postalCode')}
              />
              <TextField
                label="Country"
                placeholder="United States"
                error={errors.country?.message}
                {...register('country')}
              />
              <TextField
                label="Website"
                placeholder="https://example.com"
                error={errors.website?.message}
                {...register('website')}
              />
              <TextField
                label="Birthday"
                type="date"
                error={errors.birthday?.message}
                {...register('birthday')}
              />
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-charcoal-600">Notes / Description</label>
              <textarea
                rows={3}
                placeholder="Add private notes or context about this contact..."
                className="mt-1 w-full rounded-xl border border-sand-300 bg-white p-3 text-sm text-charcoal-800 placeholder:text-charcoal-400 focus:border-bronze-500 focus:outline-none focus:ring-1 focus:ring-bronze-500"
                {...register('notes')}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-sand-200 pt-5">
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {isEdit ? 'Save Changes' : 'Create Contact'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}