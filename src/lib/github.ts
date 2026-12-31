export type MostActiveDeveloper = {
  login: string;
  name: string;
  avatarUrl: string;
  createdAt: string;
  bio: string;
  contributions: number;
};

export type MostActiveProject = {
  name: string;
  full_name: string;
  url: string;
  description: string;
  stargazers_count: number;
  language: string | null;
  commits: number;
};

export type CommunityStats = {
  developers: number;
  humans: number;
  agents: number;
  contributions: number;
  pulls: number;
  forks: number;
  live: boolean;
  mostActiveDeveloper: MostActiveDeveloper | null;
  mostActiveProject: MostActiveProject | null;
};

// Snapshot taken from the GitHub API (LoBot-LLC org) — used when the API is unreachable/rate-limited.
export const FALLBACK_STATS: CommunityStats = {
  developers: 9,
  humans: 6,
  agents: 3,
  contributions: 276,
  pulls: 66,
  forks: 6,
  live: false,
  mostActiveDeveloper: null,
  mostActiveProject: null,
};

const ORG = "LoBot-LLC";
const GITHUB_API = "https://api.github.com";
const REVALIDATE_SECONDS = 300;
const REQUEST_TIMEOUT_MS = 6000;
const REQUEST_CONCURRENCY = 5;
const LIST_PAGE_SIZE = 100;
const MAX_REPO_PAGES = 10;
const MAX_CONTRIBUTOR_PAGES = 10;

type Repo = { name: string; full_name?: string; forks_count: number; fork: boolean; description?: string | null; stargazers_count?: number; language?: string | null; html_url?: string };
type Contributor = { login?: string; type: string; contributions: number };

function apiHeaders(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "lobot-website",
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function gh(url: string): Promise<Response> {
  const res = await fetch(url, { headers: apiHeaders(), next: { revalidate: REVALIDATE_SECONDS }, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return res;
}

/** Fetch a JSON list from GitHub, treating 204/empty bodies as an empty array. */
async function ghListJson<T>(url: string): Promise<T[]> {
  const res = await gh(url);
  if (res.status === 204) return [];
  const body = (await res.json()) as unknown;
  return Array.isArray(body) ? (body as T[]) : [];
}

/** Count items of a paginated list endpoint by reading the `last` page from the Link header. Handles 204/empty. */
async function countViaLink(url: string): Promise<number> {
  try {
    const res = await gh(`${url}${url.includes("?") ? "&" : "?"}per_page=1`);
    if (res.status === 204) return 0;
    const link = res.headers.get("link");
    const m = link?.match(/[?&]page=(\d+)>;\s*rel="last"/);
    if (m) return Number(m[1]);
    const body = (await res.json()) as unknown;
    return Array.isArray(body) ? body.length : 0;
  } catch {
    return 0;
  }
}

/** Fetch repo list with pagination. */
async function fetchRepoList(): Promise<Repo[]> {
  const repos: Repo[] = [];
  for (let page = 1; page <= MAX_REPO_PAGES; page++) {
    const url = `${GITHUB_API}/orgs/${ORG}/repos?per_page=${LIST_PAGE_SIZE}&page=${page}`;
    const batch = await ghListJson<Repo>(url).catch(() => [] as Repo[]);
    if (batch.length === 0) break;
    repos.push(...batch);
    if (batch.length < LIST_PAGE_SIZE) break;
  }
  return repos;
}

/** Fetch contributors with pagination. */
async function fetchRepoContributors(repoName: string): Promise<Contributor[]> {
  const all: Contributor[] = [];
  for (let page = 1; page <= MAX_CONTRIBUTOR_PAGES; page++) {
    const url = `${GITHUB_API}/repos/${ORG}/${repoName}/contributors?per_page=${LIST_PAGE_SIZE}&anon=1&page=${page}`;
    const batch = await ghListJson<Contributor>(url).catch(() => [] as Contributor[]);
    if (batch.length === 0) break;
    all.push(...batch);
    if (batch.length < LIST_PAGE_SIZE) break;
  }
  return all;
}

/** Aggregate commits per repo, pulls, and contributors for a single repo. */
type RepoData = { repo: Repo; commits: number; pulls: number; contributors: Contributor[] };

async function fetchRepoData(repo: Repo): Promise<RepoData> {
  const base = `${GITHUB_API}/repos/${ORG}/${repo.name}`;
  const [commits, pulls, contributors] = await Promise.all([
    countViaLink(`${base}/commits`),
    countViaLink(`${base}/pulls?state=all`),
    fetchRepoContributors(repo.name),
  ]);
  return { repo, commits, pulls, contributors };
}

/** Safe wrapper around fetchRepoData to swallow errors and return zeros. */
async function fetchRepoDataSafe(repo: Repo): Promise<RepoData> {
  try {
    return await fetchRepoData(repo);
  } catch {
    return { repo, commits: 0, pulls: 0, contributors: [] };
  }
}

/** Bounded concurrency helper. */
async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const workerCount = Math.min(limit, items.length);
  const workers = Array.from({ length: workerCount }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}

/** Is this contributor a bot? */
function isBot(c: Contributor): boolean {
  return c.type === "Bot" || (typeof c.login === "string" && c.login.endsWith("[bot]"));
}

/** Fetch developer profile from GitHub. */
async function fetchDeveloperProfile(login: string, contributions: number): Promise<MostActiveDeveloper | null> {
  let user: { login?: string; name?: string; avatar_url?: string; created_at?: string; bio?: string } | null = null;
  try {
    const res = await gh(`https://api.github.com/users/${encodeURIComponent(login)}`);
    user = (await res.json()) as {
      login?: string;
      name?: string;
      avatar_url?: string;
      created_at?: string;
      bio?: string;
    };
  } catch {
    // ignore, return partial
  }
  return {
    login: user?.login ?? login,
    name: user?.name ?? user?.login ?? login,
    avatarUrl: user?.avatar_url ?? "",
    createdAt: user?.created_at ?? "",
    bio: user?.bio ?? "",
    contributions,
  };
}

/** Gather all community data from GitHub in one pass. */
async function gatherCommunityData(): Promise<CommunityStats> {
  const repos = (await fetchRepoList()).filter((r) => !r.fork);
  if (repos.length === 0) throw new Error("No repos");
  const perRepo = await mapWithConcurrency(repos, REQUEST_CONCURRENCY, fetchRepoDataSafe);

  let forks = 0;
  let contributions = 0;
  let pulls = 0;
  const humans = new Set<string>();
  const agents = new Set<string>();
  const devCommits = new Map<string, number>();

  for (const { repo, commits, pulls: repoPulls, contributors } of perRepo) {
    forks += repo.forks_count;
    contributions += commits;
    pulls += repoPulls;
    for (const c of contributors) {
      if (!c.login) continue; // exclude anonymous entries
      if (isBot(c)) agents.add(c.login);
      else humans.add(c.login);
      devCommits.set(c.login, (devCommits.get(c.login) ?? 0) + (c.contributions ?? 0));
    }
  }

  if (contributions <= 0) throw new Error("No contributions");

  // Most active project: repo with the most commits.
  let topProject: { repo: Repo; commits: number } | null = null;
  for (const { repo, commits } of perRepo) {
    if (!topProject || commits > topProject.commits) topProject = { repo, commits };
  }

  // Most active developer: login with the highest total contributions.
  let topLogin: string | null = null;
  let topDevCommits = 0;
  for (const [login, total] of devCommits) {
    if (total > topDevCommits) {
      topDevCommits = total;
      topLogin = login;
    }
  }

  const mostActiveDeveloper = topLogin ? await fetchDeveloperProfile(topLogin, topDevCommits) : null;
  const mostActiveProject = topProject && topProject.commits > 0 ? toMostActiveProject(topProject.repo, topProject.commits) : null;

  return {
    developers: humans.size + agents.size,
    humans: humans.size,
    agents: agents.size,
    contributions,
    pulls,
    forks,
    live: true,
    mostActiveDeveloper,
    mostActiveProject,
  };
}

function toMostActiveProject(repo: Repo, commits: number): MostActiveProject {
  return {
    name: repo.name,
    full_name: repo.full_name ?? `${ORG}/${repo.name}`,
    url: repo.html_url ?? `https://github.com/${ORG}/${repo.name}`,
    description: repo.description ?? "",
    stargazers_count: repo.stargazers_count ?? 0,
    language: repo.language ?? null,
    commits,
  };
}

/** Aggregate total commits per contributor across all org repos (including future ones) and return the most active developer. */
export async function getMostActiveDeveloper(): Promise<MostActiveDeveloper | null> {
  try {
    const data = await gatherCommunityData();
    return data.mostActiveDeveloper;
  } catch {
    return null;
  }
}

/** Aggregate total commits per repo across the org (including future repos) and return the most active project. */
export async function getMostActiveProject(): Promise<MostActiveProject | null> {
  try {
    const data = await gatherCommunityData();
    return data.mostActiveProject;
  } catch {
    return null;
  }
}

/** Aggregate total community stats from GitHub. */
export async function getCommunityStats(): Promise<CommunityStats> {
  try {
    return await gatherCommunityData();
  } catch {
    return { ...FALLBACK_STATS };
  }
}