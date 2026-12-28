import { useState } from "react";
import type { ChatSession } from "@/lib/api";
import { cn } from "@/lib/utils";

type Props = { sessions: ChatSession[]; activeId: string | null; onSelect: (id: string | null) => void };

export default function ChatSidebar({ sessions, activeId, onSelect }: Props) {
  const [search, setSearch] = useState("");
  const visible = sessions
    .filter((s) => s.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <aside className="flex max-h-40 shrink-0 flex-col gap-2 md:max-h-none md:w-56">
      <button onClick={() => onSelect(null)} className="rounded-lg border border-line bg-surface py-2 text-sm">New Chat</button>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats" className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm" />
      <div className="min-h-0 overflow-y-auto">
        {visible.map((s) => (
          <button key={s.id} onClick={() => onSelect(s.id)} className={cn("block w-full truncate rounded-lg px-3 py-2 text-left text-sm text-muted", s.id === activeId && "bg-surface text-fg")}>
            {s.title}
          </button>
        ))}
      </div>
    </aside>
  );
}
