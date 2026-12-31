import { StoryRow } from './Story.jsx';

/** Small stories below each other, or in two columns. `showText` adds the first words. */
export const StoryList = ({ stories, showText, columns = false }) => (
  <ul className={`stories ${columns ? 'stories-columns' : ''}`}>
    {stories.map(story => (
      <li key={story.id}>
        <StoryRow story={story} showText={showText} />
      </li>
    ))}
  </ul>
);
