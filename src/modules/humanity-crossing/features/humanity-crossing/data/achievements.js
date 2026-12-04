import { DISCOVERIES } from "./discoveries";
import { OFFICIAL_EVENTS } from "./events";
import { BUILD_LEVELS } from "./build";

export const STAMPS = [
  {
    id: "events",
    icon: "loop",
    check: (s) => OFFICIAL_EVENTS.every((e) => s.journey.fired.includes(e.id)),
  },
  {
    id: "explorer",
    icon: "treasure",
    check: (s) => s.games.found.length >= DISCOVERIES.length,
  },
  {
    id: "engineer",
    icon: "build",
    check: (s) => s.games.build.completed.length >= BUILD_LEVELS.length,
  },
  {
    id: "scholar",
    icon: "quiz",
    check: (s) => Object.values(s.games.quiz.best).some((score) => score >= 60),
  },
  {
    id: "memory",
    icon: "memory",
    check: (s) => Object.keys(s.games.memory.best).length > 0,
  },
  {
    id: "arrived",
    icon: "star",
    check: (s) => s.journey.status === "finished" || s.journey.progress >= 1,
  },
];

export function unlockedStamps(state) {
  return STAMPS.map((stamp) => ({ ...stamp, earned: stamp.check(state) }));
}
