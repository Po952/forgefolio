import { motion } from "framer-motion";
import { Star, GitFork, ExternalLink } from "lucide-react";
import type { AnalyzedRepo } from "@/lib/analysis";

const tagStyles: Record<string, string> = {
  "Active Project": "bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]/40",
  "Library/Tool": "bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/40",
  MVP: "bg-[var(--muted)] text-muted-foreground border-border",
  Archived: "bg-destructive/10 text-destructive border-destructive/30",
  Experiment: "bg-[var(--secondary)] text-secondary-foreground border-border",
};

export function RepoCard({ repo, index, aiBlurb, aiCategory }: { repo: AnalyzedRepo; index: number; aiBlurb?: string; aiCategory?: string }) {
  return (
    <motion.a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4, ease: "easeOut" }}
      className="pow-card flex flex-col gap-3 rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-1 text-sm font-semibold">{repo.name}</h3>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${tagStyles[repo.tag]}`}>
          {repo.tag}
        </span>
        {aiCategory && (
          <span className="rounded-full border border-[var(--ring)]/40 bg-[var(--primary)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--primary)]">
            {aiCategory}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Deep Dive</div>
        <p className="line-clamp-3 text-xs leading-relaxed text-foreground/90">
          {aiBlurb || repo.deepDive}
        </p>
      </div>

      {repo.detectedTech.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {repo.detectedTech.slice(0, 5).map((t) => (
            <span key={t} className="rounded border border-border bg-[var(--muted)] px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto flex items-center gap-3 text-[11px] text-muted-foreground">
        {repo.language && (
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
            {repo.language}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Star className="h-3 w-3" /> {repo.stargazers_count}
        </span>
        <span className="inline-flex items-center gap-1">
          <GitFork className="h-3 w-3" /> {repo.forks_count}
        </span>
      </div>
    </motion.a>
  );
}