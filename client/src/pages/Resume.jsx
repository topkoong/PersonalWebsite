import { Page } from '../components/Page.jsx';
import { person } from '../content.js';

export function Resume() {
  const { resume } = person;
  return (
    <Page title="Resume" actions={resume && <a className="button" href={resume} download>Download PDF</a>}>
      {resume ? (
        <iframe className="resume" src={resume} title="Resume" />
      ) : (
        <p className="empty">The resume isn't available right now.</p>
      )}
    </Page>
  );
}
