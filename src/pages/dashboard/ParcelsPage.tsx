import { Plus, Search } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { Link } from 'react-router';
import { useParcels } from '../../api/queries';
import type { ParcelStatus } from '../../api/types';
import { Alert } from '../../components/ui/Feedback';
import { useAuth } from '../../features/auth/authContext';
import { ParcelTable } from '../../features/dashboard/ParcelTable';
import { PageHeader } from '../../layouts/DashboardLayout';
import { STATUS_LABELS } from '../../lib/format';

export function ParcelsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<ParcelStatus | ''>('');
  const parcels = useParcels({ q: useDeferredValue(q), status, mine: !isAdmin });

  return (
    <>
      <PageHeader
        eyebrow="Records"
        title={isAdmin ? 'All parcels' : 'My parcels'}
        description={isAdmin ? 'Every parcel in the registry.' : 'Parcels you have registered.'}
        actions={
          user?.status === 'active' && (
            <Link to="/dashboard/parcels/new" className="btn-primary"><Plus className="size-4" /> Register parcel</Link>
          )
        }
      />
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-line-strong" />
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search plan number, title, address or owner" className="input pl-9" />
          </label>
          <select value={status} onChange={(event) => setStatus(event.target.value as ParcelStatus | '')} className="input sm:w-56" aria-label="Filter by status">
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        {parcels.isError ? (
          <div className="p-4"><Alert tone="error">{parcels.error.message}</Alert></div>
        ) : (
          <ParcelTable features={parcels.data?.features ?? []} loading={parcels.isPending} showSurveyor={isAdmin} emptyMessage={q || status ? 'No parcels match these filters' : 'No parcels yet'} />
        )}
      </div>
    </>
  );
}
