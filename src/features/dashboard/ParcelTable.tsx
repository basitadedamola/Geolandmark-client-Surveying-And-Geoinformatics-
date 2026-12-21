import { ChevronRight, SquareStack } from 'lucide-react';
import { Link } from 'react-router';
import type { ParcelFeature } from '../../api/types';
import { EmptyState, Spinner } from '../../components/ui/Feedback';
import { SampleBadge, StatusBadge } from '../../components/ui/StatusBadge';
import { formatArea, formatDate, LAND_USE_LABELS } from '../../lib/format';

export function ParcelTable({
  features,
  loading,
  compact = false,
  emptyMessage = 'No parcels found.',
  showSurveyor = false,
}: {
  features: ParcelFeature[];
  loading?: boolean;
  compact?: boolean;
  emptyMessage?: string;
  showSurveyor?: boolean;
}) {
  if (loading) {
    return (
      <div className="flex justify-center p-10 text-muted">
        <Spinner />
      </div>
    );
  }
  if (!features.length) {
    return <EmptyState icon={<SquareStack className="size-5" />} title={emptyMessage} />;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-y border-line bg-canvas text-left text-xs text-muted">
          <tr>
            <th className="px-5 py-2.5 font-medium">Parcel</th>
            {!compact && <th className="px-3 py-2.5 font-medium">Land use</th>}
            <th className="px-3 py-2.5 font-medium">Area</th>
            {showSurveyor && <th className="px-3 py-2.5 font-medium">Surveyor</th>}
            <th className="px-3 py-2.5 font-medium">Status</th>
            {!compact && <th className="px-3 py-2.5 font-medium">Updated</th>}
            <th className="w-8" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {features.map(({ id, properties: parcel }) => (
            <tr key={id} className="group relative hover:bg-canvas">
              <td className="px-5 py-3">
                <Link to={`/parcels/${id}`} className="after:absolute after:inset-0">
                  <span className="block font-mono text-[11px] text-muted">{parcel.planNumber}</span>
                  <span className="font-semibold">{parcel.title}</span>
                </Link>
                {parcel.isSample && !compact && <span className="ml-2"><SampleBadge /></span>}
              </td>
              {!compact && <td className="px-3 py-3 text-muted">{LAND_USE_LABELS[parcel.landUse]}</td>}
              <td className="px-3 py-3 whitespace-nowrap text-muted">{formatArea(parcel.areaSqm)}</td>
              {showSurveyor && <td className="px-3 py-3 text-muted">{parcel.surveyorName ?? '—'}</td>}
              <td className="px-3 py-3"><StatusBadge status={parcel.status} short /></td>
              {!compact && <td className="px-3 py-3 whitespace-nowrap text-muted">{formatDate(parcel.updatedAt)}</td>}
              <td className="pr-4 text-line-strong group-hover:text-ink"><ChevronRight className="size-4" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
