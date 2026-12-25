import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Credentials, Settings } from '@rp/shared';
import { getMe, signIn, signOut, updateSettings } from '../api.ts';
import { adoptDrafts } from '../lib/storage.ts';

export const ME_KEY = ['me'];

/**
 * Who is signed in. The session lives in an HttpOnly cookie that JavaScript can't read, so the
 * app asks the API. `user` is undefined while loading and null when signed out.
 */
export function useAuth() {
  const client = useQueryClient();
  const me = useQuery({
    queryKey: ME_KEY,
    queryFn: async ({ signal }) => {
      const response = await getMe(signal);
      // Before anything renders with this user, so the editor finds the drafts already moved.
      if (response.user) adoptDrafts(response.user.username);
      return response;
    },
  });

  const signInMutation = useMutation({
    mutationFn: ({ mode, credentials }: { mode: 'login' | 'register'; credentials: Credentials }) =>
      signIn(mode, credentials),
    onSuccess: ({ user }) => {
      adoptDrafts(user.username);
      client.setQueryData(ME_KEY, { user });
    },
  });

  const signOutMutation = useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      client.setQueryData(ME_KEY, { user: null });
      // Forget everything that belonged to the old user (history, solved marks). Reset rather
      // than remove: mounted pages keep watching the same queries and see them empty out.
      void client.resetQueries({
        predicate: (q) => q.queryKey[0] !== 'problems' && q.queryKey[0] !== ME_KEY[0],
      });
    },
  });

  const settingsMutation = useMutation({
    mutationFn: (settings: Settings) => updateSettings(settings),
    onSuccess: ({ user }) => {
      client.setQueryData(ME_KEY, { user });
    },
  });

  return {
    user: me.data?.user,
    /** Still finding out who is signed in. False once known, or if the API can't say. */
    loading: me.isPending,
    signIn: signInMutation,
    signOut: signOutMutation,
    updateSettings: settingsMutation,
  };
}
