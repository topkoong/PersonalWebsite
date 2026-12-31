import { Link, useLoaderData } from 'react-router';
import { PostList, ProjectList } from '../components/EntryList.jsx';
import { person } from '../content.js';

export function Home() {
  const { posts, projects } = useLoaderData();
  return (
    <>
      <section className="hero">
        <h1>
          <span>{person.firstName}</span> <span>{person.lastName}</span>
        </h1>
        <div className="hero-body">
          {person.photo && <img src={person.photo} alt={`${person.firstName} ${person.lastName}`} />}
          <p>{person.bio}</p>
        </div>
      </section>
      <div className="page">
        <section>
          <div className="section-heading">
            <h2>Projects</h2>
            <Link to="/projects">All projects</Link>
          </div>
          <ProjectList projects={projects} />
        </section>
        <section>
          <div className="section-heading">
            <h2>Blog</h2>
            <Link to="/blog">All posts</Link>
          </div>
          <PostList posts={posts} />
        </section>
      </div>
    </>
  );
}
