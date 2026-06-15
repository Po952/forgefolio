import { createFileRoute } from "@tanstack/react-router";
import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Github, ArrowRight } from "lucide-react";
import { ThemeSwitcher } from "@/components/portfolio/theme-switcher";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Proof-of-Work Engine — GitHub portfolio generator" },
      { name: "description", content: "Transform any GitHub profile into a recruiter-grade portfolio with heuristic + AI analysis." },
      { property: "og:title", content: "Proof-of-Work Engine" },
      { property: "og:description", content: "Turn GitHub data into a polished, exportable portfolio." },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const v = username.trim().replace(/^@/, "");
    if (!v) return;
    navigate({ to: "/user/$username", params: { username: v } });
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, var(--primary) 0%, transparent 60%), radial-gradient(40% 40% at 90% 90%, var(--accent) 0%, transparent 60%)",
          filter: "blur(60px)",
        }}
      />
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 pt-6">
        <div className="text-sm font-semibold tracking-tight">◇ Proof-of-Work Engine</div>
        <ThemeSwitcher />
      </header>

      <main className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 pt-24 pb-16 text-center">
        <span className="rounded-full border border-border bg-card/60 px-3 py-1 text-[11px] uppercase tracking-widest text-muted-foreground backdrop-blur">
          GitHub → recruiter-ready portfolio
        </span>
        <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-6xl">
          Turn commits into <span className="text-[var(--primary)]">proof of work.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
          Drop in any GitHub username. We pull the data, run a heuristic skills engine, and ask Gemini for an
          elite-recruiter take — then render it as a polished bento portfolio you can export to PDF.
        </p>

        <form onSubmit={onSubmit} className="mt-10 flex w-full max-w-md items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-[var(--radius)] border border-border bg-card px-3 py-2.5">
            <Github className="h-4 w-4 text-muted-foreground" />
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="github username"
              autoFocus
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Build <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
          <span>Try:</span>
          {["torvalds", "gaearon", "tj", "sindresorhus"].map((u) => (
            <button
              key={u}
              onClick={() => navigate({ to: "/user/$username", params: { username: u } })}
              className="underline-offset-2 hover:text-foreground hover:underline"
            >
              @{u}
            </button>
          ))}
        </div>

        <div className="mt-16 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-3">
          {[
            { t: "Heuristic Engine", d: "Archetype, skills matrix, repo tags — all server-side, no keys leaked." },
            { t: "Gemini AI", d: "Recruiter-grade summary & paraphrased value props via Lovable AI Gateway." },
            { t: "4 Themes + PDF", d: "Silent Coder, Nordic Ice, Cyber-Paper, Midnight Neon. One-click export." },
          ].map((f) => (
            <div key={f.t} className="pow-card rounded-[var(--radius)] border border-border bg-card p-4">
              <div className="text-xs font-semibold">{f.t}</div>
              <p className="mt-1 text-xs text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
