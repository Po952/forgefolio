// Pure heuristic analysis engine. No external AI dependencies.

export type GhUser = {
  login: string;
  name?: string | null;
  bio?: string | null;
  avatar_url?: string;
  html_url?: string;
  company?: string | null;
  location?: string | null;
  blog?: string | null;
  public_repos?: number;
  followers?: number;
  following?: number;
  created_at?: string;
};

export type GhRepo = {
  id: number;
  name: string;
  full_name?: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  size: number;
  fork: boolean;
  archived?: boolean;
  pushed_at: string;
  created_at: string;
  updated_at: string;
  topics?: string[];
  homepage?: string | null;
};

export type RepoTag = "Active Project" | "Library/Tool" | "MVP" | "Archived" | "Experiment";

export type AnalyzedRepo = GhRepo & {
  tag: RepoTag;
  detectedTech: string[];
  deepDive: string;
};

export type SkillsMatrix = {
  coreLanguages: { name: string; weight: number }[];
  frameworks: string[];
  tools: string[];
};

export type Analysis = {
  user: GhUser;
  summary: string;
  archetype: string;
  skills: SkillsMatrix;
  repos: AnalyzedRepo[];
  languageBreakdown: { name: string; value: number }[];
  activity: { date: string; updates: number; stars: number }[];
  stats: {
    totalStars: number;
    totalForks: number;
    repoCount: number;
    topLanguage: string;
  };
};

const FRAMEWORK_HINTS: Record<string, string> = {
  react: "React",
  next: "Next.js",
  nextjs: "Next.js",
  vue: "Vue",
  nuxt: "Nuxt",
  svelte: "Svelte",
  angular: "Angular",
  remix: "Remix",
  astro: "Astro",
  tanstack: "TanStack",
  django: "Django",
  flask: "Flask",
  fastapi: "FastAPI",
  rails: "Rails",
  laravel: "Laravel",
  spring: "Spring",
  express: "Express",
  nest: "NestJS",
  tailwind: "Tailwind",
  electron: "Electron",
  expo: "Expo",
  flutter: "Flutter",
  unity: "Unity",
  tensorflow: "TensorFlow",
  pytorch: "PyTorch",
  langchain: "LangChain",
};

const TOOL_HINTS: Record<string, string> = {
  docker: "Docker",
  kubernetes: "Kubernetes",
  k8s: "Kubernetes",
  terraform: "Terraform",
  aws: "AWS",
  gcp: "GCP",
  azure: "Azure",
  vercel: "Vercel",
  supabase: "Supabase",
  firebase: "Firebase",
  postgres: "PostgreSQL",
  mongo: "MongoDB",
  redis: "Redis",
  graphql: "GraphQL",
  prisma: "Prisma",
  webpack: "Webpack",
  vite: "Vite",
  jest: "Jest",
  cypress: "Cypress",
  playwright: "Playwright",
  github: "GitHub Actions",
};

function detectFromText(text: string, dict: Record<string, string>) {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const key of Object.keys(dict)) {
    if (lower.includes(key)) found.add(dict[key]);
  }
  return [...found];
}

function pickArchetype(top: string[], bio: string | null | undefined) {
  const set = new Set(top.map((s) => s.toLowerCase()));
  const bioL = (bio ?? "").toLowerCase();
  if (set.has("python") && (set.has("typescript") || set.has("javascript"))) return "Full-Stack Systems Architect";
  if (set.has("rust") || set.has("go") || set.has("c++") || set.has("c")) return "Performance & Systems Engineer";
  if (set.has("typescript") || set.has("javascript")) return "Frontend Product Engineer";
  if (set.has("python")) return bioL.includes("ml") || bioL.includes("ai") ? "ML / Data Engineer" : "Backend & Automation Engineer";
  if (set.has("swift") || set.has("kotlin") || set.has("dart")) return "Mobile Product Engineer";
  if (set.has("solidity")) return "Web3 Protocol Engineer";
  return "Polyglot Software Engineer";
}

function buildSummary(user: GhUser, archetype: string, langs: string[], stats: { totalStars: number; repoCount: number }) {
  const langPhrase = langs.slice(0, 3).join(", ") || "multiple languages";
  const bio = (user.bio ?? "").trim();
  const s1 = `${user.name || user.login} operates as a ${archetype.toLowerCase()}, working primarily in ${langPhrase}.`;
  const s2 = bio
    ? `In their own words: "${bio.replace(/"/g, "'")}".`
    : `Across ${stats.repoCount} public repositories they have earned ${stats.totalStars} community stars — a signal of shipped, used work.`;
  const s3 = `Recent activity points to a builder who favors iteration speed, clear repository hygiene, and a measurable proof-of-work trail.`;
  return [s1, s2, s3].join(" ");
}

function categorizeRepo(repo: GhRepo): RepoTag {
  if (repo.archived) return "Archived";
  const pushedAgoDays = (Date.now() - new Date(repo.pushed_at).getTime()) / 86_400_000;
  const desc = (repo.description ?? "").toLowerCase();
  if (repo.stargazers_count >= 25 && (desc.includes("library") || desc.includes("sdk") || desc.includes("cli") || desc.includes("tool"))) return "Library/Tool";
  if (repo.stargazers_count >= 50 && repo.size > 500) return "Library/Tool";
  if (pushedAgoDays <= 60 && repo.size > 200) return "Active Project";
  if (repo.size < 150 && pushedAgoDays > 180) return "Experiment";
  return "MVP";
}

function deepDive(repo: GhRepo, detected: string[]) {
  if (repo.description && repo.description.trim().length > 0) return repo.description.trim();
  const tech = [repo.language, ...detected].filter(Boolean).join(" · ");
  return tech ? `Detected stack: ${tech}.` : "No description provided — explore the source for details.";
}

export function analyze(user: GhUser, repos: GhRepo[]): Analysis {
  const own = repos.filter((r) => !r.fork);

  // language breakdown
  const langCount = new Map<string, number>();
  for (const r of own) {
    if (!r.language) continue;
    langCount.set(r.language, (langCount.get(r.language) ?? 0) + 1 + Math.min(r.stargazers_count, 10));
  }
  const langArr = [...langCount.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  const total = langArr.reduce((a, b) => a + b.value, 0) || 1;
  const languageBreakdown = langArr.map((l) => ({ name: l.name, value: Math.round((l.value / total) * 100) }));

  const topLangs = langArr.map((l) => l.name);
  const archetype = pickArchetype(topLangs, user.bio);

  // detect frameworks/tools across all repo metadata
  const allText = own.map((r) => `${r.name} ${r.description ?? ""} ${(r.topics ?? []).join(" ")}`).join(" ");
  const frameworks = detectFromText(allText, FRAMEWORK_HINTS);
  const tools = detectFromText(allText, TOOL_HINTS);

  const skills: SkillsMatrix = {
    coreLanguages: langArr.slice(0, 8).map((l) => ({ name: l.name, weight: Math.round((l.value / total) * 100) })),
    frameworks,
    tools,
  };

  // analyzed repos (sorted by stars then recency)
  const analyzedRepos: AnalyzedRepo[] = own
    .slice()
    .sort((a, b) => b.stargazers_count - a.stargazers_count || +new Date(b.pushed_at) - +new Date(a.pushed_at))
    .map((r) => {
      const text = `${r.name} ${r.description ?? ""} ${(r.topics ?? []).join(" ")}`;
      const detected = [
        ...detectFromText(text, FRAMEWORK_HINTS),
        ...detectFromText(text, TOOL_HINTS),
      ];
      return {
        ...r,
        tag: categorizeRepo(r),
        detectedTech: detected,
        deepDive: deepDive(r, detected),
      };
    });

  // activity timeline (group repo updates by month)
  const byMonth = new Map<string, { updates: number; stars: number }>();
  for (const r of own) {
    const d = new Date(r.pushed_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const cur = byMonth.get(key) ?? { updates: 0, stars: 0 };
    cur.updates += 1;
    cur.stars += r.stargazers_count;
    byMonth.set(key, cur);
  }
  const activity = [...byMonth.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .slice(-12)
    .map(([date, v]) => ({ date, ...v }));

  const totalStars = own.reduce((a, b) => a + b.stargazers_count, 0);
  const totalForks = own.reduce((a, b) => a + b.forks_count, 0);

  const stats = {
    totalStars,
    totalForks,
    repoCount: own.length,
    topLanguage: topLangs[0] ?? "—",
  };

  const summary = buildSummary(user, archetype, topLangs, stats);

  return {
    user,
    summary,
    archetype,
    skills,
    repos: analyzedRepos,
    languageBreakdown,
    activity,
    stats,
  };
}