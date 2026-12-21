import { z } from 'zod';

// Mirrors the API's validation so most mistakes are caught before submitting.
const optional = (max: number) => z.string().trim().max(max).optional().or(z.literal(''));

export const ownerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the owner’s name').max(160),
  ownerType: z.enum(['individual', 'corporate', 'family', 'government']),
  phone: optional(30),
  email: z.union([z.email('Enter a valid email address'), z.literal('')]).optional(),
});

export const ownershipSchema = z.object({
  titleType: z.enum([
    'certificate_of_occupancy',
    'governors_consent',
    'deed_of_assignment',
    'registered_conveyance',
    'customary',
  ]),
  titleNumber: optional(60),
  acquiredOn: optional(10),
});

export const parcelDetailsSchema = z.object({
  planNumber: z.string().trim().min(3, 'Enter the survey plan number').max(40),
  title: z.string().trim().min(3, 'Give the parcel a short title').max(160),
  landUse: z.enum(['residential', 'commercial', 'industrial', 'institutional', 'agricultural', 'recreational', 'mixed_use']),
  zoning: optional(80),
  address: z.string().trim().min(3, 'Enter the address or location').max(240),
  legalDescription: optional(1000),
  surveyDate: optional(10),
});

export const transferSchema = z.object({ owner: ownerSchema, ownership: ownershipSchema });

export const buildingSchema = z.object({
  name: z.string().trim().min(2, 'Name the building').max(120),
  buildingUse: z.enum(['residential', 'commercial', 'industrial', 'institutional', 'religious', 'mixed_use', 'other']),
  storeys: z.coerce.number<string>().int().min(1, 'At least 1').max(100),
  yearBuilt: z
    .string()
    .trim()
    .regex(/^(\d{4})?$/, 'Use a four-digit year')
    .optional(),
});

export type OwnerValues = z.infer<typeof ownerSchema>;
export type OwnershipValues = z.infer<typeof ownershipSchema>;
export type ParcelDetailsValues = z.infer<typeof parcelDetailsSchema>;
export type TransferValues = z.infer<typeof transferSchema>;
export type BuildingValues = z.input<typeof buildingSchema>;
export type BuildingOutput = z.output<typeof buildingSchema>;

/** Turns empty strings from inputs into undefined so the API ignores them. */
export function clean<T extends Record<string, unknown>>(values: T): T {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value === '' ? undefined : value]),
  ) as T;
}
