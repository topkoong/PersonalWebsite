import { Link, useViewTransitionState } from 'react-router';
import { Byline } from './Byline.jsx';

/**
 * One post or project in a list. The components below pick a look for it.
 * The headline is the link, and it covers the picture and text too (see .story in
 * stories.css). The author's name stays a link of its own.
 */
function Story({ story, variant, headingLevel: Heading = 'h3', showText, showLabel }) {
  const isLead = variant === 'lead';
  // While its page opens or closes, the picture moves to its place there (see motion.css).
  const isOpening = useViewTransitionState(story.to);
  return (
    <article className={`story story-${variant}`}>
      {story.imageUrl && (
        <img
          src={story.imageUrl}
          alt=""
          loading={isLead ? 'eager' : 'lazy'}
          style={{ viewTransitionName: isOpening ? 'cover' : undefined }}
        />
      )}
      <div>
        <Heading>
          <Link to={story.to} viewTransition>
            {story.title}
          </Link>
        </Heading>
        {showText && <p className="story-text">{story.text}</p>}
        <Byline author={story.author} date={story.date} label={showLabel && story.label} />
      </div>
    </article>
  );
}

/** The largest story, at the top of the home page. */
export const LeadStory = ({ story }) => <Story story={story} variant="lead" headingLevel="h2" showText />;

/** A large picture with the headline below it. */
export const StoryCard = ({ story, headingLevel }) => (
  <Story story={story} variant="card" headingLevel={headingLevel} showText showLabel />
);

/** A small picture beside the headline. */
export const StoryRow = ({ story, showText }) => <Story story={story} variant="row" showText={showText} />;
