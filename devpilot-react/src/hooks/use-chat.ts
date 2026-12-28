import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ChatMessage } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useChatSessions(repositoryId: string) {
  return useQuery({ queryKey: queryKeys.sessions(repositoryId), queryFn: () => api.listSessions(repositoryId) });
}

export function useChatMessages(sessionId: string | null) {
  return useQuery({
    queryKey: queryKeys.messages(sessionId ?? ""),
    queryFn: () => api.getMessages(sessionId!),
    enabled: !!sessionId,
    staleTime: 30_000,
  });
}

export function useCreateSession(repositoryId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title?: string) => api.createSession(repositoryId, title),
    onSuccess: (session) => {
      queryClient.setQueryData<ChatMessage[]>(queryKeys.messages(session.id), []);
      void queryClient.invalidateQueries({ queryKey: queryKeys.sessions(repositoryId) });
    },
  });
}
