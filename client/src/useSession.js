import { useRouteLoaderData } from 'react-router';

// Who is signed in, from any component: { user, loginUrl, sampleUsers }.
export const useSession = () => useRouteLoaderData('session') ?? { user: null, loginUrl: null, sampleUsers: [] };

export function useOwns(item) {
  const { user } = useSession();
  return Boolean(user) && item._user?._id === user.id;
}
