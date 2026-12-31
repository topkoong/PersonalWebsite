import { Page } from '../components/layout/Page.jsx';
import { about } from '../content.js';

/** /about: facts about the person who runs the site, from content.js. */
export function AboutPage() {
  return (
    <Page title={about.title} intro={about.subtitle}>
      <ul className="facts">
        {about.facts.map(fact => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </Page>
  );
}
