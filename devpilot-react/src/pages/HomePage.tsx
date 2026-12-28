import { useState } from "react";
import { Link } from "react-router-dom";
import { Database, FileCode2, Moon, Sun, Zap } from "lucide-react";
import { DevPilotIcon, GitHubIcon } from "@/components/icons/BrandIcons";
import { useTheme } from "@/context/theme-context";

const features = [
  { icon: Database, title: "pgvector Semantic Indexing", text: "Your code is chunked and embedded, so you can search by meaning." },
  { icon: Zap, title: "Streaming Grounded Answers", text: "Answers arrive token by token, based on your own repository." },
  { icon: FileCode2, title: "Line-Level GitHub Citations", text: "Every answer points to the exact files and lines it used." },
];

const snippet = `http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/oauth2/**").permitAll()
    .anyRequest().authenticated())
  .oauth2Login(Customizer.withDefaults());`;

export default function HomePage() {
  const { toggle } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative min-h-screen">
      <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[36rem]" />
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 h-[36rem]" />

      <div className="relative mx-auto max-w-5xl px-4">
        <header className="flex items-center justify-between py-5">
          <span className="flex items-center gap-2 font-semibold">
            <DevPilotIcon className="size-5 text-indigo-500" /> DevPilot
          </span>
          <button onClick={toggle} aria-label="Toggle theme" className="rounded-lg border border-line bg-surface p-2">
            <Sun className="hidden size-4 dark:block" />
            <Moon className="size-4 dark:hidden" />
          </button>
        </header>

        <section className="py-16 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Chat with your <span className="text-indigo-500">codebase</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-muted">
            DevPilot indexes your GitHub repositories and answers architecture questions with cited source lines.
          </p>
          <Link to="/login" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-fg px-5 py-3 text-sm font-medium text-bg hover:opacity-90">
            <GitHubIcon className="size-4" /> Sign in with GitHub
          </Link>
        </section>

        <section className="mx-auto max-w-2xl rounded-xl border border-line bg-surface p-5 shadow-xl">
          <p className="mb-4 font-mono text-xs text-muted">Preview · sample conversation</p>
          <p className="ml-auto w-fit rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white">
            How is authentication configured?
          </p>
          <p className="mt-4 text-sm">
            Spring Security uses GitHub OAuth2 login. OAuth routes are public and every other request needs a session.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-lg border border-line bg-bg p-3 font-mono text-xs">{snippet}</pre>
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-3 rounded-md border border-line px-2 py-1 font-mono text-xs text-emerald-600 hover:border-emerald-500 dark:text-emerald-400">
            SecurityConfig.java:51-62
          </button>
          {open && (
            <p className="mt-2 text-xs text-muted">
              Sample citation. In the real chat, this opens lines 51 to 62 on GitHub.
            </p>
          )}
        </section>

        <section className="grid gap-4 py-16 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-line bg-surface p-5">
              <Icon className="size-5 text-indigo-500" />
              <h2 className="mt-3 text-sm font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
