import DOMPurify from 'dompurify';
import { Link, useLoaderData } from 'react-router';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { Page } from '../components/Page.jsx';
import { formatDay } from '../format.js';
import { useOwns } from '../useSession.js';

export function Post() {
  const post = useLoaderData();
  const owns = useOwns(post);
  return (
    <Page
      narrow
      title={post.title}
      intro={`${post.author}, ${formatDay(post.datePosted)}`}
      actions={owns && (
        <>
          <Link className="button" to="edit">Edit post</Link>
          <DeleteButton action="delete" label="Delete post" question="Delete this post? This can't be undone." />
        </>
      )}
    >
      {/* Posts are HTML that people wrote, so remove anything that could run code. */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.body) }} />
      <p className="detail post-tag">Tagged {post.tag}</p>
      <Link to="/blog">Back to the blog</Link>
    </Page>
  );
}
