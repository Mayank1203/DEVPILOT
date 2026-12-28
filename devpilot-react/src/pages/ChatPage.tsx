import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import ChatComposer from "@/components/chat/ChatComposer";
import ChatMessages from "@/components/chat/ChatMessages";
import ChatSidebar from "@/components/chat/ChatSidebar";
import IndexingState from "@/components/chat/IndexingState";
import { useToast } from "@/context/toast-context";
import { useChatMessages, useChatSessions, useCreateSession } from "@/hooks/use-chat";
import { useRepo } from "@/hooks/use-repos";
import type { ChatMessage } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { streamChatMessage } from "@/lib/stream-chat";
import ChatErrorBoundary from "@/components/chat/ChatErrorBoundary";

const starters = [
  ["Architecture Overview", "Give me an overview of this project's architecture."],
  ["Auth & Security Flow", "How do authentication and security work here?"],
  ["API Endpoints Map", "List the API endpoints and what each one does."],
  ["Key Entry Points", "What are the key entry points of this codebase?"],
];

function Chat({ repoId }: { repoId: string }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: repo, error } = useRepo(repoId);
  const { data: sessions = [] } = useChatSessions(repoId);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { data: messages = [] } = useChatMessages(sessionId);
  const create = useCreateSession(repoId);
  const [streaming, setStreaming] = useState<string | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abort.current?.abort();
    };
  }, []);

  const select = (id: string | null) => {
    abort.current?.abort();
    abort.current = null;
    setStreaming(null);
    setQuestion(null);
    setSessionId(id);
  };

  const send = async (content: string) => {
    if (abort.current) return;
    const controller = new AbortController();
    abort.current = controller;
    setQuestion(content);
    setStreaming("");
    let id = sessionId;
    let partial = "";
    let saved = false;
    const add = (key: string, message: ChatMessage) =>
      queryClient.setQueryData<ChatMessage[]>(queryKeys.messages(key), (list = []) => [...list, message]);

    try {
      if (!id) {
        id = (await create.mutateAsync(content.slice(0, 60))).id;
        if (controller.signal.aborted) return;
        setSessionId(id);
      }
      const key = id;
      await queryClient.cancelQueries({ queryKey: queryKeys.messages(key) });
      await streamChatMessage(key, content, {
        signal: controller.signal,
        onUserMessage: (m) => {
          setQuestion(null);
          add(key, m);
        },
        onToken: (token) => {
          partial += token;
          setStreaming(partial);
        },
        onAssistantMessage: (m) => {
          saved = true;
          setStreaming(null);
          add(key, m);
        },
        onDone: () => void queryClient.invalidateQueries({ queryKey: queryKeys.sessions(repoId) }),
      });
      if (!saved) void queryClient.invalidateQueries({ queryKey: queryKeys.messages(key) });
    } catch (e) {
      if (!controller.signal.aborted) toast(e instanceof Error ? e.message : "Chat failed", "error");
      else if (id && partial && !saved) {
        add(id, { id: crypto.randomUUID(), role: "ASSISTANT", content: partial, citations: [], createdAt: new Date().toISOString() });
      }
    } finally {
      if (abort.current === controller) {
        abort.current = null;
        setStreaming(null);
        setQuestion(null);
      }
    }
  };

  if (error) return <p className="text-red-500">{error.message}</p>;
  if (!repo) return <p className="text-muted">Loading…</p>;
  if (repo.indexStatus !== "READY") return <IndexingState repo={repo} />;

  const empty = !messages.length && streaming === null;

  return (
    <div className="flex h-full flex-col gap-4 md:flex-row">
      <ChatSidebar sessions={sessions} activeId={sessionId} onSelect={select} />
      <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
        <h1 className="font-mono text-sm font-semibold">{repo.fullName}</h1>
        {empty ? (
          <div className="grid min-h-0 flex-1 content-center gap-3 overflow-y-auto sm:grid-cols-2">
            {starters.map(([title, prompt]) => (
              <button key={title} onClick={() => send(prompt)} className="rounded-xl border border-line bg-surface p-4 text-left">
                <span className="block text-sm font-medium">{title}</span>
                <span className="text-xs text-muted">{prompt}</span>
              </button>
            ))}
          </div>
        ) : (
          <ChatErrorBoundary>
            <ChatMessages
              messages={messages}
              streaming={streaming}
              question={question}
              repo={repo}
            />
          </ChatErrorBoundary>
        )}
        <ChatComposer busy={streaming !== null || question !== null} onSend={send} onStop={() => abort.current?.abort()} />
      </section>
    </div>
  );
}

export default function ChatPage() {
  const { repoId = "" } = useParams();
  return <Chat key={repoId} repoId={repoId} />;
}
