import { Fragment } from 'react';
import { Link } from 'react-router';
import { site } from '../../content.js';
import { useSession } from '../../hooks/useSession.js';
import { LedBoard } from './LedBoard.jsx';

/** The top of Home: what this place is, and how to join. */
export function Hero() {
  const { user } = useSession();
  return (
    <section className="hero">
      <LedBoard words={site.boardWords} />
      <div className="hero-text">
        <h1>
          {/* Each word moves on its own (see motion.css). */}
          {site.headline.split(' ').map((word, index) => (
            <Fragment key={index}>
              <span style={{ '--index': index }}>{word}</span>{' '}
            </Fragment>
          ))}
        </h1>
        <p className="intro">{site.tagline}</p>
        <div className="actions">
          <Link className="button button-primary" to={user ? '/blog/new' : '/sign-in'}>
            {user ? 'Write a post' : 'Join the community'}
          </Link>
          <Link className="button" to="/events">
            See events
          </Link>
        </div>
      </div>
    </section>
  );
}
