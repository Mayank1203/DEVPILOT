import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useToast } from "@/context/toast-context";
import { api, type Repository } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useRepos(refresh = false) {
  return useQuery({
    queryKey: queryKeys.repos,
    queryFn: () => api.listRepos(refresh),
    refetchInterval: (q) => (q.state.data?.some((r) => r.indexStatus === "INDEXING") ? 2500 : false),
  });
}

export function useRepo(id: string) {
  return useQuery({ queryKey: [...queryKeys.repos, id], queryFn: () => api.getRepo(id) });
}

export function useRepoStatus(id: string, enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.repoStatus(id),
    queryFn: () => api.indexStatus(id),
    enabled,
    staleTime: 0,
    gcTime: 0,
    refetchInterval: (q) => (!q.state.data || q.state.data.indexStatus === "INDEXING" ? 2500 : false),
  });
  const status = query.data?.indexStatus;

  useEffect(() => {
    if (status && status !== "INDEXING") void queryClient.invalidateQueries({ queryKey: queryKeys.repos });
  }, [status, queryClient]);

  return query;
}

export function useStartIndex() {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: api.startIndex,
    onSuccess: (repo) => {
      queryClient.setQueryData<Repository[]>(queryKeys.repos, (list) => list?.map((r) => (r.id === repo.id ? repo : r)));
      void queryClient.invalidateQueries({ queryKey: queryKeys.repos });
      toast(`Indexing started for ${repo.name}`);
    },
    onError: (error) => toast(error.message, "error"),
  });
}

export function useSyncRepos() {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: () => api.listRepos(true),
    onSuccess: (repos) => {
      queryClient.setQueryData(queryKeys.repos, repos);
      toast("Repositories synced");
    },
    onError: (error) => toast(error.message, "error"),
  });
}
