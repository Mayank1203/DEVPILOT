const colors: Record<string, string> = {
  Java: "#b07219",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Go: "#00add8",
  Rust: "#dea584",
};

export default function LanguageBadge({ language }: { language: string | null }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="size-2 rounded-full" style={{ background: colors[language ?? ""] ?? "#8b8b95" }} />
      {language ?? "Unknown"}
    </span>
  );
}
