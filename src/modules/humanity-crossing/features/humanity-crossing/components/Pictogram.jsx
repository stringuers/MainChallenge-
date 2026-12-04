// Pictograms in the spirit of railway / ISO 7001 signage: one stroke weight, square
// geometry, no colour of their own (they take currentColor). They replace emoji, which
// render differently on every system and read as generic. Keys are the ids used in
// data/ (discoveries, memory cards, build components) plus the four games.
const P = {
  // ---- discoveries
  tbm: (
    <>
      <circle cx="9" cy="12" r="6.5" />
      <circle cx="9" cy="12" r="1.6" />
      <path d="M9 5.5v4.9M9 13.6v4.9M2.5 12h4.9M10.6 12h4.9M4.4 7.4l3.5 3.5M10.1 13.1l3.5 3.5M13.6 7.4l-3.5 3.5M7.9 13.1l-3.5 3.5" />
      <path d="M15.5 8h6v8h-6" />
    </>
  ),
  chalk: (
    <>
      <path d="M2 7h20M2 12h20M2 17h20" />
      <path d="M5 9.5h2M11 9.5h3M17 9.5h1M7 14.5h3M15 14.5h2M4 19.5h1M10 19.5h2M18 19.5h2" />
    </>
  ),
  catenary: (
    <>
      <path d="M2 5c5 3 15 3 20 0M2 9h20M6 6.3V9M12 6.8V9M18 6.3V9" />
      <path d="M13 11l-3 5h4l-3 5" />
    </>
  ),
  "cross-passage": (
    <>
      <rect x="4" y="3" width="11" height="18" />
      <path d="M12 12h.5" />
      <path d="M17 12h5m-2-2 2 2-2 2" />
    </>
  ),
  breakthrough: (
    <>
      <path d="M2 6h7v12H2M22 6h-7v12h7" />
      <path d="M9 12h6M12 9v6" />
    </>
  ),
  "piston-duct": (
    <>
      <circle cx="5.5" cy="15" r="3.5" />
      <circle cx="18.5" cy="15" r="3.5" />
      <path d="M5.5 11.5V7h13v4.5" />
      <path d="M9 4.5h6m-2-2 2 2-2 2" />
    </>
  ),
  cooling: (
    <>
      <path d="M12 3c3 4.5 5 7.2 5 10a5 5 0 0 1-10 0c0-2.8 2-5.5 5-10Z" />
      <path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5" />
    </>
  ),
  opening: (
    <>
      <path d="M3 21V10h18v11" />
      <path d="M2 10h20M12 4v6M12 4l5 2-5 2" />
      <path d="M8 21v-6h8v6" />
    </>
  ),
  // ---- memory
  eiffel: <path d="M12 2v3M10.5 5h3l1.2 6h-5.4ZM9.3 11h5.4M8.4 15h7.2M9.3 11 6 22M14.7 11 18 22M9.5 22a2.5 2.5 0 0 1 5 0" />,
  bigben: (
    <>
      <path d="M8 22V9h8v13M8 9l4-6 4 6M7 22h10" />
      <circle cx="12" cy="13" r="2.2" />
      <path d="M12 13v-1.2M10 18h4" />
    </>
  ),
  msm: <path d="M2 21h20M4 21l3-6h10l3 6M7 15l2-4h6l2 4M11 11V5l1-3 1 3v6" />,
  stonehenge: <path d="M2 20h20M4 20v-9M7 20v-9M3 10.5h5M10.5 20v-11M13.5 20v-11M9.5 8.5h5M17 20v-9M20 20v-9M16 10.5h5" />,
  croissant: <path d="M3 15c2-6 6-9 9-9s7 3 9 9l-3 1-2-5-4 6-4-6-2 5Z" />,
  tea: (
    <>
      <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" />
      <path d="M16 10.5h2a2.5 2.5 0 0 1 0 5h-2.3M3 21h14M8 3c-1 1.3 1 2 0 3.5M12 3c-1 1.3 1 2 0 3.5" />
    </>
  ),
  tgv: <path d="M2 17h17c2 0 3-1.2 3-2.5S19 9 11 9H2ZM2 13h13M6 9v4M10 9v4M2 20h20" />,
  tube: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M2 12h20" />
    </>
  ),
  curie: (
    <>
      <circle cx="12" cy="12" r="1.6" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" />
    </>
  ),
  newton: (
    <>
      <path d="M12 8c-2.5-1.5-7-1-7 4.5 0 4 3 8 5 8 1 0 1.3-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-5.5-4.5-6-7-4.5Z" />
      <path d="M12 8c0-2 1-3.5 3-4.5M12 3v2" />
    </>
  ),
  concorde: <path d="M1 13h15l7-1.5-7-1.5H9L5 4H3l2 6H1M9 13l-4 7h2l7-7" />,
  tunnel: (
    <>
      <path d="M3 21V12a9 9 0 0 1 18 0v9" />
      <path d="M7 21v-8a5 5 0 0 1 10 0v8M9 21l1-5h4l1 5M2 21h20" />
    </>
  ),
  // ---- build components
  rails: <path d="M7 2 5 22M17 2l2 20M5.5 6h13M5 11h14M4.5 16h15" />,
  lighting: (
    <>
      <path d="M3 5h18v4H3Z" />
      <path d="M6 12l-2 4M12 12v5M18 12l2 4" />
    </>
  ),
  walkway: (
    <>
      <circle cx="13" cy="4" r="2" />
      <path d="M9 10l3-2 3 2 2 3M12 8l-1 6 3 3v4M11 14l-3 3-3-1M2 22h20" />
    </>
  ),
  cables: <path d="M2 6c6 0 6 4 10 4s4-4 10-4M2 12c6 0 6 4 10 4s4-4 10-4M2 18h20" />,
  service: (
    <>
      <circle cx="12" cy="12" r="5" />
      <path d="M2 12h3M19 12h3M9 14.5h6" />
      <circle cx="4" cy="12" r="0.5" />
    </>
  ),
  ventilation: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 12c0-4 2-6 4-5s0 4-4 5ZM12 12c3.5 2 4.3 4.6 2.6 5.8S11 16 12 12ZM12 12c-3.5 2-6 1.4-6-.6S8.5 9 12 12Z" />
    </>
  ),
  // ---- games
  treasure: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="M14.5 14.5 21 21M10 7v6M7 10h6" />
    </>
  ),
  quiz: (
    <>
      <path d="M3 3h8v18H3ZM13 3h8v18h-8Z" />
      <path d="M5.5 9h3M15.5 9h3M5.5 13h3M15.5 13h3" />
    </>
  ),
  build: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4" />
      <circle cx="12" cy="12" r="2" />
    </>
  ),
  memory: (
    <>
      <path d="M3 5h8v14H3ZM13 5h8v14h-8Z" />
      <path d="M5 8l4 8M15 8l4 8M19 8l-4 8" />
    </>
  ),
  escape: (
    <>
      <path d="M4 21V10a8 8 0 0 1 16 0v11M8 21v-9a4 4 0 0 1 8 0v9" />
      <path d="M2 21h20M12 14v3" />
      <circle cx="12" cy="12" r=".7" />
    </>
  ),
  dispatch: (
    <>
      <path d="M3 21h18M5 21V8h14v13M8 8V4h8v4" />
      <circle cx="9" cy="12" r="1.5" />
      <circle cx="15" cy="12" r="1.5" />
      <path d="M9 15v3M15 15v3M12 4V2" />
    </>
  ),
  explore: (
    <>
      <path d="M4 4h16v16H4zM8 20v-6a4 4 0 0 1 8 0v6" />
      <path d="M7 8h.1M17 8h.1M10 17h4" />
    </>
  ),
  // ---- misc
  question: <path d="M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v.8M12 18.5v.5" />,
  star: <path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.3L12 17l-5.6 3.2 1.4-6.3L3 9.6 9.4 9Z" />,
  done: <path d="M4 12l5 5L20 6" />,
};

export function Pictogram({ name, size = 28, className, title }) {
  const shape = P[name] ?? P.question;
  return (
    <svg
      className={className ? `picto ${className}` : "picto"}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden={title ? undefined : "true"}
      role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      {shape}
    </svg>
  );
}
