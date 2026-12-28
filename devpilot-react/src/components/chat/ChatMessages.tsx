import { code } from "@streamdown/code";
import { useEffect, useRef } from "react";
import { Streamdown } from "streamdown";
import CitationChips from "@/components/chat/CitationChips";
import { useToast } from "@/context/toast-context";
import type { ChatMessage, Repository } from "@/lib/api";

type Props = {
  messages: ChatMessage[];
  streaming: string | null;
  question: string | null;
  repo: Repository;
};

function Markdown({ children }: { children: string }) {
  return (
    <div className="markdown min-w-0 text-sm">
      <Streamdown plugins={{ code }}>{children ?? ""}</Streamdown>
    </div>
  );
}

const bubble =
  "ml-auto w-fit max-w-[80%] rounded-lg bg-indigo-600 px-3 py-2 text-sm whitespace-pre-wrap text-white";

export default function ChatMessages({
  messages,
  streaming,
  question,
  repo,
}: Props) {
  const toast = useToast();
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, streaming, question]);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => toast("Answer copied"),
      () => toast("Could not copy", "error")
    );
  };

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
      {messages.map((m) =>
        m.role === "USER" ? (
          <p key={m.id} className={bubble}>
            {m.content}
          </p>
        ) : (
          <div key={m.id} className="space-y-2">
            <Markdown>{m.content}</Markdown>
            <CitationChips citations={m.citations ?? []} repo={repo} />
            <button
              onClick={() => copy(m.content)}
              className="text-xs text-muted underline"
            >
              Copy Answer
            </button>
          </div>
        )
      )}
      {question && <p className={bubble}>{question}</p>}
      {streaming !== null &&
        (streaming ? (
          <Markdown>{streaming}</Markdown>
        ) : (
          <p className="animate-pulse text-sm text-muted">Thinking...</p>
        ))}
      <div ref={end} />
    </div>
  );
}