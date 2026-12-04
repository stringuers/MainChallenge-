import { useCallback, useEffect, useState } from "react";
import { offlineSupported, prepareOffline, verifyOffline } from "../../../lib/offline/readiness";
import { useStore } from "../state/store";
import { useT } from "../hooks/useT";
import { Icon } from "./Icon";

const ROWS = [
  { id: "app", key: "offline.row.app" },
  { id: "scene3d", key: "offline.row.scene3d" },
  { id: "models", key: "offline.row.models" },
  { id: "games", key: "offline.row.games" },
  { id: "icons", key: "offline.row.icons" },
];

const kb = (bytes) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} Mo` : `${Math.round(bytes / 1e3)} ko`);

/** "Prepare for offline use": an honest checklist read from Cache Storage. */
export function OfflinePrep() {
  const t = useT();
  const storage = useStore((s) => s.storage);
  const net = useStore((s) => s.net);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);

  const check = useCallback(async () => {
    try {
      const next = await verifyOffline();
      setResult(next);
      if (next.status === "ready") setError(null);
      return next;
    } catch {
      setResult(null);
      setError(t("offline.error"));
      return null;
    }
  }, [t]);

  useEffect(() => {
    check();
    // the worker takes control a moment after the first load
    navigator.serviceWorker?.addEventListener?.("controllerchange", check);
    return () => navigator.serviceWorker?.removeEventListener?.("controllerchange", check);
  }, [check]);

  const prepare = async () => {
    setError(null);
    setProgress(0);
    try {
      const { failed } = await prepareOffline(setProgress);
      if (failed.length) setError(t("offline.failed", { n: failed.length }));
    } catch {
      setError(t("offline.error"));
    }
    setProgress(null);
    await check();
  };

  if (!offlineSupported()) {
    return (
      <section className="sheet offline-card" aria-labelledby="offline-title">
        <h2 id="offline-title" className="sheet__title">
          <span className="sheet__no">B</span>
          {t("offline.title")}
        </h2>
        <p className="muted">{t("offline.devOnly")}</p>
      </section>
    );
  }

  const status = result?.status ?? "checking";
  return (
    <section className="sheet offline-card" aria-labelledby="offline-title">
      <div className="offline-card__head">
        <h2 id="offline-title" className="sheet__title">
          <span className="sheet__no">B</span>
          <span>{t("offline.title")}</span>
          <span className={`status-chip status-chip--${status}`}>
            <Icon name={status === "ready" ? "check" : "download"} size={13} />
            <span>{t(`offline.status.${status}`)}</span>
          </span>
        </h2>
      </div>
      <p className="muted">{t(`offline.explain.${status}`)}</p>

      <ul className="checklist">
        <li className={result?.serviceWorker ? "is-ok" : ""}>
          <Icon name={result?.serviceWorker ? "check" : "download"} size={16} />
          <span>{t("offline.row.sw")}</span>
          <span className="checklist__meta">{result?.serviceWorker ? t("offline.active") : t("offline.waiting")}</span>
        </li>
        {ROWS.map((row) => {
          const group = result?.groups[row.id];
          const ok = group && group.total > 0 && group.cached === group.total;
          return (
            <li key={row.id} className={ok ? "is-ok" : ""}>
              <Icon name={ok ? "check" : "download"} size={16} />
              <span>{t(row.key)}</span>
              <span className="checklist__meta">{group ? `${group.cached}/${group.total} · ${kb(group.bytes)}` : "…"}</span>
            </li>
          );
        })}
        <li className={storage === "indexeddb" ? "is-ok" : ""}>
          <Icon name={storage === "indexeddb" ? "check" : "close"} size={16} />
          <span>{t("offline.row.storage")}</span>
          <span className="checklist__meta">{t(`offline.storage.${storage}`)}</span>
        </li>
      </ul>

      {progress !== null ? (
        <div className="progress-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={t("offline.preparing")}>
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
      ) : (
        status !== "ready" && (
          <button type="button" className="button button--ghost" onClick={prepare} disabled={net !== "online"}>
            <Icon name="download" size={18} />
            {t("offline.prepare")}
          </button>
        )
      )}
      {error && <p className="error-text">{error}</p>}
    </section>
  );
}
