import { useEffect, useRef, useState } from "react";
import { useT } from "../hooks/useT";
import { HumanityConnectionMap } from "./HumanityConnectionMap";
import { HumanityLegacy } from "./HumanityLegacy";
import { LanguageToggle } from "./ConnectionPill";
import { Icon } from "./Icon";
import "./museum.css";

export function HumanityMuseum({ onClose }) {
  const t = useT();
  const [section, setSection] = useState("connections");
  const closeButton = useRef();
  const dialog = useRef();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previousFocus = document.activeElement;
    closeButton.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog.current) return;
      const focusable = dialog.current.querySelectorAll("button:not(:disabled), summary");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, []);

  return (
    <div className="modal-backdrop humanity-museum__backdrop">
      <section
        ref={dialog}
        className="humanity-museum sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="humanity-museum-title"
      >
        <header className="humanity-museum__header">
          <div>
            <p className="kicker">{t("museum.kicker")}</p>
            <h2 id="humanity-museum-title">{t("museum.title")}</h2>
          </div>
          <div className="humanity-museum__tools">
            <LanguageToggle />
            <button ref={closeButton} type="button" className="icon-button" onClick={onClose} aria-label={t("museum.close")}>
              <Icon name="close" size={18} />
            </button>
          </div>
        </header>

        <p className="humanity-museum__thesis">{t("museum.thesis")}</p>

        <nav className="humanity-museum__nav" aria-label={t("museum.nav")}>
          <button
            type="button"
            className="button button--ghost"
            aria-pressed={section === "connections"}
            onClick={() => setSection("connections")}
          >
            {t("museum.tab.connections")}
          </button>
          <button
            type="button"
            className="button button--ghost"
            aria-pressed={section === "legacy"}
            onClick={() => setSection("legacy")}
          >
            {t("museum.tab.legacy")}
          </button>
        </nav>

        <div className="humanity-museum__content">
          {section === "connections" ? (
            <HumanityConnectionMap onReflect={() => setSection("legacy")} />
          ) : (
            <HumanityLegacy onBack={() => setSection("connections")} />
          )}
        </div>
      </section>
    </div>
  );
}
