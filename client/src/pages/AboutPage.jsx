import { Link } from 'react-router';
import { Page } from '../components/layout/Page.jsx';
import { Organizer } from '../components/people/Organizer.jsx';
import { SectionHeading } from '../components/layout/SectionHeading.jsx';
import { about, pages } from '../content.js';

/** /about: what the community is, how to take part, and who organizes it. From content.js. */
export function AboutPage() {
  return (
    <Page {...pages.about}>
      <section>
        <SectionHeading title="What you can do here" />
        <ul className="columns">
          {about.activities.map(({ title, text, to, linkText }) => (
            <li key={title} className="activity">
              <h3>{title}</h3>
              <p className="reading">{text}</p>
              <Link to={to}>{linkText}</Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <SectionHeading title="How we treat each other" />
        <ul className="facts">
          {about.guidelines.map(guideline => (
            <li key={guideline}>{guideline}</li>
          ))}
        </ul>
      </section>
      <section>
        <SectionHeading title="Questions" />
        <dl className="questions">
          {about.questions.map(({ question, answer }) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd className="reading">{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <SectionHeading title="Main organizer" />
        <Organizer />
      </section>
    </Page>
  );
}
