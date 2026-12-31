import { Link } from 'react-router';
import { Byline } from './Byline.jsx';

// The headline is the link, and it covers the picture and text too (see .story in
// stories.css). The author's name stays a link of its own.
function Story({ entry, as: Heading = 'h3', className, showText, label }) {
  return (
    <article className={`story ${className}`}>
      {entry.image && <img src={entry.image} alt="" loading={className === 'story-lead' ? 'eager' : 'lazy'} />}
      <div>
        <Heading><Link to={entry.to}>{entry.title}</Link></Heading>
        {showText && <p className="story-text">{entry.text}</p>}
        <Byline author={entry.author} date={entry.date} label={label && entry.label} />
      </div>
    </article>
  );
}

export const LeadStory = ({ entry }) => <Story entry={entry} as="h2" className="story-lead" showText />;

// A large picture with the headline below it.
export const StoryCard = ({ entry }) => <Story entry={entry} className="story-card" showText label />;

// Small pictures beside headlines. `showText` adds the first words.
export function StoryList({ entries, empty, showText, className = '' }) {
  if (entries.length === 0) return <p className="empty">{empty}</p>;
  return (
    <ul className={`stories ${className}`}>
      {entries.map(entry => (
        <li key={entry.id}><Story entry={entry} className="story-row" showText={showText} /></li>
      ))}
    </ul>
  );
}

// A page of cards, for the Blog and Projects pages.
export function StoryGrid({ entries, empty }) {
  if (entries.length === 0) return <p className="empty">{empty}</p>;
  return (
    <ul className="story-grid">
      {entries.map(entry => <li key={entry.id}><StoryCard entry={entry} /></li>)}
    </ul>
  );
}
