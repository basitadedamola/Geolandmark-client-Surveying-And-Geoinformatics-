import { clsx } from 'clsx';
import { AlertTriangle, ArrowRight, BadgeCheck, Clock, FileSearch, SearchX } from 'lucide-react';
import { CircleMarker } from 'react-leaflet';
import { Link, useParams } from 'react-router';
import { useVerify } from '../api/queries';
import type { ParcelStatus } from '../api/types';
import { BaseMap } from '../components/map/BaseMap';
import { Alert, PageLoader } from '../components/ui/Feedback';
import { SampleBadge, StatusBadge } from '../components/ui/StatusBadge';
import { VerifyForm } from '../features/parcels/VerifyForm';
import { formatArea, formatDate, LAND_USE_LABELS, TITLE_LABELS } from '../lib/format';

const verdicts: Record<ParcelStatus, { icon: typeof BadgeCheck; title: string; body: string; tone: string }> = {
  verified: {
    icon: BadgeCheck,
    title: 'This plan number matches a verified parcel',
    body: 'The record has been checked by a registry administrator. Compare the owner initials, title and location below with the documents the seller gave you.',
    tone: 'border-green-200 bg-green-50 text-green-900',
  },
  pending: {
    icon: Clock,
    title: 'This parcel is registered but not yet verified',
    body: 'A surveyor has recorded this parcel, but an administrator has not confirmed it yet. Treat it with caution and ask the land office for confirmation.',
    tone: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  disputed: {
    icon: AlertTriangle,
    title: 'This parcel is under dispute',
    body: 'The registry has flagged a problem with this record. Do not pay for this land until the dispute is resolved.',
    tone: 'border-red-200 bg-red-50 text-red-900',
  },
};

export function VerifyPage() {
  const { planNumber } = useParams();
  const verify = useVerify(planNumber);

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="eyebrow mb-3">Plan verification</p>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Verify a survey plan number</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Enter the plan number printed on the survey plan the seller gave you. Owner names and title numbers
        are partly hidden to protect owners.
      </p>
      <div className="mt-8">
        <VerifyForm key={planNumber} initial={planNumber ?? ''} size="lg" />
      </div>

      <div className="mt-10">
        {!planNumber && (
          <div className="card flex items-start gap-4 p-6 text-sm text-muted">
            <FileSearch className="mt-0.5 size-5 shrink-0 text-brand-500" />
            <p>
              Plan numbers look like <span className="font-mono text-ink">OS/IFC/2023/014</span>. Letter case
              does not matter.
            </p>
          </div>
        )}

        {planNumber && verify.isPending && <PageLoader label="Checking the registry…" />}

        {verify.isError && (
          <Alert tone="error" title="The check could not be completed">
            {verify.error.message}
          </Alert>
        )}

        {verify.data && !verify.data.found && (
          <div className="card p-8 text-center">
            <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-red-50 text-disputed">
              <SearchX className="size-6" />
            </span>
            <h2 className="text-lg font-bold">No parcel found for {verify.data.planNumber}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              This plan number is not in the GeoLandmark registry. Check that you typed it correctly. If it
              is correct, ask the Surveyor General’s office before making any payment.
            </p>
          </div>
        )}

        {verify.data?.found && verify.data.parcel && (() => {
          const parcel = verify.data.parcel;
          const verdict = verdicts[parcel.status];
          const Icon = verdict.icon;
          return (
            <div className="space-y-6">
              <div className={clsx('flex gap-4 rounded-2xl border p-5', verdict.tone)}>
                <Icon className="mt-0.5 size-6 shrink-0" />
                <div>
                  <h2 className="font-bold">{verdict.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed opacity-90">{verdict.body}</p>
                  {parcel.statusNote && <p className="mt-2 text-sm font-medium">Registry note: {parcel.statusNote}</p>}
                </div>
              </div>

              <div className="card grid overflow-hidden md:grid-cols-[1fr_1.1fr]">
                <div className="h-64 md:h-auto">
                  <BaseMap
                    center={[parcel.location.coordinates[1], parcel.location.coordinates[0]]}
                    zoom={17}
                    scrollWheelZoom={false}
                  >
                    <CircleMarker
                      center={[parcel.location.coordinates[1], parcel.location.coordinates[0]]}
                      radius={10}
                      pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#865dff', fillOpacity: 1 }}
                    />
                  </BaseMap>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={parcel.status} />
                    {parcel.isSample && <SampleBadge />}
                  </div>
                  <p className="mt-4 font-mono text-sm text-muted">{verify.data.planNumber}</p>
                  <h3 className="text-xl font-bold">{parcel.title}</h3>
                  <p className="text-sm text-muted">
                    {parcel.address} · {parcel.lga}, {parcel.state}
                  </p>
                  <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    <Fact label="Land use" value={LAND_USE_LABELS[parcel.landUse]} />
                    <Fact label="Area" value={formatArea(parcel.areaSqm)} />
                    <Fact label="Current owner" value={parcel.owner ?? '—'} />
                    <Fact label="Title" value={parcel.titleType ? TITLE_LABELS[parcel.titleType] : '—'} />
                    <Fact label="Title number" value={parcel.titleNumber ?? '—'} mono />
                    <Fact label="Ownership records" value={String(parcel.ownershipRecords)} />
                    <Fact label="Surveyed" value={formatDate(parcel.surveyDate)} />
                    <Fact label="Verified" value={formatDate(parcel.verifiedAt)} />
                  </dl>
                  <Link to={`/parcels/${parcel.id}`} className="btn-outline mt-6 w-full">
                    View full record <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

function Fact({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={clsx('mt-0.5 font-semibold', mono && 'font-mono text-[13px]')}>{value}</dd>
    </div>
  );
}
