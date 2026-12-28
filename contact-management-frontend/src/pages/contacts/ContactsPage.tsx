import {
  ChevronLeft,
  ChevronRight,
  Download,
  Grid,
  List,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/modals/ConfirmDialog';
import { ContactDetailModal } from '../../features/contacts/ContactDetailModal';
import { ContactFormModal } from '../../features/contacts/ContactFormModal';
import { contactApi } from '../../features/contacts/contactApi';
import { CsvImportModal } from '../../features/csv/CsvImportModal';
import { csvApi } from '../../features/csv/csvApi';
import type { ContactSummary } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatDate, initials } from '../../utils/format';

interface DeleteTarget {
  id: number;
  name: string;
}

interface ListActions {
  onOpen: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (target: DeleteTarget) => void;
}

interface ListQuery {
  page: number;
  pageSize: number;
  query: string;
  sort: string;
}

const fullName = (contact: ContactSummary) => `${contact.firstName} ${contact.lastName}`;

/** True when the router state asks this page to open the "create contact" form (sent by the dashboard). */
function hasCreateIntent(state: unknown): boolean {
  return typeof state === 'object' && state !== null && (state as Record<string, unknown>).openCreate === true;
}

/**
 * Loads the contact list. Only the LATEST request may update rows, totals, errors or loading
 * (older, slower responses are ignored). If a delete empties the last page, the page is moved back.
 */
function useContactList({ page, pageSize, query, sort }: ListQuery, onPageOverflow: (page: number) => void) {
  const [contacts, setContacts] = useState<ContactSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const requestRef = useRef(0);
  const onOverflowRef = useRef(onPageOverflow);
  useEffect(() => {
    onOverflowRef.current = onPageOverflow;
  }, [onPageOverflow]);

  // Invalidate any pending request when the page unmounts
  useEffect(() => {
    return () => {
      requestRef.current += 1;
    };
  }, []);

  const load = useCallback(async () => {
    requestRef.current += 1;
    const requestId = requestRef.current;
    const isLatest = () => requestId === requestRef.current;

    setLoading(true);
    setError(null);
    try {
      const data = await contactApi.getContacts({
        page,
        size: pageSize,
        query: query || undefined,
        sort,
      });
      if (!isLatest()) {
        return;
      }
      // A delete emptied the last page: go back one page; the effect below reloads
      if (data.content.length === 0 && data.totalPages > 0 && page >= data.totalPages) {
        onOverflowRef.current(data.totalPages - 1);
        return;
      }
      setContacts(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (err) {
      if (isLatest()) {
        setError(parseApiError(err).message);
      }
    } finally {
      if (isLatest()) {
        setLoading(false);
      }
    }
  }, [page, pageSize, query, sort]);

  // Always points to the newest load, so a late mutation callback refreshes the CURRENT view
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  }, [load]);
  const reload = useCallback(() => loadRef.current(), []);

  useEffect(() => {
    void load();
  }, [load]);

  return { contacts, loading, error, totalPages, totalElements, reload };
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-14 animate-pulse rounded-2xl bg-sand-200/60" />
      <div className="h-14 animate-pulse rounded-2xl bg-sand-200/60" />
      <div className="h-14 animate-pulse rounded-2xl bg-sand-200/60" />
      <div className="h-14 animate-pulse rounded-2xl bg-sand-200/60" />
    </div>
  );
}

interface EmptyContactsProps {
  searchQuery: string;
  onClearSearch: () => void;
  onCreate: () => void;
}

function EmptyContacts({ searchQuery, onClearSearch, onCreate }: Readonly<EmptyContactsProps>) {
  const hasSearch = searchQuery.length > 0;
  const title = hasSearch ? 'No matching contacts found' : 'Your contact directory is empty';
  const description = hasSearch
    ? 'Try adjusting your search terms or filters.'
    : 'Keep track of all your personal and professional relationships in one place.';
  const action = hasSearch ? (
    <Button variant="secondary" onClick={onClearSearch}>
      Clear Search
    </Button>
  ) : (
    <Button onClick={onCreate} leadingIcon={<Plus className="h-4 w-4" />}>
      Add First Contact
    </Button>
  );

  return (
    <EmptyState
      icon={<Users className="h-8 w-8 text-bronze-500" />}
      title={title}
      description={description}
      action={action}
    />
  );
}

const NAME_BUTTON_CLASS =
  'text-left font-medium text-charcoal-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze-500 rounded';

function ContactsTable({
  contacts,
  actions,
}: Readonly<{ contacts: ContactSummary[]; actions: ListActions }>) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-[#212222]/10 bg-[#f9f1d8]/80 shadow-[10px_10px_20px_rgba(33,34,34,0.10),-8px_-8px_18px_rgba(255,255,255,0.20)]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#212222]/10 text-left text-sm">
          <thead className="bg-[#f1e3b2]/80 text-xs font-medium uppercase tracking-wider text-[#4d4e4e]">
            <tr>
              <th scope="col" className="px-6 py-3.5">Contact Name</th>
              <th scope="col" className="px-6 py-3.5">Company & Role</th>
              <th scope="col" className="px-6 py-3.5">Primary Email</th>
              <th scope="col" className="px-6 py-3.5">Primary Phone</th>
              <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#212222]/10">
            {contacts.map((contact) => (
              <tr
                key={contact.id}
                onClick={() => actions.onOpen(contact.id)}
                className="cursor-pointer transition-colors hover:bg-sand-50/60"
              >
                <td className="whitespace-nowrap px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sand-100 font-display text-xs font-semibold text-charcoal-800">
                      {initials(contact.firstName, contact.lastName)}
                    </span>
                    <div>
                      {/* Keyboard-operable way to open the profile */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          actions.onOpen(contact.id);
                        }}
                        className={NAME_BUTTON_CLASS}
                      >
                        {fullName(contact)}
                      </button>
                      <p className="text-xs text-charcoal-400">Added {formatDate(contact.createdAt)}</p>
                    </div>
                  </div>
                </td>

                <td className="whitespace-nowrap px-6 py-4">
                  <p className="font-medium text-charcoal-800">{contact.company || '—'}</p>
                  {contact.title && <p className="text-xs text-charcoal-500">{contact.title}</p>}
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-charcoal-600">
                  {contact.primaryEmail ? (
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-charcoal-400" />
                      <span>{contact.primaryEmail}</span>
                    </div>
                  ) : (
                    '—'
                  )}
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-charcoal-600">
                  {contact.primaryPhone ? (
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-charcoal-400" />
                      <span>{contact.primaryPhone}</span>
                    </div>
                  ) : (
                    '—'
                  )}
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <div
                    className="flex items-center justify-end gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => actions.onEdit(contact.id)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-sand-100 hover:text-charcoal-700"
                      title="Edit"
                      aria-label={`Edit ${fullName(contact)}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => actions.onDelete({ id: contact.id, name: fullName(contact) })}
                      className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-danger-50 hover:text-danger-600"
                      title="Delete"
                      aria-label={`Delete ${fullName(contact)}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ContactsCards({
  contacts,
  actions,
}: Readonly<{ contacts: ContactSummary[]; actions: ListActions }>) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {contacts.map((contact) => (
        <div
          key={contact.id}
          onClick={() => actions.onOpen(contact.id)}
          className="flex cursor-pointer flex-col justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition-shadow hover:shadow-md"
        >
          <div>
            <div className="flex items-start justify-between">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sand-200 font-display text-base font-semibold text-charcoal-800">
                {initials(contact.firstName, contact.lastName)}
              </span>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => actions.onEdit(contact.id)}
                  aria-label={`Edit ${fullName(contact)}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-sand-100 hover:text-charcoal-700"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => actions.onDelete({ id: contact.id, name: fullName(contact) })}
                  aria-label={`Delete ${fullName(contact)}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-danger-50 hover:text-danger-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <h3 className="mt-4 font-display text-lg font-medium text-charcoal-900">
              {/* Keyboard-operable way to open the profile */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  actions.onOpen(contact.id);
                }}
                className={NAME_BUTTON_CLASS}
              >
                {fullName(contact)}
              </button>
            </h3>
            <p className="text-xs text-charcoal-500">
              {[contact.title, contact.company].filter(Boolean).join(' • ') || 'No affiliation'}
            </p>

            <div className="mt-4 space-y-1.5 text-xs text-charcoal-600">
              {contact.primaryEmail && (
                <div className="flex items-center gap-2 truncate">
                  <Mail className="h-3.5 w-3.5 text-charcoal-400" />
                  <span className="truncate">{contact.primaryEmail}</span>
                </div>
              )}
              {contact.primaryPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-charcoal-400" />
                  <span>{contact.primaryPhone}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 border-t border-sand-100 pt-3 text-[11px] text-charcoal-400">
            Added {formatDate(contact.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );
}

function LoadError({ message, onRetry }: Readonly<{ message: string; onRetry: () => void }>) {
  return (
    <div className="space-y-3">
      <Alert variant="error">{message}</Alert>
      <Button variant="secondary" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}

interface ContactsBodyProps {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  contacts: ContactSummary[];
  viewMode: 'table' | 'cards';
  searchQuery: string;
  actions: ListActions;
  onClearSearch: () => void;
  onCreate: () => void;
}

function ContactsBody({
  loading,
  error,
  onRetry,
  contacts,
  viewMode,
  searchQuery,
  actions,
  onClearSearch,
  onCreate,
}: Readonly<ContactsBodyProps>) {
  if (loading) {
    return <LoadingSkeleton />;
  }
  // A failed request is not an empty directory: show the error with a retry instead
  if (error) {
    return <LoadError message={error} onRetry={onRetry} />;
  }
  if (contacts.length === 0) {
    return <EmptyContacts searchQuery={searchQuery} onClearSearch={onClearSearch} onCreate={onCreate} />;
  }
  if (viewMode === 'table') {
    return <ContactsTable contacts={contacts} actions={actions} />;
  }
  return <ContactsCards contacts={contacts} actions={actions} />;
}

const VIEW_ACTIVE =
  'bg-[#E2CA76] text-[#212222] shadow-[inset_4px_4px_8px_rgba(33,34,34,0.08),inset_-4px_-4px_8px_rgba(255,255,255,0.20)]';
const VIEW_INACTIVE = 'text-[#5e6060] hover:text-[#212222]';

function viewButtonClass(active: boolean): string {
  return `rounded-xl p-1.5 transition ${active ? VIEW_ACTIVE : VIEW_INACTIVE}`;
}

export default function ContactsPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sortField, setSortField] = useState('createdAt,desc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const { contacts, loading, error, totalPages, totalElements, reload } = useContactList(
    { page, pageSize, query: debouncedQuery, sort: sortField },
    setPage,
  );

  // Modals state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingContactId, setEditingContactId] = useState<number | null>(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewingContactId, setViewingContactId] = useState<number | null>(null);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingContact, setDeletingContact] = useState<DeleteTarget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // CSV Import/Export state
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      await csvApi.exportCsv();
      toast.success('Contacts exported successfully');
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsExporting(false);
    }
  };

  // Debounce search query input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(0); // Reset to first page on search
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Open the create form when the dashboard sent a creation intent. The intent is then removed
  // from the history entry, so a refresh or the back button does not reopen the form.
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (hasCreateIntent(location.state)) {
      setEditingContactId(null);
      setFormModalOpen(true);
      navigate(location.pathname + location.search, { replace: true, state: null });
    }
  }, [location.state, location.pathname, location.search, navigate]);

  const handleOpenCreate = () => {
    setEditingContactId(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (id: number) => {
    setEditingContactId(id);
    setFormModalOpen(true);
  };

  const handleOpenDetail = (id: number) => {
    setViewingContactId(id);
    setDetailModalOpen(true);
  };

  const handleRequestDelete = (contact: DeleteTarget) => {
    setDeletingContact(contact);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingContact) return;
    setIsDeleting(true);
    try {
      await contactApi.deleteContact(deletingContact.id);
      toast.success('Contact deleted successfully');
      setDeleteConfirmOpen(false);
      setDeletingContact(null);
      // If this emptied the last page, the list hook moves back one page automatically
      void reload();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsDeleting(false);
    }
  };

  const listActions: ListActions = {
    onOpen: handleOpenDetail,
    onEdit: handleOpenEdit,
    onDelete: handleRequestDelete,
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col gap-4 rounded-[28px] border border-[#212222]/10 bg-[#f8efdb]/80 p-5 shadow-[10px_10px_24px_rgba(33,34,34,0.10),-10px_-10px_24px_rgba(255,255,255,0.18)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#212222] sm:text-3xl">
            Contacts
          </h2>
          <p className="mt-1 text-sm text-[#4f5050]">
            {totalElements} {totalElements === 1 ? 'contact' : 'contacts'} in your directory
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => setCsvModalOpen(true)}
            leadingIcon={<Upload className="h-4 w-4" />}
          >
            Import CSV
          </Button>

          <Button
            variant="secondary"
            onClick={handleExportCsv}
            loading={isExporting}
            leadingIcon={<Download className="h-4 w-4" />}
          >
            Export CSV
          </Button>

          <Button onClick={handleOpenCreate} leadingIcon={<Plus className="h-4 w-4" />}>
            Add Contact
          </Button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-[28px] border border-[#212222]/10 bg-[#f9f1d8]/80 p-4 shadow-[inset_4px_4px_12px_rgba(33,34,34,0.06),inset_-4px_-4px_12px_rgba(255,255,255,0.24)] md:flex-row md:items-center md:justify-between">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5a5b5b]" />
          <input
            type="text"
            placeholder="Search by name, company, email, or phone..."
            aria-label="Search contacts"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-[#212222]/10 bg-[#f7eed5] py-2.5 pl-10 pr-4 text-sm text-[#212222] placeholder:text-[#676868] focus:border-[#a3813e] focus:outline-none focus:ring-2 focus:ring-[#a3813e]/25"
          />
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Sort selector */}
          <select
            aria-label="Sort contacts"
            value={sortField}
            onChange={(e) => {
              setSortField(e.target.value);
              setPage(0);
            }}
            className="rounded-xl border border-sand-300 bg-white px-3 py-2 text-xs font-medium text-charcoal-700 focus:outline-none"
          >
            <option value="createdAt,desc">Newest First</option>
            <option value="createdAt,asc">Oldest First</option>
            <option value="firstName,asc">Name (A-Z)</option>
            <option value="firstName,desc">Name (Z-A)</option>
            <option value="company,asc">Company (A-Z)</option>
          </select>

          {/* View mode toggle */}
          <div className="flex items-center rounded-2xl border border-[#212222]/10 bg-[#f5e9c5] p-1 shadow-[inset_4px_4px_10px_rgba(33,34,34,0.06),inset_-4px_-4px_10px_rgba(255,255,255,0.34)]">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={viewButtonClass(viewMode === 'table')}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Grid view"
              className={viewButtonClass(viewMode === 'cards')}
            >
              <Grid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area: Table / Cards */}
      <ContactsBody
        loading={loading}
        error={error}
        onRetry={() => void reload()}
        contacts={contacts}
        viewMode={viewMode}
        searchQuery={searchQuery}
        actions={listActions}
        onClearSearch={() => setSearchQuery('')}
        onCreate={handleOpenCreate}
      />

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-4 border-t border-sand-200 pt-4 sm:flex-row">
          <div className="flex items-center gap-2 text-xs text-charcoal-500">
            <span>Show</span>
            <select
              aria-label="Contacts per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
              className="rounded-lg border border-sand-300 bg-white px-2 py-1 text-xs focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>per page • Page {page + 1} of {totalPages}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              leadingIcon={<ChevronLeft className="h-4 w-4" />}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              leadingIcon={<ChevronRight className="h-4 w-4" />}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <ContactFormModal
        isOpen={formModalOpen}
        contactId={editingContactId}
        onClose={() => setFormModalOpen(false)}
        onSuccess={() => void reload()}
      />

      {/* Contact Profile Detail Modal */}
      <ContactDetailModal
        isOpen={detailModalOpen}
        contactId={viewingContactId}
        onClose={() => setDetailModalOpen(false)}
        onEdit={handleOpenEdit}
        onDelete={(contact) => {
          handleRequestDelete({
            id: contact.id,
            name: `${contact.firstName} ${contact.lastName}`,
          });
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Contact"
        message={`Are you sure you want to delete ${deletingContact?.name}? This action cannot be undone and will permanently remove all associated email addresses and phone numbers.`}
        confirmLabel="Delete Contact"
        isDestructive
        loading={isDeleting}
      />

      {/* CSV Import Modal */}
      <CsvImportModal
        isOpen={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        onSuccess={() => void reload()}
      />
    </div>
  );
}