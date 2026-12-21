import { ArrowRight, BadgeCheck, Building2, ClipboardCheck, Layers, MapPinned, Search, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { useParcels, useStats } from '../api/queries';
import { BaseMap } from '../components/map/BaseMap';
import { ParcelLayer } from '../components/map/ParcelLayer';
import { VerifyForm } from '../features/parcels/VerifyForm';
import { formatArea, formatNumber } from '../lib/format';
import { centerOfLatLngs, IFE_CENTRAL, polygonLatLngs } from '../lib/geo';

const steps = [
  {
    icon: MapPinned,
    title: 'Surveyors record',
    body: 'Licensed surveyors draw each parcel boundary on the map or enter corner coordinates from the survey plan, with owner and title details.',
  },
  {
    icon: ClipboardCheck,
    title: 'The registry checks',
    body: 'Invalid shapes and boundaries that overlap a registered parcel are rejected at entry. An administrator then verifies or flags each record.',
  },
  {
    icon: ShieldCheck,
    title: 'Buyers verify',
    body: 'Anyone can enter a survey plan number to see whether the parcel exists, where it is, its status and how many times it has changed hands.',
  },
];

export function HomePage() {
  const stats = useStats();
  const parcels = useParcels();
  const features = parcels.data?.features ?? [];
  const points = features.flatMap((feature) => polygonLatLngs(feature.geometry));
  const parcelCenter = centerOfLatLngs(points);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div className="flex flex-col justify-center">
            <p className="eyebrow mb-5 inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent-500" /> Ife Central LGA · Osun State
            </p>
            <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Check the land <span className="text-brand-500">before</span> you pay for it.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              GeoLandmark puts parcel boundaries, ownership and building records on one map, so a survey plan
              number can be checked in seconds instead of weeks of visits to the land office.
            </p>
            <div className="mt-8 max-w-xl">
              <VerifyForm size="lg" />
              <p className="mt-3 text-xs text-muted">
                Try <span className="font-mono text-ink">SAMPLE/IFC/2023/001</span>, a demonstration record.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 -z-0 rounded-[2rem] bg-gradient-to-br from-brand-100 via-white to-accent-100" />
            <div className="relative h-[420px] overflow-hidden rounded-3xl border border-line shadow-xl shadow-brand-900/5 lg:h-full lg:min-h-[480px]">
              <BaseMap center={parcelCenter ?? IFE_CENTRAL} bounds={points.length ? points : null} zoom={14} scrollWheelZoom={false}>
                <ParcelLayer features={features} />
              </BaseMap>
              <div className="pointer-events-none absolute bottom-4 left-4 z-[500] rounded-xl border border-line bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
                <p className="eyebrow">Live registry</p>
                <p className="mt-0.5 text-sm font-semibold">
                  {parcels.data ? `${formatNumber(parcels.data.features.length)} parcels on the map` : 'Loading parcels…'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-canvas">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-4 py-10 sm:px-6 lg:grid-cols-4">
          {[
            { label: 'Registered parcels', value: stats.data ? formatNumber(stats.data.parcels) : '—', icon: Layers },
            { label: 'Verified records', value: stats.data ? formatNumber(stats.data.verified) : '—', icon: BadgeCheck },
            { label: 'Buildings mapped', value: stats.data ? formatNumber(stats.data.buildings) : '—', icon: Building2 },
            { label: 'Land area recorded', value: stats.data ? formatArea(stats.data.totalAreaSqm) : '—', icon: MapPinned },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-4 p-4">
              <span className="flex size-11 items-center justify-center rounded-xl bg-white text-brand-600 ring-1 ring-line">
                <Icon className="size-5" />
              </span>
              <div>
                <dd className="text-2xl font-bold tracking-tight">{value}</dd>
                <dt className="text-sm text-muted">{label}</dt>
              </div>
            </div>
          ))}
        </dl>
        {stats.data?.hasSampleData && (
          <p className="mx-auto max-w-7xl px-4 pb-8 text-xs text-muted sm:px-6">
            The registry currently includes sample records for demonstration. They are labelled “Sample data”
            and are not real survey records.
          </p>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow mb-3">How it works</p>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            From survey plan to a record anyone can check
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <li key={title} className="card relative p-6">
              <span className="absolute top-6 right-6 font-mono text-xs text-line-strong">0{index + 1}</span>
              <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                <Icon className="size-5" />
              </span>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 overflow-hidden rounded-3xl bg-ink p-8 text-white sm:p-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow mb-3 text-brand-300">Undergraduate research · 2023</p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Creation of a Web GIS for Land and Building Management
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/70">
              Land information in many Surveyor General offices in Nigeria is still manual, scattered and hard
              to verify. This project shows an end-to-end workflow for collecting, validating, storing, querying
              and visualising land records in the browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to="/about" className="btn bg-white text-ink hover:bg-brand-50">
              Read about the research <ArrowRight className="size-4" />
            </Link>
            <Link to="/map" className="btn border border-white/20 text-white hover:bg-white/10">
              <Search className="size-4" /> Explore the map
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
