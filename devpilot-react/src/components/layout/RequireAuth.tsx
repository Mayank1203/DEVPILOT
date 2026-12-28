import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useMe } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api";

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { data: user, error, isPending, refetch } = useMe();

  if (isPending) {
    return (
      <div className="grid min-h-screen place-items-center">
        <LoaderCircle aria-label="Loading" className="size-6 animate-spin text-muted" />
      </div>
    );
  }

  if (error instanceof ApiError && error.status === 401) return <Navigate to="/login" replace />;

  if (!user) {
    return (
      <div className="grid min-h-screen place-content-center gap-3 text-center">
        <p className="text-sm text-muted">Could not reach the server. Is the backend running?</p>
        <button onClick={() => refetch()} className="mx-auto rounded-lg border border-line px-4 py-2 text-sm">
          Retry
        </button>
      </div>
    );
  }

  return children;
}
