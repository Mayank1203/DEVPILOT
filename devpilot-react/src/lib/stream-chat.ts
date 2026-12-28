import { ApiError, getApiBaseUrl, type ChatMessage } from "@/lib/api";

export type StreamHandlers = {
  signal: AbortSignal;
  onUserMessage: (message: ChatMessage) => void;
  onToken: (token: string) => void;
  onAssistantMessage: (message: ChatMessage) => void;
  onDone: () => void;
};

export async function streamChatMessage(
  sessionId: string,
  content: string,
  handlers: StreamHandlers
) {
  const res = await fetch(
    `${getApiBaseUrl()}/api/chat/sessions/${sessionId}/messages`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ content }),
      signal: handlers.signal,
    }
  );
  if (!res.ok || !res.body) {
    throw new ApiError(res.status, `Chat request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const handle = (frame: string) => {
    let event = "";
    const data: string[] = [];
    for (const line of frame.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
    if (event === "done") return handlers.onDone();
    const payload = data.join("\n").trim();
    if (!payload) return;

    if (event === "user_message") handlers.onUserMessage(JSON.parse(payload));
    else if (event === "token") handlers.onToken(JSON.parse(payload));
    else if (event === "assistant_message")
      handlers.onAssistantMessage(JSON.parse(payload));
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer = (buffer + decoder.decode(value, { stream: true })).replace(
      /\r\n/g,
      "\n"
    );
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";
    frames.forEach(handle);
  }
}