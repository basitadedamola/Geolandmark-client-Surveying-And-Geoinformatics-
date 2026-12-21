import { divIcon } from 'leaflet';
import { Marker, Tooltip } from 'react-leaflet';
import logoMark from '../../assets/logo.svg';

const parcelIcon = divIcon({
  className: 'geo-landmark-map-icon',
  html: `<span><img src="${logoMark}" alt="" /></span>`,
  iconSize: [42, 42],
  iconAnchor: [21, 21],
});

export function ParcelMarker({ position, planNumber }: { position: [number, number]; planNumber: string }) {
  return (
    <Marker position={position} icon={parcelIcon} zIndexOffset={1000} riseOnHover>
      <Tooltip direction="top" offset={[0, -18]}>{planNumber}</Tooltip>
    </Marker>
  );
}
