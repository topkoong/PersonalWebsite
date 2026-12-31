import { Link, useLoaderData } from 'react-router';
import { PostList } from '../components/EntryList.jsx';
import { Page } from '../components/Page.jsx';
import { useSession } from '../useSession.js';

export function Blog() {
  const { user } = useSession();
  return (
    <Page title="Blog" actions={user && <Link className="button button-primary" to="/blog/new">Write a post</Link>}>
      <PostList posts={useLoaderData()} />
    </Page>
  );
}
