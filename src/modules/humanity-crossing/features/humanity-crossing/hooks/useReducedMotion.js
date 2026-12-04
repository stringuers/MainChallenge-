import { useEffect, useState } from "react";
import { useStore } from "../state/store";

/** Reduced motion = the visitor's setting if they chose one, otherwise the OS preference. */
export function useReducedMotion() {
  const choice = useStore((s) => s.prefs.motion);
  const [system, setSystem] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setSystem(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return choice === "reduce" || (choice === "system" && system);
}
