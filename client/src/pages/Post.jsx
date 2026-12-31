import DOMPurify from 'dompurify';
import { Link, useLoaderData } from 'react-router';
import { Byline } from '../components/Byline.jsx';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { Page } from '../components/Page.jsx';
import { authorOf } from '../entries.js';
import { useOwns } from '../useSession.js';

export function Post() {
  const post = useLoaderData();
  const owns = useOwns(post);
  return (
    <Page
      article
      title={post.title}
      intro={<Byline author={authorOf(post)} date={post.datePosted} label={post.tag} />}
      actions={owns && (
        <>
          <Link className="button" to="edit">Edit post</Link>
          <DeleteButton action="delete" label="Delete post" question="Delete this post? This can't be undone." />
        </>
      )}
    >
      {post.image && <img className="article-image" src={post.image} alt={post.imageAlt ?? ''} />}
      {/* Posts are HTML that people wrote, so remove anything that could run code. */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.body) }} />
      <Link to="/blog">Back to the blog</Link>
    </Page>
  );
}
