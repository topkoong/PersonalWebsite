import { Link, useLoaderData } from 'react-router';
import { SectionHeading } from '../components/layout/SectionHeading.jsx';
import { PeopleList } from '../components/people/PeopleList.jsx';
import { LeadStory, StoryCard } from '../components/stories/Story.jsx';
import { StoryList } from '../components/stories/StoryList.jsx';
import { person, site } from '../content.js';
import { postToStory, projectToStory } from '../utils/stories.js';
import { useSession } from '../hooks/useSession.js';

/** /: the newest posts and projects, people, and who runs the site. */
export function HomePage() {
  const { posts, projects, profiles } = useLoaderData();
  const { user } = useSession();
  const [lead, ...morePosts] = posts.map(postToStory);
  const [firstProject, ...moreProjects] = projects.map(projectToStory);

  return (
    <div className="home">
      <title>{`${site.name} | ${person.firstName} ${person.lastName}`}</title>
      <h1 className="visually-hidden">{site.name}</h1>
      <p className="side-wordmark" aria-hidden="true">
        {site.name}
      </p>

      <div className="home-main">
        {lead ? <LeadStory story={lead} /> : <p className="empty">No posts yet.</p>}
        {morePosts.length > 0 && <StoryList columns stories={morePosts.slice(0, 4)} />}

        <section>
          <SectionHeading
            title="Projects"
            text="What people here are building"
            to="/projects"
            linkText="All projects"
          />
          {firstProject ? (
            <div className="feature">
              <StoryCard story={firstProject} />
              {moreProjects.length > 0 && <StoryList stories={moreProjects.slice(0, 3)} showText />}
            </div>
          ) : (
            <p className="empty">No projects yet.</p>
          )}
        </section>

        <section>
          <SectionHeading
            title={person.firstName}
            text="Who runs this site"
            to="/about"
            linkText={`About ${person.firstName}`}
          />
          <div className="owner">
            <div>
              {person.photo && <img src={person.photo} alt="" />}
              <p className="owner-name">
                {person.firstName} {person.lastName}
              </p>
            </div>
            <p className="reading">{person.bio}</p>
          </div>
        </section>
      </div>

      <aside className="home-side">
        <section className="welcome">
          <p>{site.tagline}</p>
          {!user && (
            <Link className="button button-primary" to="/sign-in">
              Sign in to publish
            </Link>
          )}
        </section>
        {morePosts.length > 4 && (
          <section>
            <h2>More posts</h2>
            <StoryList stories={morePosts.slice(4, 8)} showText />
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
