import { useTheme, type Theme } from "@/context/theme-context";
import { useLogout, useMe } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const themes: Theme[] = ["light", "dark", "system"];
const card = "rounded-xl border border-line bg-surface p-5";

export default function SettingsPage() {
  const { data: user } = useMe();
  const { theme, setTheme } = useTheme();
  const logout = useLogout();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-xl font-semibold">Settings</h1>
      <section className={cn(card, "flex items-center gap-4")}>
        {user?.avatarUrl && <img src={user.avatarUrl} alt="" className="size-14 rounded-full" />}
        <div>
          <p className="font-medium">{user?.displayName}</p>
          <p className="text-sm text-muted">@{user?.githubUsername}</p>
          <p className="font-mono text-xs text-muted">GitHub ID {user?.githubId}</p>
        </div>
      </section>
      <section className="grid grid-cols-3 gap-3">
        {themes.map((t) => (
          <button key={t} onClick={() => setTheme(t)} aria-pressed={theme === t} className={cn(card, "text-sm capitalize", theme === t && "border-indigo-500")}>
            {t}
          </button>
        ))}
      </section>
      <section className={cn(card, "flex items-center justify-between")}>
        <p className="text-sm">Active session</p>
        <button onClick={() => logout.mutate()} disabled={logout.isPending} className="rounded-lg border border-red-500/50 px-4 py-2 text-sm text-red-500">
          Sign out
        </button>
      </section>
    </div>
  );
}
