import { useRouteLoaderData } from 'react-router';

const NOBODY = { user: null, googleSignInUrl: null, sampleUsers: [] };

/** Who is signed in, from any component: { user, googleSignInUrl, sampleUsers }. */
export const useSession = () => useRouteLoaderData('session') ?? NOBODY;

/** Whether the signed-in person published this post, project or event. */
export function useIsAuthor(item) {
  const { user } = useSession();
  return Boolean(user) && item.author?.id === user.id;
}
