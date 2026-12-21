import { ClipboardCheck, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useParcels } from '../../api/queries';
import { Alert, EmptyState, PageLoader } from '../../components/ui/Feedback';
import { SampleBadge, StatusBadge } from '../../components/ui/StatusBadge';
import { ParcelStatusPanel } from '../../features/parcels/ParcelStatusPanel';
import { PageHeader } from '../../layouts/DashboardLayout';
import { formatArea, formatDate, LAND_USE_LABELS } from '../../lib/format';

export function ReviewPage() {
  const [tab, setTab] = useState<'pending' | 'disputed'>('pending');
  const parcels = useParcels({ status: tab });

  return (
    <>
      <PageHeader eyebrow="Administration" title="Review queue" description="Check each record against its survey plan, then verify it or flag a dispute." />
      <div className="mb-6 inline-flex rounded-xl bg-white p-1 ring-1 ring-line">
        {(['pending', 'disputed'] as const).map((value) => (
          <button key={value} type="button" onClick={() => setTab(value)} aria-pressed={tab === value} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === value ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
            {value === 'pending' ? 'Awaiting verification' : 'Disputed'}
          </button>
        ))}
      </div>

      {parcels.isPending && <PageLoader />}
      {parcels.isError && <Alert tone="error">{parcels.error.message}</Alert>}
      {parcels.data?.features.length === 0 && (
        <div className="card">
          <EmptyState icon={<ClipboardCheck className="size-5" />} title={tab === 'pending' ? 'Nothing waiting for review' : 'No disputed parcels'}>
            {tab === 'pending' ? 'New records from surveyors will appear here.' : 'Parcels you flag as disputed appear here.'}
          </EmptyState>
        </div>
      )}
      <div className="space-y-4">
        {parcels.data?.features.map(({ id, properties: parcel }) => (
          <article key={id} className="card grid gap-6 p-5 md:grid-cols-[1fr_1fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={parcel.status} />
                {parcel.isSample && <SampleBadge />}
              </div>
              <p className="mt-3 font-mono text-xs text-muted">{parcel.planNumber}</p>
              <h2 className="font-bold">{parcel.title}</h2>
              <p className="text-sm text-muted">{parcel.address}</p>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div><dt className="text-xs text-muted">Area</dt><dd className="font-semibold">{formatArea(parcel.areaSqm)}</dd></div>
                <div><dt className="text-xs text-muted">Land use</dt><dd className="font-semibold">{LAND_USE_LABELS[parcel.landUse]}</dd></div>
                <div><dt className="text-xs text-muted">Submitted</dt><dd className="font-semibold">{formatDate(parcel.createdAt)}</dd></div>
                <div className="col-span-3"><dt className="text-xs text-muted">Surveyor</dt><dd className="font-semibold">{parcel.surveyorName ?? '—'}</dd></div>
              </dl>
              {parcel.statusNote && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{parcel.statusNote}</p>}
              <Link to={`/parcels/${id}`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
                Open full record <ExternalLink className="size-3.5" />
              </Link>
            </div>
            <div className="border-t border-line pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
              <ParcelStatusPanel parcelId={id} status={parcel.status} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
