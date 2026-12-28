export const queryKeys = {
  auth: ["auth", "me"] as const,
  repos: ["repos"] as const,
  repoStatus: (id: string) => ["repoStatus", id] as const,
  sessions: (repositoryId: string) => ["sessions", repositoryId] as const,
  messages: (sessionId: string) => ["messages", sessionId] as const,
};
