import { Link } from 'react-router';

// A colored line, then "Projects / What people here are building".
export const SectionHeading = ({ title, text, to, linkText }) => (
  <div className="section-heading">
    <h2>
      {title}
      {text && <span> <i aria-hidden="true">/</i> {text}</span>}
    </h2>
    {to && <Link to={to}>{linkText}</Link>}
  </div>
);
