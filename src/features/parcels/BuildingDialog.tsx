import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Polygon } from 'react-leaflet';
import { useAddBuilding } from '../../api/queries';
import type { PolygonGeometry, Position } from '../../api/types';
import { BaseMap } from '../../components/map/BaseMap';
import { PointPicker } from '../../components/map/BoundaryEditor';
import { Dialog } from '../../components/ui/Dialog';
import { Alert } from '../../components/ui/Feedback';
import { Field } from '../../components/ui/Field';
import { BUILDING_USE_LABELS, formatCoordinate } from '../../lib/format';
import { polygonLatLngs } from '../../lib/geo';
import { buildingSchema, type BuildingOutput, type BuildingValues } from './schemas';

export function BuildingDialog({
  parcelId,
  boundary,
  open,
  onClose,
}: {
  parcelId: string;
  boundary: PolygonGeometry;
  open: boolean;
  onClose: () => void;
}) {
  const mutation = useAddBuilding(parcelId);
  const [location, setLocation] = useState<Position | null>(null);
  const [locationError, setLocationError] = useState('');
  const form = useForm<BuildingValues, unknown, BuildingOutput>({
    resolver: zodResolver(buildingSchema),
    defaultValues: { name: '', buildingUse: 'residential', storeys: '1', yearBuilt: '' },
  });
  const { errors } = form.formState;
  const latLngs = polygonLatLngs(boundary);

  const submit = form.handleSubmit((values) => {
    if (!location) {
      setLocationError('Click inside the parcel on the map to place the building');
      return;
    }
    mutation.mutate(
      {
        name: values.name,
        buildingUse: values.buildingUse,
        storeys: values.storeys,
        yearBuilt: values.yearBuilt ? Number(values.yearBuilt) : undefined,
        location: { type: 'Point', coordinates: location },
      },
      {
        onSuccess: () => {
          form.reset();
          setLocation(null);
          onClose();
        },
      },
    );
  });

  return (
    <Dialog open={open} onClose={onClose} title="Add a building" description="Click inside the parcel to mark where the building stands." wide>
      <form onSubmit={submit} className="grid gap-5 md:grid-cols-2" noValidate>
        <div>
          <div className="h-72 overflow-hidden rounded-xl border border-line">
            <BaseMap bounds={latLngs}>
              <Polygon positions={latLngs} pathOptions={{ color: '#009fbd', fillOpacity: 0.15, weight: 2 }} interactive={false} />
              <PointPicker
                value={location}
                onChange={(point) => {
                  setLocation(point);
                  setLocationError('');
                }}
              />
            </BaseMap>
          </div>
          <p className={`mt-2 text-xs ${locationError ? 'font-medium text-disputed' : 'text-muted'}`}>
            {locationError || (location ? `Placed at ${formatCoordinate(location)}` : 'No location chosen yet')}
          </p>
        </div>
        <div className="space-y-4">
          <Field label="Building name" error={errors.name?.message}>
            <input className="input" placeholder="Main house" {...form.register('name')} />
          </Field>
          <Field label="Use" error={errors.buildingUse?.message}>
            <select className="input" {...form.register('buildingUse')}>
              {Object.entries(BUILDING_USE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Storeys" error={errors.storeys?.message}>
              <input className="input" type="number" min={1} max={100} {...form.register('storeys')} />
            </Field>
            <Field label="Year built" optional error={errors.yearBuilt?.message}>
              <input className="input" inputMode="numeric" placeholder="2015" {...form.register('yearBuilt')} />
            </Field>
          </div>
          {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving…' : 'Add building'}
            </button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
