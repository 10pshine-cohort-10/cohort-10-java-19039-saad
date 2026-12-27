import { z } from 'zod';

export const emailItemSchema = z.object({
  email: z.string().email('Please enter a valid email address').max(254),
  label: z.enum(['WORK', 'PERSONAL', 'OTHER']),
  isPrimary: z.boolean(),
});

export const phoneItemSchema = z.object({
  phoneNumber: z.string().min(1, 'Phone number is required').max(30),
  label: z.enum(['WORK', 'HOME', 'PERSONAL', 'MOBILE', 'OTHER']),
  isPrimary: z.boolean(),
});

export const contactFormSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100, 'First name is too long'),
  lastName: z.string().trim().min(1, 'Last name is required').max(100, 'Last name is too long'),
  title: z.string().max(100).optional().nullable(),
  company: z.string().max(150).optional().nullable(),
  jobPosition: z.string().max(100).optional().nullable(),
  notes: z.string().optional().nullable(),
  avatarUrl: z.string().url('Invalid URL').optional().nullable().or(z.literal('')),
  website: z.string().optional().nullable().or(z.literal('')),
  address: z.string().max(255).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  state: z.string().max(100).optional().nullable(),
  country: z.string().max(100).optional().nullable(),
  postalCode: z.string().max(20).optional().nullable(),
  birthday: z.string().optional().nullable().or(z.literal('')),
  emails: z.array(emailItemSchema),
  phoneNumbers: z.array(phoneItemSchema),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
