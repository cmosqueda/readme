// Followers and following from GitHub's public REST API, read straight from the browser.
// Unauthenticated calls are limited to 60 an hour per visitor, so results are cached.
export const GITHUB_LOGIN = "rocketpuncher1000";

export type Relation = "mutual" | "follower" | "following";
export type CrewMember = { login: string; avatar: string; relation: Relation };
export type Crew = { members: CrewMember[]; followers: number; following: number; mutuals: number };
export type GithubProfile = {
  name: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  created_at: string;
  public_repos: number;
  followers: number;
  following: number;
};

type ListedUser = { login: string; avatar_url: string };

const CACHE_KEY = "rocket-crew-v1";
const CACHE_TIME = 60 * 60 * 1000;

async function github<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.github.com/users/${path}`, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`GitHub request failed (${response.status})`);
  return response.json() as Promise<T>;
}

function readCache(): { saved: number; crew: Crew } | null {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
  } catch {
    return null;
  }
}

export async function loadCrew(): Promise<Crew> {
  const cache = readCache();
  if (cache && Date.now() - cache.saved < CACHE_TIME) return cache.crew;
  try {
    // One page of 100 each. Add pagination if either list outgrows it.
    const [followers, following] = await Promise.all([
      github<ListedUser[]>(`${GITHUB_LOGIN}/followers?per_page=100`),
      github<ListedUser[]>(`${GITHUB_LOGIN}/following?per_page=100`),
    ]);
    const followed = new Set(following.map((user) => user.login));
    const followedBy = new Set(followers.map((user) => user.login));
    const toMember = (user: ListedUser, relation: Relation): CrewMember => ({ login: user.login, avatar: user.avatar_url, relation });
    const members = [
      ...followers.filter((user) => followed.has(user.login)).map((user) => toMember(user, "mutual")),
      ...followers.filter((user) => !followed.has(user.login)).map((user) => toMember(user, "follower")),
      ...following.filter((user) => !followedBy.has(user.login)).map((user) => toMember(user, "following")),
    ];
    const crew = {
      members,
      followers: followers.length,
      following: following.length,
      mutuals: members.filter((member) => member.relation === "mutual").length,
    };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ saved: Date.now(), crew }));
    } catch { /* Storage can be disabled. */ }
    return crew;
  } catch (error) {
    if (cache) return cache.crew; // A stale roster beats an empty ship.
    throw error;
  }
}

const profiles = new Map<string, Promise<GithubProfile>>();

export function loadProfile(login: string): Promise<GithubProfile> {
  let profile = profiles.get(login);
  if (!profile) {
    profile = github<GithubProfile>(login);
    profiles.set(login, profile);
    profile.catch(() => profiles.delete(login));
  }
  return profile;
}
