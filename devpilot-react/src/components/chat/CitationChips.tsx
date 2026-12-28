import type { Citation, Repository } from "@/lib/api";

export default function CitationChips({
  citations,
  repo,
}: {
  citations: Citation[];
  repo: Repository;
}) {
  const valid = (citations ?? []).filter((c) => Boolean(c?.filePath));
  if (!valid.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {valid.map((c, i) => {
        const end = c.endLine ?? c.startLine;
        const lines = c.startLine ? `:${c.startLine}-${end}` : "";
        const hash = c.startLine ? `#L${c.startLine}-L${end}` : "";
        const path = c.filePath.split("/").map(encodeURIComponent).join("/");

        return (
          <a
            key={`${c.filePath}-${i}`}
            title={c.filePath}
            target="_blank"
            rel="noreferrer"
            href={
              repo.htmlUrl
                ? `${repo.htmlUrl}/blob/${repo.defaultBranch}/${path}${hash}`
                : undefined
            }
            className="rounded-md border border-line px-2 py-1 font-mono text-xs text-emerald-500"
          >
            {c.filePath.split("/").pop()}
            {lines}
          </a>
        );
      })}
    </div>
  );
}