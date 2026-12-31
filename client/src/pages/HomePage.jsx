import { Link, useLoaderData } from 'react-router';
import { EventList } from '../components/events/EventList.jsx';
import { Hero } from '../components/home/Hero.jsx';
import { SectionHeading } from '../components/layout/SectionHeading.jsx';
import { Organizer } from '../components/people/Organizer.jsx';
import { PeopleList } from '../components/people/PeopleList.jsx';
import { LeadStory, StoryCard } from '../components/stories/Story.jsx';
import { StoryList } from '../components/stories/StoryList.jsx';
import { homeTitle, site } from '../content.js';
import { postToStory, projectToStory } from '../utils/stories.js';
import { splitEvents } from '../utils/events.js';

/** /: what the community is, its newest posts and projects, events and people. */
export function HomePage() {
  const { posts, projects, events, profiles } = useLoaderData();
  // The first post and the first project are shown large, and the others in lists.
  const { upcoming } = splitEvents(events);
  const [lead, ...morePosts] = posts.map(postToStory);
  const [firstProject, ...moreProjects] = projects.map(projectToStory);

  return (
    <>
      <title>{homeTitle}</title>
      <Hero />
      <div className="home">
        {/* Decoration. The header already says the name, so screen readers skip this one. */}
        <p className="side-wordmark" aria-hidden="true">
          {site.name}
        </p>

        <div className="home-main">
          {lead ? <LeadStory story={lead} /> : <p className="empty">No posts yet.</p>}
          {morePosts.length > 0 && <StoryList columns stories={morePosts.slice(0, 4)} />}

          <section>
            <SectionHeading
              title="Projects"
              text="What members are building"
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
            <SectionHeading title="Main organizer" to="/about" linkText="About the community" />
            <Organizer />
          </section>
        </div>

        <aside className="home-side">
          <section>
            <h2>Next events</h2>
            <EventList events={upcoming.slice(0, 3)} emptyText="Nothing planned yet." />
            <Link to="/events">All events</Link>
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
              <h2>Members</h2>
              <PeopleList profiles={profiles.slice(0, 5)} />
              <Link to="/profiles">All members</Link>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
