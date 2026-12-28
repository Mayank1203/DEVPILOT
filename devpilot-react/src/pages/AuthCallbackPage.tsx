import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export default function AuthCallbackPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    queryClient
      .fetchQuery({ queryKey: queryKeys.auth, queryFn: api.me, staleTime: 0, retry: false })
      .then(() => {
        if (active) navigate("/dashboard/overview", { replace: true });
      })
      .catch(() => {
        if (active) navigate("/login?error=oauth_failed", { replace: true });
      });
    return () => {
      active = false;
    };
  }, [queryClient, navigate]);

  return (
    <div className="grid min-h-screen place-items-center">
      <p className="flex items-center gap-2 text-sm text-muted">
        <LoaderCircle className="size-4 animate-spin" /> Signing you in…
      </p>
    </div>
  );
}
