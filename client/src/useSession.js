import { useRouteLoaderData } from 'react-router';

// Who is signed in, from any component: { user, loginUrl }.
export const useSession = () => useRouteLoaderData('session') ?? { user: null, loginUrl: null };

export function useOwns(item) {
  const { user } = useSession();
  return Boolean(user) && item._user === user.id;
}
