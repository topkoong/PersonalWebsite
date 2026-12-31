import { Link, useLoaderData } from 'react-router';
import { EventList } from '../components/events/EventList.jsx';
import { Page } from '../components/layout/Page.jsx';
import { SectionHeading } from '../components/layout/SectionHeading.jsx';
import { Avatar } from '../components/people/Avatar.jsx';
import { GithubRepos } from '../components/people/GithubRepos.jsx';
import { Timeline } from '../components/people/Timeline.jsx';
import { BlockNotice } from '../components/moderation/BlockNotice.jsx';
import { StoryGrid } from '../components/stories/StoryGrid.jsx';
import { useSession } from '../hooks/useSession.js';
import { splitEvents } from '../utils/events.js';
import { describeJob } from '../utils/format.js';
import { SOCIAL_SITES } from '../utils/socialSites.js';
import { postToStory, projectToStory } from '../utils/stories.js';

/** /profiles/:handle: a person, and everything they published. */
export function ProfilePage() {
  const { profile, posts, projects, events } = useLoaderData();
  const { user } = useSession();
  const member = profile.user;
  // Organizers can't block each other, so that one of them can't lock the others out.
  const canBlock = user?.isOrganizer && member && !member.isOrganizer && !member.block;
  const name = profile.user?.displayName ?? profile.handle;
  // Only real web addresses. Old records can hold anything, and a link could run code.
  const links = [
    ['Website', profile.websiteUrl],
    ...Object.entries(SOCIAL_SITES).map(([key, label]) => [label, profile.socialLinks?.[key]]),
  ].filter(([, url]) => /^https?:\/\//.test(url));

  const { upcoming, past } = splitEvents(events);

  return (
    <Page
      title={name}
      intro={profile.status ? describeJob(profile) : `${name} hasn't filled in a profile yet.`}
      actions={
        canBlock && (
          <Link className="button button-danger" to={`/profiles/${member.id}/block`}>
            Block member
          </Link>
        )
      }
    >
      {user?.isOrganizer && <BlockNotice member={member} />}
      <div className="person">
        <Avatar user={profile.user} />
        <div>
          {profile.bio && (
            <>
              <h2>About {name}</h2>
              <p className="preserve-lines bio">{profile.bio}</p>
            </>
          )}
          {links.length > 0 && (
            <p className="inline-links">
              {links.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer">
                  {label}
                </a>
              ))}
            </p>
          )}
        </div>
      </div>
      {posts.length > 0 && (
        <section>
          <SectionHeading title="Posts" text={`by ${name}`} />
          <StoryGrid stories={posts.map(postToStory)} headingLevel="h3" />
        </section>
      )}
      {projects.length > 0 && (
        <section>
          <SectionHeading title="Projects" text={`by ${name}`} />
          <StoryGrid stories={projects.map(projectToStory)} headingLevel="h3" />
        </section>
      )}
      {events.length > 0 && (
        <section>
          <SectionHeading title="Events" text={`by ${name}`} />
          <EventList events={[...upcoming, ...past]} />
        </section>
      )}
      {profile.skills.length > 0 && (
        <section>
          <h2>Skills</h2>
          <p>{profile.skills.join(', ')}</p>
        </section>
      )}
      {profile.status && (
        <div className="columns">
          <Timeline
            title="Experience"
            emptyText="No experience listed."
            items={profile.experience.map(job => ({
              ...job,
              heading: job.title,
              place: [job.company, job.location],
            }))}
          />
          <Timeline
            title="Education"
            emptyText="No education listed."
            items={profile.education.map(study => ({
              ...study,
              heading: `${study.degree}, ${study.fieldOfStudy}`,
              place: [study.school],
            }))}
          />
        </div>
      )}
      {profile.githubUsername && <GithubRepos username={profile.githubUsername} />}
      <Link to="/profiles">Back to all members</Link>
    </Page>
  );
}
