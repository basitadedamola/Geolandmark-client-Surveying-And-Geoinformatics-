import { ServerSettings } from '../../features/dashboard/ServerSettings';
import { useAuth } from '../../features/auth/authContext';
import { PageHeader } from '../../layouts/DashboardLayout';
import { formatDate } from '../../lib/format';

export function SettingsPage() {
  const { user, signOut } = useAuth();
  if (!user) return null;
  const rows = [
    ['Name', user.fullName],
    ['Email', user.email],
    ['Role', user.role],
    ['Account status', user.status],
    ['SURCON number', user.surconNumber ?? '—'],
    ['Phone', user.phone ?? '—'],
    ['Member since', formatDate(user.createdAt)],
    ['Last sign-in', formatDate(user.lastLoginAt)],
  ];
  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" />
      <div className="space-y-6">
        <section className="card p-6">
          <h2 className="font-semibold">Your account</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-0.5 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="btn-outline mt-6" onClick={signOut}>Sign out</button>
        </section>
        <ServerSettings />
      </div>
    </>
  );
}
