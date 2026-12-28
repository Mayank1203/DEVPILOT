import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/context/toast-context";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useMe() {
  return useQuery({ queryKey: queryKeys.auth, queryFn: api.me, retry: false, staleTime: 5 * 60_000 });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();

  return useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      navigate("/", { replace: true });
      queryClient.removeQueries();
      toast("Signed out");
    },
    onError: (error) => toast(error.message, "error"),
  });
}
