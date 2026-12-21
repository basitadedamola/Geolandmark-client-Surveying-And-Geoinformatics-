import { Fragment } from 'react';
import { Polygon, Tooltip } from 'react-leaflet';
import type { ParcelFeature } from '../../api/types';
import { LAND_USE_COLORS, STATUS_COLORS } from '../../lib/format';
import { polygonLatLngs } from '../../lib/geo';
import { ParcelMarker } from './ParcelMarker';

export type ColorMode = 'status' | 'landUse';

export function ParcelLayer({
  features,
  selectedId,
  onSelect,
  colorBy = 'status',
  muted = false,
}: {
  features: ParcelFeature[];
  selectedId?: string | null;
  onSelect?: (feature: ParcelFeature) => void;
  colorBy?: ColorMode;
  muted?: boolean;
}) {
  return (
    <>
      {features.map((feature) => {
        const { properties } = feature;
        const [lng, lat] = properties.location.coordinates;
        const color = muted
          ? '#6a6a6a'
          : colorBy === 'status'
            ? STATUS_COLORS[properties.status]
            : LAND_USE_COLORS[properties.landUse];
        const selected = feature.id === selectedId;
        return (
          <Fragment key={`${feature.id}-${selected}-${colorBy}`}>
            <Polygon
              positions={polygonLatLngs(feature.geometry)}
              pathOptions={{
                color: selected ? '#1b1b1b' : color,
                weight: selected ? 3 : 1.5,
                fillColor: color,
                fillOpacity: muted ? 0.12 : selected ? 0.55 : 0.35,
                dashArray: muted ? '4 4' : undefined,
              }}
              eventHandlers={onSelect ? { click: () => onSelect(feature) } : undefined}
              interactive={Boolean(onSelect) || muted}
            >
              <Tooltip sticky direction="top" offset={[0, -6]}>
                <span className="font-mono text-[11px]">{properties.planNumber}</span>
                <br />
                <span className="font-semibold">{properties.title}</span>
              </Tooltip>
            </Polygon>
            <ParcelMarker position={[lat, lng]} planNumber={properties.planNumber} />
          </Fragment>
        );
      })}
    </>
  );
}
