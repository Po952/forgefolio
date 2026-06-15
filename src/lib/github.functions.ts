import { createServerFn } from "@tanstack/react-start";
import { analyze, type Analysis, type GhRepo, type GhUser } from "./analysis";

async function gh<T>(url: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "proof-of-work-engine",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error(`GitHub user not found`);
    if (res.status === 403) throw new Error(`GitHub rate limit reached — try again shortly`);
    throw new Error(`GitHub error ${res.status}`);
  }
  return (await res.json()) as T;
}

export const getAnalysis = createServerFn({ method: "GET" })
  .inputValidator((d: { username: string }) => {
    const username = String(d?.username ?? "").trim();
    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(username)) {
      throw new Error("Invalid GitHub username");
    }
    return { username };
  })
  .handler(async ({ data }): Promise<Analysis> => {
    const [user, repos] = await Promise.all([
      gh<GhUser>(`https://api.github.com/users/${data.username}`),
      gh<GhRepo[]>(
        `https://api.github.com/users/${data.username}/repos?per_page=100&sort=updated`,
      ),
    ]);
    return analyze(user, repos);
  });