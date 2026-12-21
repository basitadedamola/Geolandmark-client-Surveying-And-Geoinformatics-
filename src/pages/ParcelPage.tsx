import { clsx } from 'clsx';
import {
  ArrowLeft,
  ArrowLeftRight,
  Building2,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { CircleMarker, Polygon, Tooltip } from 'react-leaflet';
import { Link, useNavigate, useParams } from 'react-router';
import { useDeleteBuilding, useDeleteParcel, useParcel } from '../api/queries';
import { ApiError } from '../api/client';
import { BaseMap } from '../components/map/BaseMap';
import { Alert, PageLoader } from '../components/ui/Feedback';
import { SampleBadge, StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../features/auth/authContext';
import { BuildingDialog } from '../features/parcels/BuildingDialog';
import { ParcelStatusPanel } from '../features/parcels/ParcelStatusPanel';
import { TransferDialog } from '../features/parcels/TransferDialog';
import {
  BUILDING_USE_LABELS,
  formatArea,
  formatCoordinate,
  formatDate,
  LAND_USE_LABELS,
  OWNER_TYPE_LABELS,
  STATUS_COLORS,
  TITLE_LABELS,
} from '../lib/format';
import { lngLatToUtm, polygonLatLngs } from '../lib/geo';

export function ParcelPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const parcel = useParcel(id);
  const deleteParcel = useDeleteParcel();
  const deleteBuilding = useDeleteBuilding(id ?? '');
  const [dialog, setDialog] = useState<'transfer' | 'building' | null>(null);

  if (parcel.isPending) return <PageLoader label="Loading parcel record…" />;
  if (parcel.isError) {
    const missing = parcel.error instanceof ApiError && [400, 404].includes(parcel.error.status);
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Alert tone="error" title={missing ? 'Parcel not found' : 'Could not load this parcel'}>
          {missing ? 'This record does not exist or has been removed.' : parcel.error.message}
        </Alert>
        <Link to="/map" className="btn-outline mt-6">
          <ArrowLeft className="size-4" /> Back to the map
        </Link>
      </div>
    );
  }

  const record = parcel.data;
  const latLngs = polygonLatLngs(record.boundary);
  const corners = record.boundary.coordinates[0]!.slice(0, -1);

  function remove() {
    if (!window.confirm(`Delete parcel ${record.planNumber}? This removes its ownership history and buildings.`)) return;
    deleteParcel.mutate(record.id, { onSuccess: () => navigate('/dashboard/parcels') });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/map" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Parcel map
      </Link>

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={record.status} />
            {record.isSample && <SampleBadge />}
          </div>
          <p className="mt-3 font-mono text-sm text-muted">{record.planNumber}</p>
          <h1 className="text-3xl font-bold tracking-tight">{record.title}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-muted">
            <MapPin className="size-4" /> {record.address} · {record.lga}, {record.state}
          </p>
        </div>
        {record.canEdit && (
          <div className="flex flex-wrap gap-2">
            <Link to={`/dashboard/parcels/${record.id}/edit`} className="btn-outline">
              <Pencil className="size-4" /> Edit
            </Link>
            <button type="button" className="btn-outline" onClick={() => setDialog('transfer')}>
              <ArrowLeftRight className="size-4" /> Transfer
            </button>
            <button type="button" className="btn-outline" onClick={() => setDialog('building')}>
              <Plus className="size-4" /> Building
            </button>
            <button type="button" className="btn-ghost text-disputed hover:bg-red-50 hover:text-disputed" onClick={remove} disabled={deleteParcel.isPending}>
              <Trash2 className="size-4" /> Delete
            </button>
          </div>
        )}
      </div>

      {record.status === 'disputed' && record.statusNote && (
        <div className="mt-6">
          <Alert tone="error" title="This parcel is under dispute">{record.statusNote}</Alert>
        </div>
      )}
      {deleteParcel.isError && (
        <div className="mt-6">
          <Alert tone="error">{deleteParcel.error.message}</Alert>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="card h-[420px] overflow-hidden">
            <BaseMap bounds={latLngs}>
              <Polygon
                positions={latLngs}
                pathOptions={{ color: STATUS_COLORS[record.status], weight: 2.5, fillOpacity: 0.25 }}
              />
              {record.buildings.map((building) => (
                <CircleMarker
                  key={building.id}
                  center={[building.location.coordinates[1], building.location.coordinates[0]]}
                  radius={7}
                  pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#865dff', fillOpacity: 1 }}
                >
                  <Tooltip>{building.name}</Tooltip>
                </CircleMarker>
              ))}
            </BaseMap>
          </div>

          <section className="card p-6">
            <h2 className="font-semibold">Parcel details</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
              <Fact label="Area" value={formatArea(record.areaSqm)} />
              <Fact label="Land use" value={LAND_USE_LABELS[record.landUse]} />
              <Fact label="Zoning" value={record.zoning ?? '—'} />
              <Fact label="Survey date" value={formatDate(record.surveyDate)} />
              <Fact label="Surveyor" value={record.surveyorName ?? '—'} />
              <Fact label="Verified" value={formatDate(record.verifiedAt)} />
              <Fact label="Centre point" value={formatCoordinate(record.location.coordinates)} mono className="sm:col-span-3" />
            </dl>
            {record.legalDescription && (
              <div className="mt-5 border-t border-line pt-5">
                <h3 className="text-xs text-muted">Legal description</h3>
                <p className="mt-1 text-sm leading-relaxed">{record.legalDescription}</p>
              </div>
            )}
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between p-6 pb-4">
              <h2 className="font-semibold">Boundary corners</h2>
              <span className="text-xs text-muted">WGS 84 and Minna / UTM zone 31N</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-y border-line bg-canvas text-left text-xs text-muted">
                  <tr>
                    <th className="px-6 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">Latitude</th>
                    <th className="px-3 py-2 font-medium">Longitude</th>
                    <th className="px-3 py-2 font-medium">Easting (m)</th>
                    <th className="px-6 py-2 font-medium">Northing (m)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line font-mono text-[13px]">
                  {corners.map((corner, index) => {
                    const [easting, northing] = lngLatToUtm(corner);
                    return (
                      <tr key={index}>
                        <td className="px-6 py-2 text-muted">{index + 1}</td>
                        <td className="px-3 py-2">{corner[1].toFixed(6)}</td>
                        <td className="px-3 py-2">{corner[0].toFixed(6)}</td>
                        <td className="px-3 py-2">{easting.toFixed(2)}</td>
                        <td className="px-6 py-2">{northing.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          {user?.role === 'admin' && user.status === 'active' && (
            <section className="card border-accent-200 p-6">
              <h2 className="font-semibold">Registry review</h2>
              <p className="mt-1 mb-4 text-sm text-muted">Only administrators can change a record’s status.</p>
              <ParcelStatusPanel parcelId={record.id} status={record.status} />
            </section>
          )}

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Current owner</h2>
              {!user && (
                <span className="inline-flex items-center gap-1 text-xs text-muted" title="Sign in to see full owner details">
                  <Lock className="size-3" /> Partly hidden
                </span>
              )}
            </div>
            {record.owner ? (
              <dl className="mt-4 space-y-3 text-sm">
                <Fact label="Name" value={record.owner.name ?? '—'} />
                <Fact label="Type" value={record.owner.type ? OWNER_TYPE_LABELS[record.owner.type] : '—'} />
                <Fact label="Title" value={record.titleType ? TITLE_LABELS[record.titleType] : '—'} />
                <Fact label="Title number" value={record.titleNumber ?? '—'} mono />
                {user && <Fact label="Phone" value={record.owner.phone ?? '—'} />}
                {user && <Fact label="Email" value={record.owner.email ?? '—'} />}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-muted">No owner recorded.</p>
            )}
          </section>

          <section className="card p-6">
            <h2 className="font-semibold">Ownership history</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-line pl-5">
              {record.ownershipHistory.map((entry) => (
                <li key={entry.id} className="relative">
                  <span className={clsx('absolute top-1 -left-[27px] size-3 rounded-full ring-4 ring-white', entry.isCurrent ? 'bg-brand-500' : 'bg-line-strong')} />
                  <p className="text-sm font-semibold">
                    {entry.ownerName}
                    {entry.isCurrent && <span className="ml-2 text-xs font-medium text-brand-600">Current</span>}
                  </p>
                  <p className="text-xs text-muted">
                    {TITLE_LABELS[entry.titleType]}
                    {entry.titleNumber && <> · <span className="font-mono">{entry.titleNumber}</span></>}
                  </p>
                  <p className="text-xs text-muted">Acquired {formatDate(entry.acquiredOn)}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="card p-6">
            <h2 className="font-semibold">Buildings</h2>
            {record.buildings.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No buildings recorded on this parcel.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {record.buildings.map((building) => (
                  <li key={building.id} className="flex items-start gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-accent-50 text-accent-600">
                      <Building2 className="size-4" />
                    </span>
                    <div className="flex-1 text-sm">
                      <p className="font-semibold">{building.name}</p>
                      <p className="text-xs text-muted">
                        {BUILDING_USE_LABELS[building.buildingUse]} · {building.storeys} {building.storeys === 1 ? 'storey' : 'storeys'}
                        {building.yearBuilt && ` · built ${building.yearBuilt}`}
                      </p>
                    </div>
                    {record.canEdit && (
                      <button
                        type="button"
                        className="btn-ghost p-1.5"
                        aria-label={`Remove ${building.name}`}
                        onClick={() => window.confirm(`Remove ${building.name}?`) && deleteBuilding.mutate(building.id)}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {record.canEdit && (
        <>
          <TransferDialog parcelId={record.id} open={dialog === 'transfer'} onClose={() => setDialog(null)} />
          <BuildingDialog parcelId={record.id} boundary={record.boundary} open={dialog === 'building'} onClose={() => setDialog(null)} />
        </>
      )}
    </div>
  );
}

function Fact({ label, value, mono = false, className }: { label: string; value: string; mono?: boolean; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={clsx('mt-0.5 font-semibold', mono && 'font-mono text-[13px]')}>{value}</dd>
    </div>
  );
}
