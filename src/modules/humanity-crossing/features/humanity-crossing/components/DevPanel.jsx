import { useState } from "react";
import { JOURNEY_EVENTS } from "../data/events";
import { triggerNow } from "../state/journey";
import { useStore } from "../state/store";

/** Developer-only (?dev): fire any event instantly, without moving the shuttle. */
export function DevPanel() {
  const [open, setOpen] = useState(false);
  const net = useStore((s) => s.net);
  const screen = useStore((s) => s.journey.screen);
  return (
    <div className="dev-panel">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
        dev · {net}
      </button>
      {open && (
        <div className="dev-panel__body">
          {screen !== "journey" && <p>Start a journey to test events.</p>}
          {JOURNEY_EVENTS.map((event) => (
            <button key={event.id} type="button" disabled={screen !== "journey"} onClick={() => triggerNow(event.id)}>
              {event.id}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
