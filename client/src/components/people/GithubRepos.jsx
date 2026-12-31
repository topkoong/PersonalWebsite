import { useEffect, useState } from 'react';

/** The newest public repositories, straight from GitHub. */
export function GithubRepos({ username }) {
  const [repos, setRepos] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=5&sort=created`, {
      signal: controller.signal,
    })
      .then(response => (response.ok ? response.json() : []))
      .then(setRepos)
      // The repositories are an extra. If GitHub is unreachable, leave them out.
      .catch(() => {});
    return () => controller.abort();
  }, [username]);

  if (repos.length === 0) return null;
  return (
    <section>
      <h2>Latest GitHub repositories</h2>
      <ul className="records">
        {repos.map(repo => (
          <li key={repo.id}>
            <h3>
              <a href={repo.html_url} target="_blank" rel="noreferrer">
                {repo.name}
              </a>
            </h3>
            {repo.description && <p>{repo.description}</p>}
            <p className="detail">
              {repo.stargazers_count} stars, {repo.forks_count} forks
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
