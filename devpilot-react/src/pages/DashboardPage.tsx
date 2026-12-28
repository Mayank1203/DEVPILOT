import { useState } from "react";
import RepoCard from "@/components/dashboard/RepoCard";
import { useRepos, useSyncRepos } from "@/hooks/use-repos";
import { cn } from "@/lib/utils";

const tabs = ["ALL", "READY", "INDEXING", "PENDING", "FAILED"] as const;
const field = "rounded-lg border border-line bg-surface px-3 py-2 text-sm";
const grid = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export default function DashboardPage() {
  const { data: repos = [], isPending, error } = useRepos();
  const sync = useSyncRepos();
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");
  const [tab, setTab] = useState<(typeof tabs)[number]>("ALL");

  const languages = [...new Set(repos.flatMap((r) => r.language ?? []))].sort();
  const visible = repos.filter(
    (r) =>
      r.fullName.toLowerCase().includes(search.toLowerCase()) &&
      (!language || r.language === language) &&
      (tab === "ALL" || r.indexStatus === tab),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search repositories" className={cn(field, "min-w-48 flex-1")} />
        <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language" className={field}>
          <option value="">All languages</option>
          {languages.map((l) => <option key={l}>{l}</option>)}
        </select>
        <button onClick={() => sync.mutate()} disabled={sync.isPending} className={field}>
          {sync.isPending ? "Syncing…" : "Sync GitHub"}
        </button>
      </div>
      <div className="flex flex-wrap gap-1">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("rounded-md px-3 py-1 font-mono text-xs text-muted", tab === t && "bg-surface text-fg")}>
            {t} {t === "ALL" ? repos.length : repos.filter((r) => r.indexStatus === t).length}
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-red-500">{error.message}</p>}
      {isPending ? (
        <div className={grid}>
          {[0, 1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-surface" />)}
        </div>
      ) : (
        <div className={grid}>
          {visible.map((r) => <RepoCard key={r.id} repo={r} />)}
        </div>
      )}
      {!isPending && !error && !visible.length && <p className="text-sm text-muted">No repositories found.</p>}
    </div>
  );
}
