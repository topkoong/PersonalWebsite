import { Link } from 'react-router';

/** A colored line, then "Projects / What people here are building". Buttons go in `children`. */
export const SectionHeading = ({ title, text, to, linkText, children }) => (
  <div className="section-heading">
    <h2>
      {title}
      {text && (
        <span>
          {' '}
          <i aria-hidden="true">/</i> {text}
        </span>
      )}
    </h2>
    {to && <Link to={to}>{linkText}</Link>}
    {children}
  </div>
);
