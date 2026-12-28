import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

export default class ChatErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-400">
          <p className="font-semibold">Chat render error:</p>
          <pre className="mt-2 whitespace-pre-wrap text-xs">
            {this.state.error.message}
          </pre>
          <button
            onClick={() => this.setState({ error: null })}
            className="mt-3 rounded-lg border border-line px-3 py-1 text-xs text-fg"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}