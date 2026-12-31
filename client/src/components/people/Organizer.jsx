import { Link } from 'react-router';
import { organizer } from '../../content.js';

/** Introduces the main organizer, on Home and About. The words are in content.js. */
export const Organizer = () => (
  <div className="organizer">
    <div>
      {organizer.photo && <img src={organizer.photo} alt="" />}
      <p className="organizer-name">{organizer.name}</p>
    </div>
    <div>
      <p className="reading">{organizer.bio}</p>
      {organizer.handle && (
        <Link to={`/profiles/${organizer.handle}`}>See {organizer.nickname}'s profile</Link>
      )}
    </div>
  </div>
);
