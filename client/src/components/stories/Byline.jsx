import { Link } from 'react-router';
import { formatDay } from '../../utils/format.js';

/** Who published something, leading to their profile, and when. */
export function Byline({ author, date, label }) {
  return (
    <p className="byline">
      {author.to ? <Link to={author.to}>{author.name}</Link> : <span>{author.name}</span>}
      <time dateTime={date}>{formatDay(date)}</time>
      {label && <span>{label}</span>}
    </p>
  );
}
