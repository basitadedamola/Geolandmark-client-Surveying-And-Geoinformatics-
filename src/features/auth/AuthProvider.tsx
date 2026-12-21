import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import { api, onUnauthorized, tokenStore } from '../../api/client';
import type { AuthResponse, User } from '../../api/types';
import { AuthContext, type AuthContextValue } from './authContext';

const ME_KEY = ['me'] as const;

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();

  const me = useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      if (!tokenStore.get()) return null;
      try {
        return (await api<{ user: User }>('/auth/me')).user;
      } catch (error) {
        tokenStore.clear();
        throw error;
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  const signOut = useCallback(() => {
    tokenStore.clear();
    client.setQueryData(ME_KEY, null);
    // Drop cached records that may contain unmasked owner details.
    client.removeQueries({ predicate: (query) => query.queryKey[0] !== 'me' });
  }, [client]);

  useEffect(() => {
    const unsubscribe = onUnauthorized(signOut);
    return () => {
      unsubscribe();
    };
  }, [signOut]);

  const finish = useCallback(
    (result: AuthResponse) => {
      tokenStore.set(result.token);
      client.setQueryData(ME_KEY, result.user);
      client.removeQueries({ predicate: (query) => query.queryKey[0] !== 'me' });
      return result.user;
    },
    [client],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user: me.data ?? null,
      loading: me.isPending,
      signIn: async (email, password) =>
        finish(await api<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } })),
      register: async (input) =>
        finish(await api<AuthResponse>('/auth/register', { method: 'POST', body: input })),
      signOut,
    }),
    [me.data, me.isPending, finish, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
