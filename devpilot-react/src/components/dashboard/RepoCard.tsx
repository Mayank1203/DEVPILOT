import { Link } from "react-router-dom";
import LanguageBadge from "@/components/dashboard/LanguageBadge";
import RepoStatusBadge from "@/components/dashboard/RepoStatusBadge";
import { useRepoStatus, useStartIndex } from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";

const primary = "rounded-lg bg-fg px-3 py-1.5 text-xs font-medium text-bg disabled:opacity-60";

export default function RepoCard({ repo }: { repo: Repository }) {
  const { data: live } = useRepoStatus(repo.id, repo.indexStatus === "INDEXING");
  const start = useStartIndex();
  const current = repo.indexStatus === "INDEXING" && live ? { ...repo, ...live } : repo;
  const { indexStatus: status, filesTotal, filesProcessed } = current;
  const index = () => start.mutate(repo.id);

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <h2 className="truncate font-mono text-sm font-semibold" title={repo.fullName}>{repo.name}</h2>
        <RepoStatusBadge status={status} />
      </div>
      <p className="line-clamp-2 text-sm text-muted">{repo.description ?? "No description"}</p>
      <div className="flex flex-wrap gap-3 font-mono text-xs text-muted">
        <LanguageBadge language={repo.language} />
        <span>{repo.isPrivate ? "Private" : "Public"}</span>
        <span>{repo.defaultBranch}</span>
        <span>{current.chunkCount} chunks</span>
      </div>
      {status === "INDEXING" && (
        <div>
          <progress value={filesTotal ? filesProcessed : undefined} max={filesTotal || 1} className="h-1.5 w-full accent-indigo-500" />
          <p className="font-mono text-xs text-muted">{filesProcessed} / {filesTotal} files</p>
        </div>
      )}
      {status === "FAILED" && current.errorMessage && <p className="text-xs text-red-500">{current.errorMessage}</p>}
      <div className="mt-auto flex gap-2">
        {status === "READY" ? (
          <>
            <Link to={`/chat/${repo.id}`} className={primary}>Open Chat</Link>
            <button onClick={index} disabled={start.isPending} className="rounded-lg border border-line px-3 py-1.5 text-xs">Re-index</button>
          </>
        ) : (
          <button onClick={index} disabled={status === "INDEXING" || start.isPending} className={primary}>
            {status === "INDEXING" ? "Indexing…" : status === "FAILED" ? "Retry Index" : "Index Now"}
          </button>
        )}
      </div>
    </article>
  );
}
