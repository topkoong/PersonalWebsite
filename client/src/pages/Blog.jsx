import { Link, useLoaderData } from 'react-router';
import { Page } from '../components/Page.jsx';
import { StoryGrid } from '../components/Stories.jsx';
import { fromPost } from '../entries.js';

export function Blog() {
  return (
    <Page
      title="Blog"
      intro="Posts from everyone here, newest first."
      actions={<Link className="button button-primary" to="/blog/new">Write a post</Link>}
    >
      <StoryGrid entries={useLoaderData().map(fromPost)} empty="No posts yet." />
    </Page>
  );
}
