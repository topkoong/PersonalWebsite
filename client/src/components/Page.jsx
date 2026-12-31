import { person } from '../content.js';

// The frame most pages share: tab title, heading, and actions beside it.
export function Page({ title, intro, actions, narrow = false, children }) {
  return (
    <div className={narrow ? 'page page-narrow' : 'page'}>
      <title>{`${title} · ${person.firstName} ${person.lastName}`}</title>
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          {intro && <p className="intro">{intro}</p>}
        </div>
        {actions && <div className="actions">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
