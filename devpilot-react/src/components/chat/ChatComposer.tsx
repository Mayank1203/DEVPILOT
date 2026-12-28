import { useState } from "react";

type Props = { busy: boolean; onSend: (text: string) => void; onStop: () => void };

export default function ChatComposer({ busy, onSend, onStop }: Props) {
  const [text, setText] = useState("");
  const send = () => {
    if (busy || !text.trim()) return;
    onSend(text.trim());
    setText("");
  };

  return (
    <div className="flex items-end gap-2 rounded-xl border border-line bg-surface p-2">
      <textarea
        value={text}
        rows={1}
        placeholder="Ask about this codebase…"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
        className="field-sizing-content max-h-40 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none"
      />
      <button onClick={busy ? onStop : send} className="rounded-lg bg-fg px-4 py-1.5 text-sm text-bg">
        {busy ? "Stop" : "Send"}
      </button>
    </div>
  );
}
