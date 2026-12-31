import DOMPurify from 'dompurify';
import { Link, useLoaderData } from 'react-router';
import { Byline } from '../components/stories/Byline.jsx';
import { DraftNotice } from '../components/account/DraftNotice.jsx';
import { Page } from '../components/layout/Page.jsx';
import { ItemActions } from '../components/moderation/ItemActions.jsx';
import { RemovalNotice } from '../components/moderation/RemovalNotice.jsx';
import { authorOf } from '../utils/stories.js';

/** /blog/:id: one post. ItemActions has the buttons for its author and for organizers. */
export function PostPage() {
  const post = useLoaderData();
  return (
    <Page
      article
      title={post.title}
      intro={<Byline author={authorOf(post)} date={post.publishedAt} label={post.tag} />}
      actions={<ItemActions item={post} kind="post" />}
    >
      <DraftNotice item={post} kind="post" />
      <RemovalNotice item={post} kind="post" />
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
