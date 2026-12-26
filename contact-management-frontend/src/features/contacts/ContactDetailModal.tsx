import {
  Calendar,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/modals/Modal';
import type { ContactDetail } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatCalendarDate, formatDate, initials } from '../../utils/format';
import { contactApi } from './contactApi';

interface ContactDetailModalProps {
  contactId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (id: number) => void;
  onDelete: (contact: ContactDetail) => void;
}

export function ContactDetailModal({
  contactId,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: ContactDetailModalProps) {
  const [contact, setContact] = useState<ContactDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  if (!isOpen || !contactId) {
    setContact(null);
    return;
  }

  let active = true; 
  setLoading(true);
  contactApi
    .getContactById(contactId)
    .then((data) => {
      if (active) {
        setContact(data);
      }
    })
    .catch((err) => {
      if (active) {
        toast.error(parseApiError(err).message);
        onClose();
      }
    })
    .finally(() => {
      if (active) {
        setLoading(false);
      }
    });

  return () => {
    active = false;
  };
}, [isOpen, contactId, onClose]);

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Contact Profile"
      maxWidth="lg"
    >
      {loading || !contact ? (
        <div className="py-12 text-center text-sm text-charcoal-400">Loading contact details...</div>
      ) : (
        <div className="space-y-6">
          {/* Header Profile Info */}
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sand-200 font-display text-xl font-semibold text-charcoal-800">
              {initials(contact.firstName, contact.lastName)}
            </span>
            <div>
              <h3 className="font-display text-xl font-semibold text-charcoal-900">
                {contact.firstName} {contact.lastName}
              </h3>
              {(contact.title || contact.company) && (
                <p className="mt-0.5 text-sm text-charcoal-600">
                  {[contact.title, contact.company].filter(Boolean).join(' • ')}
                </p>
              )}
              {contact.jobPosition && (
                <p className="text-xs text-charcoal-400">{contact.jobPosition}</p>
              )}
            </div>
          </div>

          <hr className="border-sand-200" />

          {/* Contact Methods */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Emails */}
            <div>
              <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-bronze-600">
                <Mail className="h-3.5 w-3.5" />
                Email Addresses
              </h4>
              <ul className="mt-2 space-y-2">
                {contact.emails && contact.emails.length > 0 ? (
                  contact.emails.map((e, i) => (
                    <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-sand-50 px-3 py-2 text-xs">
                      <span className="truncate font-medium text-charcoal-800">{e.email}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase text-charcoal-400">{e.label}</span>
                        {e.isPrimary && (
                          <span className="rounded bg-sand-200 px-1.5 py-0.5 text-[10px] font-semibold text-charcoal-700">
                            Primary
                          </span>
                        )}
                      </div>
                    </li>
                  ))
                ) : (
                  <p className="text-xs text-charcoal-400">No emails added</p>
                )}
              </ul>
            </div>

            {/* Phones */}
            <div>
              <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-bronze-600">
                <Phone className="h-3.5 w-3.5" />
                Phone Numbers
              </h4>
              <ul className="mt-2 space-y-2">
                {contact.phoneNumbers && contact.phoneNumbers.length > 0 ? (
                  contact.phoneNumbers.map((p, i) => (
                    <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-sand-50 px-3 py-2 text-xs">
                      <span className="truncate font-medium text-charcoal-800">{p.phoneNumber}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase text-charcoal-400">{p.label}</span>
                        {p.isPrimary && (
                          <span className="rounded bg-sand-200 px-1.5 py-0.5 text-[10px] font-semibold text-charcoal-700">
                            Primary
                          </span>
                        )}
                      </div>
                    </li>
                  ))
                ) : (
                  <p className="text-xs text-charcoal-400">No phone numbers added</p>
                )}
              </ul>
            </div>
          </div>

          {/* Extra Details */}
          <div className="space-y-3 rounded-xl bg-sand-50/70 p-4 text-xs text-charcoal-600">
                        {[contact.address, contact.city, contact.state, contact.postalCode, contact.country].some(Boolean) && (
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze-600" />
                <span>
                  {[contact.address, contact.city, contact.state, contact.postalCode, contact.country]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </div>
            )}

            {contact.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 shrink-0 text-bronze-600" />
                <a
                  href={contact.website.startsWith('http') ? contact.website : `https://${contact.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-bronze-600 underline hover:no-underline"
                >
                  {contact.website}
                </a>
              </div>
            )}

            {contact.birthday && (
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-bronze-600" />
                <span>Birthday: {formatCalendarDate(contact.birthday)}</span>
              </div>
            )}

            {contact.notes && (
              <div className="mt-3 border-t border-sand-200 pt-2">
                <p className="font-semibold text-charcoal-700">Notes:</p>
                <p className="mt-1 whitespace-pre-wrap text-charcoal-600">{contact.notes}</p>
              </div>
            )}
          </div>

          <div className="text-[11px] text-charcoal-400">
            Added on {formatDate(contact.createdAt)} • Last updated on {formatDate(contact.updatedAt)}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between border-t border-sand-200 pt-5">
            <Button
              variant="secondary"
              onClick={() => {
                onClose();
                onDelete(contact);
              }}
              leadingIcon={<Trash2 className="h-4 w-4 text-danger-600" />}
              className="text-danger-600 hover:bg-danger-50"
            >
              Delete
            </Button>

            <div className="flex items-center gap-3">
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  onClose();
                  onEdit(contact.id);
                }}
                leadingIcon={<Pencil className="h-4 w-4" />}
              >
                Edit Contact
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
