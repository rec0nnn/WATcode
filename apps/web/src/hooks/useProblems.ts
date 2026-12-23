import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProblems, getSolved } from '../api.ts';
import { useAuth } from './useAuth.ts';

/** The whole problem bank (cached for the session) and, when signed in, what you've solved. */
export function useProblems() {
  const problems = useQuery({
    queryKey: ['problems'],
    queryFn: ({ signal }) => getProblems(signal),
  });
  const { user } = useAuth();
  const solvedQuery = useQuery({
    queryKey: ['solved'],
    queryFn: ({ signal }) => getSolved(signal),
    enabled: Boolean(user),
    staleTime: 0,
  });
  const solved = useMemo(
    () => new Set(user ? (solvedQuery.data?.slugs ?? []) : []),
    [user, solvedQuery.data],
  );
  return { problems, solved, user };
}
