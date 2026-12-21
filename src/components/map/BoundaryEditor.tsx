import { divIcon, type LeafletMouseEvent } from 'leaflet';
import { useMemo } from 'react';
import { Marker, Polygon, Polyline, useMapEvents } from 'react-leaflet';
import type { ParcelFeature, Position } from '../../api/types';
import { toLatLngs } from '../../lib/geo';
import { ParcelLayer } from './ParcelLayer';

const vertexIcon = (first: boolean) =>
  divIcon({
    className: `vertex-handle ${first ? 'vertex-handle-first' : ''}`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

function ClickToAdd({ onAdd }: { onAdd: (point: Position) => void }) {
  useMapEvents({
    click: (event: LeafletMouseEvent) =>
      onAdd([Number(event.latlng.lng.toFixed(7)), Number(event.latlng.lat.toFixed(7))]),
  });
  return null;
}

/**
 * Draws a parcel boundary. Click the map to add a corner, drag a corner to move
 * it. Other registered parcels are shown faintly so boundaries can be traced
 * against their neighbours.
 */
export function BoundaryEditor({
  points,
  onChange,
  neighbours = [],
  invalid = false,
}: {
  points: Position[];
  onChange: (points: Position[]) => void;
  neighbours?: ParcelFeature[];
  invalid?: boolean;
}) {
  const icons = useMemo(() => ({ first: vertexIcon(true), other: vertexIcon(false) }), []);
  const latLngs = toLatLngs(points);
  const color = invalid ? '#dc2626' : '#865dff';

  return (
    <>
      <ParcelLayer features={neighbours} muted />
      <ClickToAdd onAdd={(point) => onChange([...points, point])} />
      {points.length >= 3 ? (
        <Polygon positions={latLngs} pathOptions={{ color, weight: 2.5, fillColor: color, fillOpacity: 0.2 }} interactive={false} />
      ) : (
        points.length === 2 && <Polyline positions={latLngs} pathOptions={{ color, weight: 2.5 }} interactive={false} />
      )}
      {latLngs.map((position, index) => (
        <Marker
          key={index}
          position={position}
          icon={index === 0 ? icons.first : icons.other}
          draggable
          title={`Corner ${index + 1}. Drag to move.`}
          eventHandlers={{
            dragend: (event) => {
              const { lat, lng } = event.target.getLatLng();
              const next = [...points];
              next[index] = [Number(lng.toFixed(7)), Number(lat.toFixed(7))];
              onChange(next);
            },
          }}
        />
      ))}
    </>
  );
}

/** Lets the user click once to place a point, for example a building inside a parcel. */
export function PointPicker({
  value,
  onChange,
}: {
  value: Position | null;
  onChange: (point: Position) => void;
}) {
  const icon = useMemo(() => vertexIcon(false), []);
  return (
    <>
      <ClickToAdd onAdd={onChange} />
      {value && <Marker position={[value[1], value[0]]} icon={icon} interactive={false} />}
    </>
  );
}
