import type { IndexStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

const styles: Record<IndexStatus, string> = {
  READY: "text-emerald-500",
  INDEXING: "text-indigo-500 animate-pulse",
  PENDING: "text-muted",
  FAILED: "text-red-500",
};

export default function RepoStatusBadge({ status }: { status: IndexStatus }) {
  return <span className={cn("rounded-full border border-current px-2 py-0.5 font-mono text-[10px]", styles[status])}>{status}</span>;
}
