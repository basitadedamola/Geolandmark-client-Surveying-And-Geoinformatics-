import type { BuildingUse, LandUse, OwnerType, ParcelStatus, TitleType } from '../api/types';

export const LAND_USE_LABELS: Record<LandUse, string> = {
  residential: 'Residential',
  commercial: 'Commercial',
  industrial: 'Industrial',
  institutional: 'Institutional',
  agricultural: 'Agricultural',
  recreational: 'Recreational',
  mixed_use: 'Mixed use',
};

export const STATUS_LABELS: Record<ParcelStatus, string> = {
  verified: 'Verified',
  pending: 'Awaiting verification',
  disputed: 'Disputed',
};

export const TITLE_LABELS: Record<TitleType, string> = {
  certificate_of_occupancy: 'Certificate of Occupancy',
  governors_consent: 'Governor’s Consent',
  deed_of_assignment: 'Deed of Assignment',
  registered_conveyance: 'Registered Conveyance',
  customary: 'Customary right',
};

export const OWNER_TYPE_LABELS: Record<OwnerType, string> = {
  individual: 'Individual',
  corporate: 'Company',
  family: 'Family',
  government: 'Government',
};

export const BUILDING_USE_LABELS: Record<BuildingUse, string> = {
  residential: 'Residential',
  commercial: 'Commercial',
  industrial: 'Industrial',
  institutional: 'Institutional',
  religious: 'Religious',
  mixed_use: 'Mixed use',
  other: 'Other',
};

/** Colours for land use on the map and in charts. */
export const LAND_USE_COLORS: Record<LandUse, string> = {
  residential: '#009fbd',
  commercial: '#865dff',
  industrial: '#64748b',
  institutional: '#0ea5e9',
  agricultural: '#16a34a',
  recreational: '#84cc16',
  mixed_use: '#d946ef',
};

export const STATUS_COLORS: Record<ParcelStatus, string> = {
  verified: '#16a34a',
  pending: '#d97706',
  disputed: '#dc2626',
};

const number = new Intl.NumberFormat('en-NG');

export function formatArea(sqm: number) {
  if (sqm >= 10_000) return `${(sqm / 10_000).toFixed(2)} ha`;
  return `${number.format(Math.round(sqm))} m²`;
}

export function formatNumber(value: number) {
  return number.format(value);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatCoordinate([lng, lat]: [number, number]) {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(5)}° ${ns}, ${Math.abs(lng).toFixed(5)}° ${ew}`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}
