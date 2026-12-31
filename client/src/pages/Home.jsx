import { Link, useLoaderData } from 'react-router';
import { PeopleList } from '../components/People.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { LeadStory, StoryCard, StoryList } from '../components/Stories.jsx';
import { person, site } from '../content.js';
import { fromPost, fromProject } from '../entries.js';
import { useSession } from '../useSession.js';

export function Home() {
  const { posts, projects, profiles } = useLoaderData();
  const { user } = useSession();
  const [lead, ...morePosts] = posts.map(fromPost);
  const [firstProject, ...moreProjects] = projects.map(fromProject);

  return (
    <div className="home">
      <title>{`${site.name} | ${person.firstName} ${person.lastName}`}</title>
      <h1 className="visually-hidden">{site.name}</h1>
      <p className="side-wordmark" aria-hidden="true">{site.name}</p>

      <div className="home-main">
        {lead ? <LeadStory entry={lead} /> : <p className="empty">No posts yet.</p>}
        {morePosts.length > 0 && <StoryList className="stories-columns" entries={morePosts.slice(0, 4)} />}

        <section>
          <SectionHeading title="Projects" text="What people here are building" to="/projects" linkText="All projects" />
          {firstProject ? (
            <div className="feature">
              <StoryCard entry={firstProject} />
              {moreProjects.length > 0 && <StoryList entries={moreProjects.slice(0, 3)} showText />}
            </div>
          ) : <p className="empty">No projects yet.</p>}
        </section>

        <section>
          <SectionHeading title={person.firstName} text="Who runs this site" to="/about" linkText={`About ${person.firstName}`} />
          <div className="owner">
            <div>
              {person.photo && <img src={person.photo} alt="" />}
              <p className="owner-name">{person.firstName} {person.lastName}</p>
            </div>
            <p className="reading">{person.bio}</p>
          </div>
        </section>
      </div>

      <aside className="home-side">
        <section className="welcome">
          <p>{site.tagline}</p>
          {!user && <Link className="button button-primary" to="/sign-in">Sign in to publish</Link>}
        </section>
        {morePosts.length > 4 && (
          <section>
            <h2>More posts</h2>
            <StoryList entries={morePosts.slice(4, 8)} showText />
            <Link to="/blog">All posts</Link>
          </section>
        )}
        {profiles.length > 0 && (
          <section>
            <h2>People</h2>
            <PeopleList profiles={profiles.slice(0, 5)} />
            <Link to="/profiles">All people</Link>
          </section>
        )}
      </aside>
    </div>
  );
}
