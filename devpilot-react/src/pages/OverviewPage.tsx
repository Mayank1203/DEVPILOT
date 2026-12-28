import { Link } from "react-router-dom";
import RepoCard from "@/components/dashboard/RepoCard";
import { useRepos } from "@/hooks/use-repos";

const card = "rounded-xl border border-line bg-surface p-4";

export default function OverviewPage() {
  const { data: repos = [], isPending, error } = useRepos();
  if (isPending) return <p className="text-muted">Loading…</p>;
  if (error) return <p className="text-red-500">{error.message}</p>;

  const ready = repos.filter((r) => r.indexStatus === "READY").length;
  const coverage = repos.length ? Math.round((ready / repos.length) * 100) : 0;
  const stats = [
    ["Total Repositories", repos.length],
    ["Indexed & Ready", ready],
    ["Currently Indexing", repos.filter((r) => r.indexStatus === "INDEXING").length],
    ["Total Code Chunks", repos.reduce((sum, r) => sum + r.chunkCount, 0)],
  ] as const;

  const counts = new Map<string, number>();
  for (const { language } of repos) if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
  const languages = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const recent = [...repos].sort((a, b) => (b.indexedAt ?? "").localeCompare(a.indexedAt ?? "")).slice(0, 6);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([name, value]) => (
          <div key={name} className={card}>
            <p className="text-xs text-muted">{name}</p>
            <p className="mt-1 text-2xl font-semibold">{value.toLocaleString()}</p>
          </div>
        ))}
      </div>
      <div className={card}>
        <p className="mb-2 text-sm">Indexing Coverage: {coverage}%</p>
        <progress value={coverage} max={100} className="h-2 w-full accent-emerald-500" />
      </div>
      <div className={card}>
        <p className="mb-2 text-sm">Top Languages</p>
        {languages.map(([name, count]) => (
          <div key={name} className="flex items-center gap-3 py-1 font-mono text-xs">
            <span className="w-24 truncate">{name}</span>
            <div className="flex-1"><div className="h-2 rounded bg-indigo-500" style={{ width: `${(count / languages[0][1]) * 100}%` }} /></div>
            <span>{count}</span>
          </div>
        ))}
      </div>
      <h2 className="font-semibold">Recent Repositories</h2>
      {!repos.length && <Link to="/dashboard" className="text-sm underline">Sync your repositories</Link>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {recent.map((r) => <RepoCard key={r.id} repo={r} />)}
      </div>
    </div>
  );
}