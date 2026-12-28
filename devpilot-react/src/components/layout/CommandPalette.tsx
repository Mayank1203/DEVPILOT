import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/context/theme-context";
import { useLogout } from "@/hooks/use-auth";
import { useRepos, useSyncRepos } from "@/hooks/use-repos";
import { cn } from "@/lib/utils";

type Props = { open: boolean; setOpen: (open: boolean) => void };

function fuzzy(text: string, query: string) {
  let i = 0;
  const q = query.toLowerCase();
  for (const ch of text.toLowerCase()) if (ch === q[i]) i++;
  return i === q.length;
}

export default function CommandPalette({ open, setOpen }: Props) {
  const navigate = useNavigate();
  const { toggle } = useTheme();
  const logout = useLogout();
  const { data: repos = [] } = useRepos();
  const sync = useSyncRepos();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    setQuery("");
    setActive(0);
  }, [open]);

  if (!open) return null;

  const commands = [
    { label: "Go to Overview", run: () => navigate("/dashboard/overview") },
    { label: "Go to Repositories", run: () => navigate("/dashboard") },
    { label: "Go to Settings", run: () => navigate("/dashboard/settings") },
    { label: "Sync GitHub repositories", run: () => sync.mutate() },
    { label: "Toggle theme", run: toggle },
    { label: "Sign out", run: () => logout.mutate() },
    ...repos.filter((r) => r.indexStatus === "READY").map((r) => ({ label: `Chat: ${r.fullName}`, run: () => navigate(`/chat/${r.id}`) })),
  ];
  const results = commands.filter((c) => fuzzy(c.label, query));

  const select = (index: number) => {
    const command = results[index];
    if (!command) return;
    setOpen(false);
    command.run();
  };

  return (
    <div onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/50 p-4 pt-24">
      <div onClick={(e) => e.stopPropagation()} className="mx-auto max-w-lg rounded-xl border border-line bg-surface shadow-2xl">
        <input
          autoFocus
          value={query}
          placeholder="Type a command or search…"
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const step = e.key === "ArrowDown" ? 1 : -1;
              setActive((a) => (a + step + results.length) % (results.length || 1));
            } else if (e.key === "Enter") select(active);
          }}
          className="w-full border-b border-line bg-transparent px-4 py-3 text-sm outline-none"
        />
        <ul className="max-h-72 overflow-y-auto p-2">
          {results.map((c, i) => (
            <li key={c.label}>
              <button ref={i === active ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined} onClick={() => select(i)} onMouseMove={() => setActive(i)} className={cn("w-full rounded-lg px-3 py-2 text-left text-sm", i === active && "bg-bg")}>
                {c.label}
              </button>
            </li>
          ))}
          {!results.length && <li className="px-3 py-2 text-sm text-muted">No results</li>}
        </ul>
      </div>
    </div>
  );
}
