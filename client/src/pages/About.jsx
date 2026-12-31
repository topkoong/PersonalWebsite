import { Page } from '../components/Page.jsx';
import { about } from '../content.js';

export function About() {
  return (
    <Page title={about.title} intro={about.subtitle}>
      <ul className="facts">
        {about.facts.map(fact => <li key={fact}>{fact}</li>)}
      </ul>
    </Page>
  );
}
