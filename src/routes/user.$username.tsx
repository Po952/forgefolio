import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAnalysis } from "@/lib/github.functions";
import { Portfolio } from "@/components/portfolio/portfolio";
import { ShimmerLine } from "@/components/portfolio/bento";
import { AlertCircle } from "lucide-react";

export const Route = createFileRoute("/user/$username")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.username} — Proof-of-Work Portfolio` },
      { name: "description", content: `AI-enhanced GitHub portfolio for @${params.username}.` },
      { property: "og:title", content: `${params.username} — Proof-of-Work Portfolio` },
      { property: "og:description", content: `Heuristic + Gemini analysis of @${params.username}'s GitHub footprint.` },
    ],
  }),
  component: UserPage,
});

function UserPage() {
  const { username } = Route.useParams();
  const fn = useServerFn(getAnalysis);
  const router = useRouter();

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["analysis", username],
    queryFn: () => fn({ data: { username } }),
    retry: 1,
    staleTime: 5 * 60_000,
  });

  if (isLoading) return <LoadingState username={username} />;

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="max-w-md rounded-[var(--radius)] border border-destructive/40 bg-card p-6 text-center">
          <AlertCircle className="mx-auto mb-3 h-6 w-6 text-destructive" />
          <h1 className="text-base font-semibold">Couldn't load @{username}</h1>
          <p className="mt-2 text-xs text-muted-foreground">{(error as Error).message}</p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="rounded-[var(--radius)] bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isFetching ? "Retrying…" : "Retry"}
            </button>
            <button
              onClick={() => router.navigate({ to: "/" })}
              className="rounded-[var(--radius)] border border-border px-3 py-2 text-xs font-medium"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;
  return <Portfolio analysis={data} />;
}

function LoadingState({ username }: { username: string }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 pt-6">
        <div className="text-sm font-semibold tracking-tight">◇ Proof-of-Work Engine</div>
        <div className="text-xs text-muted-foreground">analyzing @{username}…</div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <SkelCard className="md:col-span-4 h-44" />
          <SkelCard className="md:col-span-2 h-44" />
          <SkelCard className="md:col-span-3 h-60" />
          <SkelCard className="md:col-span-3 h-60" />
          <SkelCard className="md:col-span-6 h-40" />
          <SkelCard className="md:col-span-6 h-72" />
        </div>
      </main>
    </div>
  );
}

function SkelCard({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-[var(--radius)] border border-border bg-card p-5 ${className}`}>
      <div className="flex flex-col gap-3">
        <ShimmerLine width="40%" />
        <ShimmerLine width="90%" />
        <ShimmerLine width="80%" />
        <ShimmerLine width="55%" />
      </div>
    </div>
  );
}