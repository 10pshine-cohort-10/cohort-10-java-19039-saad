import { CalendarDays, Plus, TrendingUp, UserPlus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { StatCard } from '../../components/common/StatCard';
import { useAuth } from '../../hooks/useAuth';
import { useDashboard } from '../../hooks/useDashboard';
import { formatDate } from '../../utils/format';

type DashboardSummary = NonNullable<ReturnType<typeof useDashboard>['summary']>;
type RecentContact = DashboardSummary['recentContacts'][number];

// Router state that tells ContactsPage to open the "create contact" form on arrival.
const CREATE_CONTACT_INTENT = { openCreate: true };

function RecentContactsTable({ contacts }: Readonly<{ contacts: RecentContact[] }>) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-[#212222]/10 bg-[#f9f1d8]/80 shadow-[10px_10px_24px_rgba(33,34,34,0.10),-10px_-10px_24px_rgba(255,255,255,0.20)]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#212222]/10 text-left text-sm">
          <thead className="bg-[#f1e3b2]/80 text-xs font-medium uppercase tracking-wider text-[#4d4e4e]">
            <tr>
              <th scope="col" className="px-6 py-3.5">Name</th>
              <th scope="col" className="px-6 py-3.5">Company</th>
              <th scope="col" className="px-6 py-3.5">Primary Email</th>
              <th scope="col" className="px-6 py-3.5">Primary Phone</th>
              <th scope="col" className="px-6 py-3.5">Added Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-100">
            {contacts.map((contact) => (
              <tr key={contact.id} className="hover:bg-sand-50/50">
                <td className="whitespace-nowrap px-6 py-4 font-medium text-charcoal-900">
                  {contact.firstName} {contact.lastName}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-charcoal-600">
                  {contact.company || '—'}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-charcoal-600">
                  {contact.primaryEmail || '—'}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-charcoal-600">
                  {contact.primaryPhone || '—'}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-xs text-charcoal-400">
                  {formatDate(contact.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface SectionProps {
  loading: boolean;
  summary: DashboardSummary | null;
}

/** Summary counts. Nothing is shown when the request failed, because no result was established. */
function StatCards({ loading, summary }: Readonly<SectionProps>) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 animate-pulse rounded-2xl bg-sand-200/60" />
        <div className="h-32 animate-pulse rounded-2xl bg-sand-200/60" />
        <div className="h-32 animate-pulse rounded-2xl bg-sand-200/60" />
      </div>
    );
  }
  if (!summary) {
    return null;
  }
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        icon={<Users className="h-5 w-5 text-charcoal-800" />}
        label="Total Contacts"
        value={summary.totalContacts}
        subtitle="All saved contacts in your directory"
      />
      <StatCard
        icon={<CalendarDays className="h-5 w-5 text-charcoal-800" />}
        label="Added Last 30 Days"
        value={summary.contactsThisMonth}
        subtitle="New contacts added in the last 30 days"
      />
      <StatCard
        icon={<TrendingUp className="h-5 w-5 text-charcoal-800" />}
        label="Added Last 7 Days"
        value={summary.contactsThisWeek}
        subtitle="New contacts added in the last 7 days"
      />
    </div>
  );
}

/** Recent contacts. The empty state appears only after a successful response with no contacts. */
function RecentContactsSection({ loading, summary }: Readonly<SectionProps>) {
  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-sand-200/60" />;
  }
  if (!summary) {
    return null;
  }
  if (summary.recentContacts.length === 0) {
    return (
      <EmptyState
        icon={<UserPlus className="h-6 w-6 text-bronze-500" />}
        title="No contacts yet"
        description="Your directory is currently empty. Start building your professional and personal network by creating your first contact."
        action={
          <Link to="/contacts" state={CREATE_CONTACT_INTENT}>
            <Button leadingIcon={<Plus className="h-4 w-4" />}>
              Create First Contact
            </Button>
          </Link>
        }
      />
    );
  }
  return <RecentContactsTable contacts={summary.recentContacts} />;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { summary, loading, error, refetch } = useDashboard();

  return (
    <div className="space-y-8">
      {/* Welcome Heading */}
      <div className="flex flex-col gap-4 rounded-[28px] border border-[#212222]/10 bg-[#f7eed4]/75 p-5 shadow-[10px_10px_24px_rgba(33,34,34,0.10),-10px_-10px_24px_rgba(255,255,255,0.18)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5d5e5e]">
            Overview
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#212222]">
            Welcome back, {user?.firstName}
          </h2>
          <p className="mt-1 text-sm text-[#4f5050]">
            Here is a summary of your contacts and recent directory activity.
          </p>
        </div>

        <Link to="/contacts" state={CREATE_CONTACT_INTENT}>
          <Button leadingIcon={<Plus className="h-4 w-4" />}>
            Add Contact
          </Button>
        </Link>
      </div>

      {/* Error state if API fails */}
      {error && (
        <div className="space-y-2">
          <Alert variant="error">{error}</Alert>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold text-bronze-600 underline hover:no-underline"
          >
            Click to retry
          </button>
        </div>
      )}

      {/* Summary Statistics Cards */}
      <StatCards loading={loading} summary={summary} />

      {/* Recent Contacts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-medium text-charcoal-900">
            Recent Contacts
          </h3>
          <Link
            to="/contacts"
            className="text-xs font-semibold text-bronze-600 hover:text-bronze-700 hover:underline"
          >
            View all contacts &rarr;
          </Link>
        </div>

        <RecentContactsSection loading={loading} summary={summary} />
      </div>
    </div>
  );
}