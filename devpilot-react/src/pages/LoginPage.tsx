import { Link, useSearchParams } from "react-router-dom";
import { DevPilotIcon, GitHubIcon } from "@/components/icons/BrandIcons";
import { getGithubLoginUrl } from "@/lib/api";

export default function LoginPage() {
  const [params] = useSearchParams();
  const failed = params.get("error") === "oauth_failed";

  return (
    <div className="dot-grid grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-line bg-surface p-8 text-center shadow-xl">
        <DevPilotIcon className="mx-auto size-8 text-indigo-500" />
        <h1 className="mt-4 text-xl font-semibold">Sign in to DevPilot</h1>
        <p className="mt-1 text-sm text-muted">Connect GitHub to index your repositories.</p>
        {failed && (
          <p role="alert" className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
            GitHub sign-in failed. Please try again.
          </p>
        )}
        <button
          onClick={() => {
            window.location.href = getGithubLoginUrl();
          }}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-fg py-2.5 text-sm font-medium text-bg hover:opacity-90"
        >
          <GitHubIcon className="size-4" /> Continue with GitHub
        </button>
        <Link to="/" className="mt-4 inline-block text-xs text-muted hover:text-fg">
          Back to home
        </Link>
      </div>
    </div>
  );
}
