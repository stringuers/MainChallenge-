import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { hydrate } from "./features/humanity-crossing/state/store";
import HumanityCrossing from "./features/humanity-crossing/HumanityCrossing";
import { ErrorBoundary } from "./features/humanity-crossing/components/ErrorBoundary";

/** Comme le main.jsx d'origine : la progression est restaurée depuis IndexedDB avant le premier rendu. */
export function mount(host) {
  return hydrate().finally(() => {
    createRoot(host).render(
      <StrictMode>
        <ErrorBoundary>
          <HumanityCrossing />
        </ErrorBoundary>
      </StrictMode>,
    );
  });
}
