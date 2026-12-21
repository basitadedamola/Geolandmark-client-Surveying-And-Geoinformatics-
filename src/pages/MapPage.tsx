import { clsx } from 'clsx';
import { ArrowRight, Building2, Layers, MapPin, Search, X } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useParcels, usePublicMapFeatures } from '../api/queries';
import type { LandUse, ParcelFeature, ParcelStatus, PublicMapFeature } from '../api/types';
import { BaseMap } from '../components/map/BaseMap';
import { ParcelLayer, type ColorMode } from '../components/map/ParcelLayer';
import { PublicMapLayer } from '../components/map/PublicMapLayer';
import { Alert, EmptyState, Spinner } from '../components/ui/Feedback';
import { SampleBadge, StatusBadge } from '../components/ui/StatusBadge';
import {
  formatArea,
  LAND_USE_COLORS,
  LAND_USE_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
} from '../lib/format';
import { centerOfLatLngs, IFE_CENTRAL, polygonLatLngs } from '../lib/geo';

export function MapPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [landUse, setLandUse] = useState<LandUse | ''>('');
  const [status, setStatus] = useState<ParcelStatus | ''>('');
  const [colorBy, setColorBy] = useState<ColorMode>('status');
  const [panelOpen, setPanelOpen] = useState(true);
  const [showPublicBuildings, setShowPublicBuildings] = useState(true);
  const search = useDeferredValue(q);

  const parcels = useParcels({ q: search, landUse, status });
  const publicMap = usePublicMapFeatures();
  const features = useMemo(() => parcels.data?.features ?? [], [parcels.data]);
  const publicFeatures = useMemo(() => publicMap.data?.features ?? [], [publicMap.data]);
  const selectedId = params.get('parcel');
  const selected = features.find((feature) => feature.id === selectedId) ?? null;

  const mapView = useMemo(() => {
    const allPoints = features.flatMap((feature) => polygonLatLngs(feature.geometry));
    const visiblePoints = selected
      ? polygonLatLngs(selected.geometry)
      : showPublicBuildings
        ? [...allPoints, ...publicFeatures.flatMap(publicFeaturePoints)]
        : allPoints;
    return {
      bounds: visiblePoints.length ? visiblePoints : null,
      center: centerOfLatLngs(visiblePoints) ?? IFE_CENTRAL,
    };
  }, [features, publicFeatures, selected, showPublicBuildings]);

  function select(feature: ParcelFeature | null) {
    const next = new URLSearchParams(params);
    if (feature) next.set('parcel', feature.id);
    else next.delete('parcel');
    setParams(next, { replace: true });
  }

  const legend =
    colorBy === 'status'
      ? (Object.keys(STATUS_COLORS) as ParcelStatus[]).map((key) => ({ key, label: STATUS_LABELS[key], color: STATUS_COLORS[key] }))
      : (Object.keys(LAND_USE_COLORS) as LandUse[]).map((key) => ({ key, label: LAND_USE_LABELS[key], color: LAND_USE_COLORS[key] }));

  return (
    <div className="relative flex h-full">
      <aside
        className={clsx(
          'absolute inset-y-0 left-0 z-[600] flex w-full max-w-sm flex-col border-r border-line bg-white transition-transform sm:relative sm:translate-x-0',
          panelOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">Parcel registry</h1>
            <button type="button" className="btn-ghost p-1.5 sm:hidden" onClick={() => setPanelOpen(false)} aria-label="Hide list">
              <X className="size-5" />
            </button>
          </div>
          <label className="relative block">
            <span className="sr-only">Search parcels</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-line-strong" />
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Plan number, address or owner" className="input pl-9" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <select value={landUse} onChange={(event) => setLandUse(event.target.value as LandUse | '')} className="input py-2" aria-label="Filter by land use">
              <option value="">All land uses</option>
              {Object.entries(LAND_USE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <select value={status} onChange={(event) => setStatus(event.target.value as ParcelStatus | '')} className="input py-2" aria-label="Filter by status">
              <option value="">All statuses</option>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1.5">
              {parcels.isFetching && <Spinner className="size-3.5" />}
              {features.length} {features.length === 1 ? 'parcel' : 'parcels'}
            </span>
            <div className="inline-flex rounded-lg bg-canvas p-0.5" role="group" aria-label="Colour parcels by">
              {(['status', 'landUse'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setColorBy(mode)}
                  aria-pressed={colorBy === mode}
                  className={clsx('rounded-md px-2.5 py-1 font-medium', colorBy === mode ? 'bg-white text-ink shadow-sm' : 'text-muted')}
                >
                  {mode === 'status' ? 'Status' : 'Land use'}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-canvas/60 p-3">
            <button
              type="button"
              aria-pressed={showPublicBuildings}
              onClick={() => setShowPublicBuildings((visible) => !visible)}
              className="flex w-full items-center justify-between gap-3 text-left text-xs font-semibold text-ink"
            >
              <span className="flex items-center gap-2"><Building2 className="size-4 text-brand-600" /> OpenStreetMap buildings</span>
              <span className="font-mono text-muted">{publicFeatures.length.toLocaleString()}</span>
            </button>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              Public map context only. These footprints are not registered parcel boundaries or proof of ownership.{' '}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">© OpenStreetMap contributors</a>
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {parcels.isError && (
            <div className="p-4">
              <Alert tone="error" title="Could not load parcels">{parcels.error.message}</Alert>
            </div>
          )}
          {parcels.isSuccess && features.length === 0 && (
            <EmptyState icon={<MapPin className="size-5" />} title="No parcels match">
              Try a different plan number or clear the filters.
            </EmptyState>
          )}
          <ul className="divide-y divide-line">
            {features.map((feature) => {
              const parcel = feature.properties;
              return (
                <li key={feature.id}>
                  <button
                    type="button"
                    onClick={() => select(feature)}
                    className={clsx('flex w-full gap-3 px-4 py-3.5 text-left transition-colors hover:bg-canvas', feature.id === selectedId && 'bg-brand-50 hover:bg-brand-50')}
                  >
                    <span className="mt-1 size-3 shrink-0 rounded-sm" style={{ background: colorBy === 'status' ? STATUS_COLORS[parcel.status] : LAND_USE_COLORS[parcel.landUse] }} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[11px] text-muted">{parcel.planNumber}</span>
                      <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                        <span className="truncate">{parcel.title}</span>
                        {parcel.isSample && <SampleBadge />}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {LAND_USE_LABELS[parcel.landUse]} · {formatArea(parcel.areaSqm)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      <div className="relative flex-1">
        <BaseMap center={mapView.center} bounds={mapView.bounds}>
          {showPublicBuildings && publicFeatures.length > 0 && <PublicMapLayer data={publicMap.data!} />}
          <ParcelLayer features={features} selectedId={selectedId} onSelect={select} colorBy={colorBy} />
        </BaseMap>

        {!panelOpen && (
          <button type="button" onClick={() => setPanelOpen(true)} className="btn-outline absolute top-4 left-4 z-[500] shadow-sm">
            <Layers className="size-4" /> Show list
          </button>
        )}

        <div className="absolute bottom-6 left-4 z-[500] hidden rounded-xl border border-line bg-white/95 p-3 shadow-sm backdrop-blur md:block">
          <p className="eyebrow mb-2 text-muted">{colorBy === 'status' ? 'Status' : 'Land use'}</p>
          <ul className="space-y-1">
            {legend.map((item) => (
              <li key={item.key} className="flex items-center gap-2 text-xs">
                <span className="size-3 rounded-sm" style={{ background: item.color }} />
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        {selected && (
          <div className="absolute top-4 right-4 left-4 z-[700] sm:left-auto sm:w-96">
            <div className="card p-5 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.properties.status} />
                  {selected.properties.isSample && <SampleBadge />}
                </div>
                <button type="button" onClick={() => select(null)} className="btn-ghost -m-1.5 p-1.5" aria-label="Close details">
                  <X className="size-4" />
                </button>
              </div>
              <p className="mt-3 font-mono text-xs text-muted">{selected.properties.planNumber}</p>
              <h2 className="text-lg font-bold">{selected.properties.title}</h2>
              <p className="text-sm text-muted">{selected.properties.address}</p>
              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="text-xs text-muted">Area</dt>
                  <dd className="font-semibold">{formatArea(selected.properties.areaSqm)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Land use</dt>
                  <dd className="font-semibold">{LAND_USE_LABELS[selected.properties.landUse]}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Buildings</dt>
                  <dd className="flex items-center gap-1 font-semibold">
                    <Building2 className="size-3.5 text-muted" /> {selected.properties.buildingCount}
                  </dd>
                </div>
              </dl>
              <Link to={`/parcels/${selected.id}`} className="btn-primary mt-4 w-full">
                Open record <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function publicFeaturePoints(feature: PublicMapFeature): [number, number][] {
  const toLatLng = ([lng, lat]: [number, number]): [number, number] => [lat, lng];
  const { geometry } = feature;
  if (geometry.type === 'Point') {
    return [toLatLng(geometry.coordinates)];
  }
  if (geometry.type === 'Polygon') {
    return geometry.coordinates[0]?.map(toLatLng) ?? [];
  }
  return geometry.coordinates.flatMap((polygon) => polygon[0]?.map(toLatLng) ?? []);
}
