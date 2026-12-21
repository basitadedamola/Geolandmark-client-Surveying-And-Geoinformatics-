import { ArrowRight, BadgeCheck, Clock, Plus, SquareStack, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';
import { useParcels, useStats } from '../../api/queries';
import { Alert } from '../../components/ui/Feedback';
import { useAuth } from '../../features/auth/authContext';
import { ParcelTable } from '../../features/dashboard/ParcelTable';
import { PageHeader } from '../../layouts/DashboardLayout';
import { formatArea, formatNumber, LAND_USE_COLORS, LAND_USE_LABELS } from '../../lib/format';

export function OverviewPage() {
  const { user } = useAuth();
  const stats = useStats();
  const isAdmin = user?.role === 'admin';
  const mine = useParcels({ mine: !isAdmin });
  const firstName = user?.fullName.split(' ')[0];
  const features = mine.data?.features ?? [];
  const recent = features.slice(0, 5);
  const counts = { verified: 0, pending: 0, disputed: 0 };
  for (const feature of features) counts[feature.properties.status] += 1;
  const maxLandUse = Math.max(1, ...(stats.data?.byLandUse ?? []).map((row) => row.parcels));

  const cards = [
    {
      label: isAdmin ? 'Parcels in registry' : 'My parcels',
      value: isAdmin ? stats.data?.parcels : mine.data ? features.length : undefined,
      icon: SquareStack,
      tone: 'bg-brand-50 text-brand-600',
    },
    { label: 'Verified', value: isAdmin ? stats.data?.verified : mine.data && counts.verified, icon: BadgeCheck, tone: 'bg-green-50 text-verified' },
    { label: 'Awaiting verification', value: isAdmin ? stats.data?.pending : mine.data && counts.pending, icon: Clock, tone: 'bg-amber-50 text-pending' },
    { label: 'Disputed', value: isAdmin ? stats.data?.disputed : mine.data && counts.disputed, icon: TriangleAlert, tone: 'bg-red-50 text-disputed' },
  ];

  return (
    <>
      <PageHeader
        eyebrow={isAdmin ? 'Registry administration' : 'Surveyor workspace'}
        title={`Welcome back, ${firstName}`}
        description={
          isAdmin
            ? 'Review new records and keep the registry accurate.'
            : 'Record parcels from your survey plans and track their verification.'
        }
        actions={
          user?.status === 'active' && (
            <Link to="/dashboard/parcels/new" className="btn-primary">
              <Plus className="size-4" /> Register parcel
            </Link>
          )
        }
      />

      {user?.status === 'pending' && (
        <div className="mb-8">
          <Alert tone="warning" title="Your account is waiting for approval">
            A registry administrator needs to approve your surveyor account before you can add parcels. You can
            still browse the registry in the meantime.
          </Alert>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card p-5">
            <span className={`flex size-10 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="size-5" />
            </span>
            <p className="mt-4 text-3xl font-bold tracking-tight">
              {typeof value === 'number' ? formatNumber(value) : '—'}
            </p>
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between p-5">
            <h2 className="font-semibold">{isAdmin ? 'Latest records' : 'My latest records'}</h2>
            <Link
              to="/dashboard/parcels"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          <ParcelTable
            features={recent}
            loading={mine.isPending}
            compact
            emptyMessage="You have not registered any parcels yet."
          />
        </section>

        <section className="card p-5">
          <h2 className="font-semibold">Registry by land use</h2>
          <p className="text-sm text-muted">
            {stats.data
              ? `${formatArea(stats.data.totalAreaSqm)} across ${formatNumber(stats.data.parcels)} parcels`
              : 'Loading…'}
          </p>
          <ul className="mt-5 space-y-3">
            {(stats.data?.byLandUse ?? []).map((row) => (
              <li key={row.landUse}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{LAND_USE_LABELS[row.landUse]}</span>
                  <span className="text-muted">{row.parcels}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(row.parcels / maxLandUse) * 100}%`,
                      background: LAND_USE_COLORS[row.landUse],
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
