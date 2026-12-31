import { StoryCard } from './Story.jsx';

/**
 * A page of cards, for the Blog, Projects and profile pages.
 * `headingLevel` is "h3" when the grid is inside a section that has its own heading.
 */
export function StoryGrid({ stories, emptyText, headingLevel = 'h2' }) {
  if (stories.length === 0) return <p className="empty">{emptyText}</p>;
  return (
    <ul className="story-grid">
      {stories.map(story => (
        <li key={story.id}>
          <StoryCard story={story} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
