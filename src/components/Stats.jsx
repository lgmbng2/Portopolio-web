import { useEffect, useMemo, useState } from 'react';
import { FiCode, FiFolder, FiGitCommit, FiUsers } from 'react-icons/fi';
import SectionHeader from './SectionHeader';
import GithubActivity from './GithubActivity';
import { useGithubStats } from '../github';
import { profile } from '../data/profile';

const TOP_REPO_KEY = 'porto-gh-toprepos';

function useTopRepos(username) {
  const [repos, setRepos] = useState(() => {
    try {
      const raw = localStorage.getItem(`${TOP_REPO_KEY}:${username}`);
      const { at, data } = raw ? JSON.parse(raw) : {};
      return at && Date.now() - at < 6 * 60 * 60 * 1000 ? data : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`,
      { signal: controller.signal },
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((list) => {
        const data = (Array.isArray(list) ? list : [])
          .filter((repo) => !repo.fork)
          .map((repo) => ({
            name: repo.name,
            url: repo.html_url,
            description: repo.description,
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            language: repo.language,
            updated: repo.pushed_at,
          }))
          .sort((a, b) => b.stars - a.stars || new Date(b.updated) - new Date(a.updated))
          .slice(0, 5);
        localStorage.setItem(`${TOP_REPO_KEY}:${username}`, JSON.stringify({ at: Date.now(), data }));
        setRepos(data);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setRepos([]);
      });

    return () => controller.abort();
  }, [username]);

  return repos;
}

function StatCard({ Icon, label, value, hint }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
      <div className="flex items-center gap-2 text-xs text-neutral-500">
        <Icon aria-hidden="true" />
        {label}
      </div>
      <p className="mt-2 text-2xl font-semibold text-neutral-900">{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-neutral-400">{hint}</p> : null}
    </div>
  );
}

export default function Stats() {
  const username = profile.socials.github.username;
  const { data } = useGithubStats(username);
  const repos = useTopRepos(username);

  const totalStars = useMemo(() => repos.reduce((sum, repo) => sum + repo.stars, 0), [repos]);
  const topLanguages = (data?.languages ?? [])
    .map(([name, count]) => ({ name, count }))
    .slice(0, 5);
  const langTotal = topLanguages.reduce((sum, l) => sum + l.count, 0) || 1;

  return (
    <section id="stats" className="px-4 py-10 sm:px-5 md:px-8 md:py-12">
      <div className="mx-auto max-w-4xl">
        <SectionHeader
          title="Statistik."
          description="Jejak aktivitas GitHub dan angka-angkanya, diambil langsung dari profil @lgmbng."
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard Icon={FiFolder} label="Repositori" value={data?.repos ?? '—'} />
          <StatCard Icon={FiUsers} label="Followers" value={data?.followers ?? '—'} hint={`${data?.following ?? '—'} mengikuti`} />
          <StatCard Icon={FiGitCommit} label="Bintang repo teratas" value={data ? totalStars : '—'} />
          <StatCard
            Icon={FiCode}
            label="Bahasa utama"
            value={data?.languages?.[0]?.[0] ?? '—'}
            hint={data ? `${data.languages[0]?.[1] ?? 0} repo` : ''}
          />
        </div>

        <div className="mt-4">
          <GithubActivity />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-neutral-900">Bahasa yang dipakai</h3>
            {topLanguages.length ? (
              <ul className="mt-4 space-y-3">
                {topLanguages.map(({ name, count }) => (
                  <li key={name}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-900">{name}</span>
                      <span className="text-neutral-500">{count} repo</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                      <div
                        className="h-full rounded-full bg-neutral-900"
                        style={{ width: `${Math.round((count / langTotal) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs text-neutral-500">Belum ada data bahasa.</p>
            )}
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-neutral-900">Repo paling banyak bintang</h3>
            {repos.length ? (
              <ul className="mt-4 space-y-3">
                {repos.map((repo) => (
                  <li key={repo.name} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block truncate text-sm font-medium text-neutral-900 hover:underline"
                      >
                        {repo.name}
                      </a>
                      <p className="truncate text-[11px] text-neutral-500">
                        {repo.language ?? '—'}
                        {repo.description ? ` · ${repo.description}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-neutral-500">
                      ★ {repo.stars} · {repo.forks} fork
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs text-neutral-500">Belum ada data repo.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
