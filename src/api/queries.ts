import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type {
  BuildingInput,
  OwnerInput,
  OwnershipInput,
  ParcelCollection,
  ParcelDetail,
  ParcelInput,
  ParcelStatus,
  LandUse,
  Stats,
  User,
  UserStatus,
  Role,
  VerifyResult,
  PublicMapCollection,
} from './types';

export interface ParcelFilters {
  q?: string;
  landUse?: LandUse | '';
  status?: ParcelStatus | '';
  mine?: boolean;
}

export const keys = {
  parcels: (filters: ParcelFilters) => ['parcels', filters] as const,
  parcel: (id: string) => ['parcel', id] as const,
  verify: (plan: string) => ['verify', plan.toUpperCase()] as const,
  stats: ['stats'] as const,
  publicMap: ['public-map'] as const,
  users: ['users'] as const,
};

export function useParcels(filters: ParcelFilters = {}) {
  return useQuery({
    queryKey: keys.parcels(filters),
    queryFn: ({ signal }) =>
      api<ParcelCollection>('/parcels', {
        signal,
        query: {
          q: filters.q?.trim(),
          landUse: filters.landUse,
          status: filters.status,
          mine: filters.mine ? 'true' : undefined,
        },
      }),
    placeholderData: keepPreviousData,
  });
}

export function useParcel(id: string | undefined) {
  return useQuery({
    queryKey: keys.parcel(id ?? ''),
    queryFn: ({ signal }) => api<ParcelDetail>(`/parcels/${id}`, { signal }),
    enabled: Boolean(id),
  });
}

export function useVerify(planNumber: string | undefined) {
  return useQuery({
    queryKey: keys.verify(planNumber ?? ''),
    queryFn: ({ signal }) =>
      api<VerifyResult>(`/verify/${encodeURIComponent(planNumber!.trim())}`, { signal }),
    enabled: Boolean(planNumber?.trim()),
  });
}

export function useStats() {
  return useQuery({ queryKey: keys.stats, queryFn: ({ signal }) => api<Stats>('/stats', { signal }) });
}

export function usePublicMapFeatures() {
  return useQuery({
    queryKey: keys.publicMap,
    queryFn: ({ signal }) => api<PublicMapCollection>('/public-map', { signal }),
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useUsers() {
  return useQuery({
    queryKey: keys.users,
    queryFn: ({ signal }) => api<{ users: User[] }>('/users', { signal }).then((data) => data.users),
  });
}

/** After any change, refresh lists and stats and store the fresh parcel. */
function useParcelMutation<TVariables>(request: (variables: TVariables) => Promise<ParcelDetail | void>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: request,
    onSuccess: (parcel) => {
      if (parcel) client.setQueryData(keys.parcel(parcel.id), parcel);
      void client.invalidateQueries({ queryKey: ['parcels'] });
      void client.invalidateQueries({ queryKey: ['verify'] });
      void client.invalidateQueries({ queryKey: keys.stats });
    },
  });
}

export function useCreateParcel() {
  return useParcelMutation((input: ParcelInput & { owner: OwnerInput; ownership: OwnershipInput }) =>
    api<ParcelDetail>('/parcels', { method: 'POST', body: input }),
  );
}

export function useUpdateParcel(id: string) {
  return useParcelMutation((input: Partial<ParcelInput>) =>
    api<ParcelDetail>(`/parcels/${id}`, { method: 'PATCH', body: input }),
  );
}

export function useDeleteParcel() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/parcels/${id}`, { method: 'DELETE' }),
    onSuccess: (_data, id) => {
      client.removeQueries({ queryKey: keys.parcel(id) });
      void client.invalidateQueries({ queryKey: ['parcels'] });
      void client.invalidateQueries({ queryKey: keys.stats });
    },
  });
}

export function useTransferOwnership(id: string) {
  return useParcelMutation((input: { owner: OwnerInput; ownership: OwnershipInput }) =>
    api<ParcelDetail>(`/parcels/${id}/transfers`, { method: 'POST', body: input }),
  );
}

export function useAddBuilding(id: string) {
  return useParcelMutation((input: BuildingInput) =>
    api<ParcelDetail>(`/parcels/${id}/buildings`, { method: 'POST', body: input }),
  );
}

export function useDeleteBuilding(parcelId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (buildingId: string) =>
      api<void>(`/parcels/${parcelId}/buildings/${buildingId}`, { method: 'DELETE' }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: keys.parcel(parcelId) });
      void client.invalidateQueries({ queryKey: keys.stats });
    },
  });
}

export function useSetParcelStatus() {
  return useParcelMutation(({ id, ...body }: { id: string; status: ParcelStatus; note?: string }) =>
    api<ParcelDetail>(`/parcels/${id}/status`, { method: 'PATCH', body }),
  );
}

export function useUpdateUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; status?: UserStatus; role?: Role }) =>
      api<{ user: User }>(`/users/${id}`, { method: 'PATCH', body }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: keys.users });
      void client.invalidateQueries({ queryKey: keys.stats });
    },
  });
}
