import { circleMarker } from 'leaflet';
import type { FeatureCollection as GeoJsonFeatureCollection } from 'geojson';
import { GeoJSON } from 'react-leaflet';
import type { PublicMapCollection } from '../../api/types';

export function PublicMapLayer({ data }: { data: PublicMapCollection }) {
  return (
    <GeoJSON
      data={data as unknown as GeoJsonFeatureCollection}
      style={(feature) => ({
        color: feature?.properties?.featureType === 'building' ? '#008da8' : '#7c5ce0',
        weight: 1,
        fillColor: feature?.properties?.featureType === 'building' ? '#21b4ca' : '#9b83f1',
        fillOpacity: 0.32,
      })}
      pointToLayer={(_feature, latlng) =>
        circleMarker(latlng, {
          radius: 5,
          color: '#6143c9',
          weight: 2,
          fillColor: '#aa91ff',
          fillOpacity: 0.9,
        })
      }
      onEachFeature={(feature, layer) => {
        const label = document.createElement('span');
        const name = feature.properties?.name;
        const type = feature.properties?.featureType;
        label.textContent = `${name || (type ? type.replaceAll('_', ' ') : 'Mapped building')} · OpenStreetMap (context only)`;
        layer.bindTooltip(label, { sticky: true });
      }}
    />
  );
}
