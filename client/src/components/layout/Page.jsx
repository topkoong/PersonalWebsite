import { tabTitle as toTabTitle } from '../../content.js';

/**
 * The frame most pages share: tab title, a color band with the heading, and actions.
 * `tabTitle` is for when the tab should say more than the heading.
 * `article` leaves out the band, for reading one post or project.
 * `narrow` keeps lines short, for forms.
 */
export function Page({ title, tabTitle = title, intro, actions, article = false, narrow = false, children }) {
  return (
    <div className={`page ${article ? 'page-article' : 'page-band'} ${narrow ? 'page-narrow' : ''}`}>
      <title>{toTabTitle(tabTitle)}</title>
      <div className="page-heading">
        <h1>{title}</h1>
        {intro && <div className="intro">{intro}</div>}
        {actions && <div className="actions">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
