export type Role = 'admin' | 'surveyor';
export type UserStatus = 'pending' | 'active' | 'suspended';
export type ParcelStatus = 'pending' | 'verified' | 'disputed';
export type LandUse =
  | 'residential'
  | 'commercial'
  | 'industrial'
  | 'institutional'
  | 'agricultural'
  | 'recreational'
  | 'mixed_use';
export type OwnerType = 'individual' | 'corporate' | 'family' | 'government';
export type TitleType =
  | 'certificate_of_occupancy'
  | 'governors_consent'
  | 'deed_of_assignment'
  | 'registered_conveyance'
  | 'customary';
export type BuildingUse =
  | 'residential'
  | 'commercial'
  | 'industrial'
  | 'institutional'
  | 'religious'
  | 'mixed_use'
  | 'other';

export type Position = [number, number]; // [longitude, latitude]

export interface PolygonGeometry {
  type: 'Polygon';
  coordinates: Position[][];
}

export interface PointGeometry {
  type: 'Point';
  coordinates: Position;
}

export interface MultiPolygonGeometry {
  type: 'MultiPolygon';
  coordinates: Position[][][];
}

export type PublicMapGeometry = PolygonGeometry | MultiPolygonGeometry | PointGeometry;

export interface PublicMapFeature {
  type: 'Feature';
  id: string;
  geometry: PublicMapGeometry;
  properties: {
    name: string | null;
    featureType: string;
    source: 'OpenStreetMap';
    tags: Record<string, string>;
    sourceUrl: string;
  };
}

export interface PublicMapCollection {
  type: 'FeatureCollection';
  features: PublicMapFeature[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  status: UserStatus;
  surconNumber: string | null;
  phone: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  parcelCount?: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ParcelOwner {
  name: string | null;
  type: OwnerType | null;
  phone: string | null;
  email: string | null;
}

export interface ParcelSummary {
  id: string;
  planNumber: string;
  title: string;
  landUse: LandUse;
  zoning: string | null;
  address: string;
  lga: string;
  state: string;
  legalDescription: string | null;
  surveyDate: string | null;
  areaSqm: number;
  status: ParcelStatus;
  statusNote: string | null;
  verifiedAt: string | null;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
  location: PointGeometry;
  surveyorName: string | null;
  owner: ParcelOwner | null;
  ownerType: OwnerType | null;
  titleType: TitleType | null;
  titleNumber: string | null;
  acquiredOn: string | null;
  buildingCount: number;
  canEdit: boolean;
}

export interface OwnershipRecord {
  id: string;
  ownerName: string | null;
  ownerType: OwnerType;
  titleType: TitleType;
  titleNumber: string | null;
  acquiredOn: string | null;
  isCurrent: boolean;
  recordedAt: string;
}

export interface Building {
  id: string;
  name: string;
  buildingUse: BuildingUse;
  storeys: number;
  yearBuilt: number | null;
  location: PointGeometry;
  createdAt: string;
}

export interface ParcelDetail extends ParcelSummary {
  boundary: PolygonGeometry;
  ownershipHistory: OwnershipRecord[];
  buildings: Building[];
}

export interface ParcelFeature {
  type: 'Feature';
  id: string;
  geometry: PolygonGeometry;
  properties: ParcelSummary;
}

export interface ParcelCollection {
  type: 'FeatureCollection';
  features: ParcelFeature[];
}

export interface VerifyResult {
  found: boolean;
  planNumber: string;
  parcel?: {
    id: string;
    title: string;
    status: ParcelStatus;
    statusNote: string | null;
    landUse: LandUse;
    areaSqm: number;
    address: string;
    lga: string;
    state: string;
    surveyDate: string | null;
    verifiedAt: string | null;
    isSample: boolean;
    owner: string | null;
    titleType: TitleType | null;
    titleNumber: string | null;
    ownershipRecords: number;
    location: PointGeometry;
  };
}

export interface Stats {
  parcels: number;
  verified: number;
  pending: number;
  disputed: number;
  totalAreaSqm: number;
  buildings: number;
  surveyors: number;
  hasSampleData: boolean | null;
  byLandUse: { landUse: LandUse; parcels: number; areaSqm: number }[];
}

export interface ParcelInput {
  planNumber: string;
  title: string;
  landUse: LandUse;
  zoning?: string;
  address: string;
  legalDescription?: string;
  surveyDate?: string;
  boundary: PolygonGeometry;
}

export interface OwnerInput {
  fullName: string;
  ownerType: OwnerType;
  phone?: string;
  email?: string;
}

export interface OwnershipInput {
  titleType: TitleType;
  titleNumber?: string;
  acquiredOn?: string;
}

export interface BuildingInput {
  name: string;
  buildingUse: BuildingUse;
  storeys: number;
  yearBuilt?: number;
  location: PointGeometry;
}
