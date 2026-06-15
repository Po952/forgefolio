import type { Analysis } from "@/lib/analysis";
import type { AiSummary } from "@/lib/ai-summary.functions";
import { ThemeSwitcher } from "./theme-switcher";
import { ExportPDF } from "./export-pdf";
import { BentoCell, CellTitle, ShimmerLine } from "./bento";
import { LanguageOrbit, ContributionActivity } from "./charts";
import { RepoCard } from "./repo-card";
import { Github, MapPin, Users, Star, GitFork, Book, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { generateAiSummary } from "@/lib/ai-summary.functions";
import { useEffect, type ReactNode } from "react";

export function Portfolio({ analysis }: { analysis: Analysis }) {
  const { user, summary, archetype, skills, repos, languageBreakdown, activity, stats } = analysis;

  const fn = useServerFn(generateAiSummary);
  const ai = useMutation({
    mutationFn: () =>
      fn({
        data: {
          login: user.login,
          name: user.name ?? null,
          bio: user.bio ?? null,
          topLanguages: skills.coreLanguages.map((l) => l.name),
          detectedFrameworks: skills.frameworks,
          detectedTools: skills.tools,
          repos: repos.slice(0, 4).map((r) => ({
            name: r.name,
            description: r.description,
            language: r.language,
            stars: r.stargazers_count,
            topics: r.topics ?? [],
          })),
        },
      }),
  });

  useEffect(() => {
    ai.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.login]);

  const aiSummary: AiSummary | undefined = ai.data;
  const aiByName = new Map((aiSummary?.categorizedRepos ?? []).map((r) => [r.name, r]));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="pow-no-print mx-auto flex max-w-7xl flex-col gap-4 px-6 pt-6 md:flex-row md:items-center md:justify-between">
        <a href="/" className="text-sm font-semibold tracking-tight">◇ Proof-of-Work Engine</a>
        <div className="flex flex-wrap items-center gap-3">
          <ThemeSwitcher />
          <ExportPDF targetId="pow-capture" filename={`${user.login}-portfolio.pdf`} />
        </div>
      </header>

      <main id="pow-capture" className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <BentoCell className="md:col-span-4" delay={0}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              {user.avatar_url && (
                <img src={user.avatar_url} alt={user.login} crossOrigin="anonymous" className="h-20 w-20 rounded-[var(--radius)] border border-border object-cover" />
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-[var(--primary)]" />
                  {aiSummary?.archetype || archetype}
                </div>
                <h1 className="mt-1 text-2xl font-bold tracking-tight">{user.name || user.login}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <a href={user.html_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
                    <Github className="h-3 w-3" /> @{user.login}
                  </a>
                  {user.location && (<span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {user.location}</span>)}
                  {typeof user.followers === "number" && (<span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {user.followers} followers</span>)}
                </div>
                <div className="mt-4">
                  {ai.isPending ? (
                    <SummarySkeleton />
                  ) : (
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {aiSummary?.professionalSummary || summary}
                    </p>
                  )}
                  {ai.isError && (
                    <p className="mt-2 text-[11px] text-destructive">
                      AI enhancement unavailable — showing heuristic summary.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </BentoCell>

          <BentoCell className="md:col-span-2" delay={0.05}>
            <CellTitle>Signal</CellTitle>
            <div className="grid grid-cols-2 gap-3">
              <Stat icon={<Star className="h-4 w-4" />} label="Stars" value={stats.totalStars} />
              <Stat icon={<GitFork className="h-4 w-4" />} label="Forks" value={stats.totalForks} />
              <Stat icon={<Book className="h-4 w-4" />} label="Repos" value={stats.repoCount} />
              <Stat icon={<span className="h-2 w-2 rounded-full bg-primary" />} label="Top Lang" value={stats.topLanguage} />
            </div>
          </BentoCell>

          <BentoCell className="md:col-span-3" delay={0.1}>
            <CellTitle>Language Orbit</CellTitle>
            <LanguageOrbit data={languageBreakdown} />
          </BentoCell>

          <BentoCell className="md:col-span-3" delay={0.15}>
            <CellTitle>Contribution Activity</CellTitle>
            <ContributionActivity data={activity} />
          </BentoCell>

          <BentoCell className="md:col-span-6" delay={0.2}>
            <CellTitle>
              Skills Matrix {ai.isPending && <span className="ml-2 text-[10px] text-[var(--primary)]">analyzing…</span>}
            </CellTitle>
            {ai.isPending ? (
              <SkillsSkeleton />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <SkillGroup title="Core Languages">
                  {skills.coreLanguages.map((l) => (
                    <div key={l.name} className="flex items-center justify-between gap-3">
                      <span className="text-xs">{l.name}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--muted)]">
                        <div className="h-full bg-primary transition-all" style={{ width: `${Math.max(8, l.weight)}%` }} />
                      </div>
                      <span className="w-9 text-right text-[10px] text-muted-foreground">{l.weight}%</span>
                    </div>
                  ))}
                </SkillGroup>
                <SkillGroup title="Frameworks">
                  <ChipRow items={aiSummary?.skillsMatrix.frameworks?.length ? aiSummary.skillsMatrix.frameworks : skills.frameworks} empty="None detected." />
                </SkillGroup>
                <SkillGroup title="Developer Tools">
                  <ChipRow items={aiSummary?.skillsMatrix.tools?.length ? aiSummary.skillsMatrix.tools : skills.tools} empty="None detected." />
                </SkillGroup>
              </div>
            )}
          </BentoCell>

          <BentoCell className="md:col-span-6" delay={0.25}>
            <CellTitle>Repositories — Deep Dive</CellTitle>
            {repos.length === 0 ? (
              <p className="text-sm text-muted-foreground">No public repositories.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {repos.slice(0, 12).map((r, i) => {
                  const aiRepo = aiByName.get(r.name);
                  return (
                    <RepoCard
                      key={r.id}
                      repo={r}
                      index={i}
                      aiBlurb={aiRepo?.valueProposition}
                      aiCategory={aiRepo?.category}
                    />
                  );
                })}
              </div>
            )}
          </BentoCell>
        </div>

        <footer className="mt-10 text-center text-[11px] text-muted-foreground">
          Generated by the Proof-of-Work Engine · Heuristic + AI analysis.
        </footer>
      </main>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="rounded-[var(--radius)] border border-border bg-[var(--muted)]/40 p-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon} {label}
      </div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}

function SkillGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function ChipRow({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length) return <span className="text-xs text-muted-foreground">{empty}</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <span key={t} className="rounded-full border border-border bg-[var(--secondary)] px-2 py-0.5 text-[11px] text-secondary-foreground">
          {t}
        </span>
      ))}
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <ShimmerLine width="92%" />
      <ShimmerLine width="88%" />
      <ShimmerLine width="74%" />
    </div>
  );
}

function SkillsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <ShimmerLine width="40%" />
          <ShimmerLine width="80%" />
          <ShimmerLine width="65%" />
          <ShimmerLine width="50%" />
        </div>
      ))}
    </div>
  );
}