import { useUpdateUser, useUsers } from '../../api/queries';
import type { User } from '../../api/types';
import { Alert, PageLoader } from '../../components/ui/Feedback';
import { useAuth } from '../../features/auth/authContext';
import { PageHeader } from '../../layouts/DashboardLayout';
import { formatDate, initials } from '../../lib/format';

const statusStyles: Record<User['status'], string> = {
  active: 'bg-green-50 text-green-700',
  pending: 'bg-amber-50 text-amber-700',
  suspended: 'bg-red-50 text-red-700',
};

export function UsersPage() {
  const { user: me } = useAuth();
  const users = useUsers();
  const update = useUpdateUser();

  return (
    <>
      <PageHeader eyebrow="Administration" title="Surveyors" description="Approve new surveyor accounts and suspend accounts that should no longer change records." />
      {update.isError && <div className="mb-4"><Alert tone="error">{update.error.message}</Alert></div>}
      {users.isPending && <PageLoader />}
      {users.isError && <Alert tone="error">{users.error.message}</Alert>}
      {users.data && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-canvas text-left text-xs text-muted">
              <tr>
                <th className="px-5 py-2.5 font-medium">Name</th>
                <th className="px-3 py-2.5 font-medium">SURCON</th>
                <th className="px-3 py-2.5 font-medium">Role</th>
                <th className="px-3 py-2.5 font-medium">Parcels</th>
                <th className="px-3 py-2.5 font-medium">Joined</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.data.map((user) => {
                const self = user.id === me?.id;
                const busy = update.isPending && update.variables?.id === user.id;
                return (
                  <tr key={user.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-8 items-center justify-center rounded-full bg-accent-100 text-xs font-bold text-accent-700">{initials(user.fullName)}</span>
                        <div>
                          <p className="font-semibold">{user.fullName}{self && <span className="ml-1 text-xs font-normal text-muted">(you)</span>}</p>
                          <p className="text-xs text-muted">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-muted">{user.surconNumber ?? '—'}</td>
                    <td className="px-3 py-3 capitalize">{user.role}</td>
                    <td className="px-3 py-3">{user.parcelCount ?? 0}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-muted">{formatDate(user.createdAt)}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${statusStyles[user.status]}`}>{user.status}</span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      {!self && (
                        <div className="inline-flex gap-2">
                          {user.status !== 'active' && (
                            <button type="button" className="btn-primary px-3 py-1.5 text-xs" disabled={busy} onClick={() => update.mutate({ id: user.id, status: 'active' })}>
                              {user.status === 'pending' ? 'Approve' : 'Reactivate'}
                            </button>
                          )}
                          {user.status === 'active' && (
                            <button type="button" className="btn-outline px-3 py-1.5 text-xs" disabled={busy} onClick={() => window.confirm(`Suspend ${user.fullName}? They will be signed out immediately.`) && update.mutate({ id: user.id, status: 'suspended' })}>
                              Suspend
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
