import { useStore } from "../state/store";
import { useT } from "../hooks/useT";

/** HUMANITY 2046 mark: a tunnel section (circle on a datum line) in a square plate. */
export function Brand({ subtitle, small }) {
  return (
    <div className={`brand${small ? " brand--small" : ""}`}>
      <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" />
        <circle cx="16" cy="17" r="9" />
        <path d="M4 22h24M16 8v18" />
      </svg>
      <span>
        <strong>HUMANITY 2046</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
    </div>
  );
}

/** Title block (cartouche) at the foot of a sheet, as on an engineering drawing. */
export function TitleBlock({ sheet }) {
  const t = useT();
  const net = useStore((s) => s.net);
  return (
    <footer className="title-block" aria-label="HUMANITY 2046 · The Humanity Crossing">
      <div>
        <span>{t("sheet.project")}</span>
        <strong>HUMANITY 2046</strong>
      </div>
      <div>
        <span>{t("sheet.challenge")}</span>
        <strong>Getlink – Eurotunnel · Nuit de l'Info 2026</strong>
      </div>
      <div>
        <span>{t("sheet.network")}</span>
        <strong>{t(`net.short.${net}`)}</strong>
      </div>
      <div>
        <span>{t("sheet.scale")}</span>
        <strong>{t("sheet.scale.value")}</strong>
      </div>
      <div>
        <span>{t("sheet.sheet")}</span>
        <strong>{sheet}/04</strong>
      </div>
    </footer>
  );
}
