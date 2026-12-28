import { useRepoStatus, useStartIndex } from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";

export default function IndexingState({ repo }: { repo: Repository }) {
  const { data: live } = useRepoStatus(repo.id, repo.indexStatus === "INDEXING");
  const start = useStartIndex();
  const { indexStatus, filesProcessed, filesTotal, errorMessage } = live ?? repo;

  return (
    <div className="mx-auto mt-24 max-w-md space-y-4 text-center">
      <h1 className="font-mono font-semibold">{repo.fullName}</h1>
      {indexStatus === "INDEXING" ? (
        <>
          <progress value={filesTotal ? filesProcessed : undefined} max={filesTotal || 1} className="w-full accent-indigo-500" />
          <p className="text-sm text-muted">Indexing {filesProcessed} / {filesTotal} files</p>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">{indexStatus === "FAILED" ? (errorMessage ?? "Indexing failed.") : "Index this repository to start chatting."}</p>
          <button onClick={() => start.mutate(repo.id)} disabled={start.isPending} className="rounded-lg bg-fg px-4 py-2 text-sm text-bg">
            {indexStatus === "FAILED" ? "Retry Indexing" : "Start Indexing"}
          </button>
        </>
      )}
    </div>
  );
}
