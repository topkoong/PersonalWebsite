import DOMPurify from 'dompurify';
import { Link, useLoaderData } from 'react-router';
import { Byline } from '../components/stories/Byline.jsx';
import { DeleteButton } from '../components/forms/DeleteButton.jsx';
import { Page } from '../components/layout/Page.jsx';
import { authorOf } from '../utils/stories.js';
import { useIsAuthor } from '../hooks/useSession.js';

/** /blog/:id: one post. Its author also sees the buttons to edit and delete it. */
export function PostPage() {
  const post = useLoaderData();
  const isAuthor = useIsAuthor(post);
  return (
    <Page
      article
      title={post.title}
      intro={<Byline author={authorOf(post)} date={post.createdAt} label={post.tag} />}
      actions={
        isAuthor && (
          <>
            <Link className="button" to="edit">
              Edit post
            </Link>
            <DeleteButton
              action="delete"
              label="Delete post"
              question="Delete this post? This can't be undone."
            />
          </>
        )
      }
    >
      {post.coverImageUrl && (
        <img className="article-image" src={post.coverImageUrl} alt={post.coverImageAlt} />
      )}
      {/* Posts are HTML that people wrote, so remove anything that could run code. */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.body) }} />
      <Link to="/blog" viewTransition>
        Back to the blog
      </Link>
    </Page>
  );
}
