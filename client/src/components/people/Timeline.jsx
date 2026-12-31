import { formatPeriod } from '../../utils/format.js';

/** Dated entries on a profile, such as jobs. Each item has a heading and a place. */
export const Timeline = ({ title, emptyText, items }) => (
  <section>
    <h2>{title}</h2>
    {items.length === 0 && <p className="empty">{emptyText}</p>}
    <ul className="records">
      {items.map(item => (
        <li key={item.id}>
          <h3>{item.heading}</h3>
          <p>{item.place.filter(Boolean).join(', ')}</p>
          <p className="detail">{formatPeriod(item)}</p>
          {item.description && <p className="preserve-lines">{item.description}</p>}
        </li>
      ))}
    </ul>
  </section>
);
