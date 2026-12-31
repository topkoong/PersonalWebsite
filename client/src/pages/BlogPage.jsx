import { Link, useLoaderData } from 'react-router';
import { Page } from '../components/layout/Page.jsx';
import { StoryGrid } from '../components/stories/StoryGrid.jsx';
import { postToStory } from '../utils/stories.js';

/** /blog: every post as a card. */
export function BlogPage() {
  const posts = useLoaderData();
  return (
    <Page
      title="Blog"
      intro="Posts from everyone here, newest first."
      actions={
        <Link className="button button-primary" to="/blog/new">
          Write a post
        </Link>
      }
    >
      <StoryGrid stories={posts.map(postToStory)} emptyText="No posts yet." />
    </Page>
  );
}
