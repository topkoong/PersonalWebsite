import { Page } from '../components/layout/Page.jsx';
import { person } from '../content.js';

/** /resume: the PDF named in content.js, if there is one. */
export function ResumePage() {
  const { resume } = person;
  return (
    <Page
      title="Resume"
      actions={
        resume && (
          <a className="button" href={resume} download>
            Download PDF
          </a>
        )
      }
    >
      {resume ? (
        <iframe className="resume" src={resume} title="Resume" />
      ) : (
        <p className="empty">The resume isn't available right now.</p>
      )}
    </Page>
  );
}
