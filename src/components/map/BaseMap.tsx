import { clsx } from 'clsx';
import type { LatLngBoundsExpression } from 'leaflet';
import { useEffect, type ReactNode } from 'react';
import { LayersControl, MapContainer, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import { IFE_CENTRAL } from '../../lib/geo';

interface BaseMapProps {
  className?: string;
  children?: ReactNode;
  center?: [number, number];
  zoom?: number;
  bounds?: LatLngBoundsExpression | null;
  scrollWheelZoom?: boolean;
  interactive?: boolean;
}

/** Fits the view to `bounds` whenever they change. */
function FitBounds({ bounds }: { bounds?: LatLngBoundsExpression | null }) {
  const map = useMap();
  const key = bounds ? JSON.stringify(bounds) : '';
  useEffect(() => {
    if (bounds) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 19 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

export function BaseMap({
  className,
  children,
  center = IFE_CENTRAL,
  zoom = 14,
  bounds,
  scrollWheelZoom = true,
  interactive = true,
}: BaseMapProps) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      zoomControl={false}
      scrollWheelZoom={scrollWheelZoom}
      dragging={interactive}
      doubleClickZoom={interactive}
      attributionControl
      className={clsx('h-full w-full', className)}
    >
      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name="Streets">
          <TileLayer
            className="map-street-tile"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="Satellite">
          <TileLayer
            attribution="Imagery &copy; Esri, Maxar, Earthstar Geographics"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maxZoom={19}
          />
        </LayersControl.BaseLayer>
      </LayersControl>
      {interactive && <ZoomControl position="bottomright" />}
      <FitBounds bounds={bounds} />
      {children}
    </MapContainer>
  );
}
