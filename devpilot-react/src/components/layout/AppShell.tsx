import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { FolderGit2, LayoutDashboard, LogOut, Menu, PanelLeft, Settings, SunMoon } from "lucide-react";
import { DevPilotIcon } from "@/components/icons/BrandIcons";
import CommandPalette from "@/components/layout/CommandPalette";
import { useTheme } from "@/context/theme-context";
import { useLogout, useMe } from "@/hooks/use-auth";
import { useRepos } from "@/hooks/use-repos";
import { cn } from "@/lib/utils";

const links = [
  { to: "/dashboard/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/dashboard", label: "Repositories", icon: FolderGit2 },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function AppShell() {
  const { data: user } = useMe();
  const logout = useLogout();
  const { data: repos = [] } = useRepos();
  const indexing = repos.some((r) => r.indexStatus === "INDEXING");
  const { toggle } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const label = cn(collapsed && "md:hidden");
  const item = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:text-fg";

  return (
    <div className="flex h-screen">
      {drawer && <div onClick={() => setDrawer(false)} className="fixed inset-0 z-20 bg-black/50 md:hidden" />}
      <aside className={cn("fixed inset-y-0 left-0 z-30 flex w-60 flex-col gap-1 border-r border-line bg-surface p-3 md:static md:visible md:translate-x-0", !drawer && "invisible -translate-x-full", collapsed && "md:w-16")}>
        <div className="flex items-center gap-2 px-3 py-2 font-semibold">
          <DevPilotIcon className="size-5 shrink-0 text-indigo-500" /> <span className={label}>DevPilot</span>
        </div>
        {links.map(({ to, label: text, icon: Icon }) => (
          <NavLink key={to} to={to} end title={text} onClick={() => setDrawer(false)} className={({ isActive }) => cn(item, isActive && "bg-bg font-medium text-fg")}>
            <Icon className="size-4 shrink-0" /> <span className={label}>{text}</span>
          </NavLink>
        ))}
        {indexing && (
          <p className="flex items-center gap-2 px-3 py-2 text-xs text-indigo-500">
            <span className="size-2 animate-pulse rounded-full bg-indigo-500" /> <span className={label}>Indexing…</span>
          </p>
        )}
        <div className={cn("min-h-0 flex-1 overflow-y-auto", label)}>
          {repos.filter((r) => r.indexStatus === "READY").map((r) => (
            <NavLink key={r.id} to={`/chat/${r.id}`} onClick={() => setDrawer(false)} className={cn(item, "font-mono text-xs")}>
              <span className="truncate">{r.name}</span>
            </NavLink>
          ))}
        </div>
        <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3">
          <div className="flex items-center gap-3 px-2 py-1">
            {user?.avatarUrl && <img src={user.avatarUrl} alt="" className="size-7 rounded-full" />}
            <span className={cn("truncate text-sm", label)}>@{user?.githubUsername}</span>
          </div>
          <button onClick={toggle} title="Toggle theme" className={item}>
            <SunMoon className="size-4 shrink-0" /> <span className={label}>Toggle theme</span>
          </button>
          <button onClick={() => logout.mutate()} title="Sign out" className={item}>
            <LogOut className="size-4 shrink-0" /> <span className={label}>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line px-4 py-2">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="md:hidden">
            <Menu className="size-5" />
          </button>
          <button onClick={() => setCollapsed((v) => !v)} aria-label="Collapse sidebar" className="hidden md:block">
            <PanelLeft className="size-5 text-muted" />
          </button>
          <button onClick={() => setPalette(true)} className="rounded-lg border border-line px-3 py-1 font-mono text-xs text-muted">
            Ctrl K
          </button>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
      <CommandPalette open={palette} setOpen={setPalette} />
    </div>
  );
}
