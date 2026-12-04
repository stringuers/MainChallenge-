import { Component } from "react";
import { DICTIONARY } from "../data/i18n";
import { getState } from "../state/store";

const text = (key) => DICTIONARY[getState().lang]?.[key] ?? DICTIONARY.fr[key];

/**
 * Catches render errors and failed lazy imports (a chunk missing from the cache, or
 * a new release replacing the files of the version still open). Shows a calm message
 * with a retry instead of a blank page. `inline` keeps the rest of the app running.
 */
export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error("[crossing] recovered from error:", error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const { inline, onClose } = this.props;
    const body = (
      <div className="card recovery" role="alert">
        <h2>{text("error.title")}</h2>
        <p className="muted">{text("error.text")}</p>
        <div className="intro__actions">
          <button
            type="button"
            className="button button--primary"
            onClick={() => {
              if (!inline) return window.location.reload();
              this.props.onRetry?.();
              this.setState({ error: null });
            }}
          >
            {text("error.retry")}
          </button>
          {onClose && (
            <button type="button" className="button button--ghost" onClick={onClose}>
              {text("error.close")}
            </button>
          )}
        </div>
      </div>
    );
    return inline ? <div className="modal-backdrop">{body}</div> : <main className="recovery-screen">{body}</main>;
  }
}
