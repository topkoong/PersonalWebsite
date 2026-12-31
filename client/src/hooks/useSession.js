import { useRouteLoaderData } from 'react-router';

const NOBODY = { user: null, signInUrl: null, sampleUsers: [] };

/** Who is signed in, from any component: { user, signInUrl, sampleUsers }. */
export const useSession = () => useRouteLoaderData('session') ?? NOBODY;

/** Whether the signed-in person published this post or project. */
export function useIsAuthor(item) {
  const { user } = useSession();
  return Boolean(user) && item.author?.id === user.id;
}
