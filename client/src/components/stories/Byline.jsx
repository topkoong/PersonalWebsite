import { Link } from 'react-router';
import { formatDay } from '../../utils/format.js';

/** Who published something, leading to their profile, and when. A draft has no date yet. */
export function Byline({ author, date, label }) {
  return (
    <p className="byline">
      {author.to ? <Link to={author.to}>{author.name}</Link> : <span>{author.name}</span>}
      {date && <time dateTime={date}>{formatDay(date)}</time>}
      {label && <span>{label}</span>}
    </p>
  );
}
