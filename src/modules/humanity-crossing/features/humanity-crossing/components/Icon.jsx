// Small inline icon set (no icon font or image requests).
const paths = {
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  wave: <path d="M2 9c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0 4.5-2.5 6 0M2 15c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0 4.5-2.5 6 0" />,
  dice: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
      <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </>
  ),
  loop: <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  sound: <path d="M4 9v6h4l5 4V5L8 9H4Zm12.5-1a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14" />,
  mute: <path d="M4 9v6h4l5 4V5L8 9H4Zm12 0 5 6m0-6-5 6" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </>
  ),
  pause: <path d="M8 5v14M16 5v14" />,
  play: <path d="m7 4 13 8-13 8V4Z" />,
  exit: <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l-5-5 5-5M5 12h11" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12 5 5 9-10" />,
  wifi: <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01" />,
  "wifi-off": <path d="M2 8.5a15 15 0 0 1 6-3.2M22 8.5a15 15 0 0 0-9.2-4M5 12a10 10 0 0 1 3.6-2.3M19 12a10 10 0 0 0-3-2M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18" />,
  "wifi-low": <path d="M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M5 12a10 10 0 0 1 14 0" opacity="1" />,
  map: <path d="m9 4-6 2.5v13L9 17l6 3 6-2.5v-13L15 7 9 4Zm0 0v13m6-10v13" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  back: <path d="M19 12H5m6 6-6-6 6-6" />,
  trophy: <path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4Zm10 2h3a3 3 0 0 1-3 3M7 6H4a3 3 0 0 0 3 3" />,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 19h16" />,
  camera: (
    <>
      <path d="M3 8h4l2-3h6l2 3h4v11H3Z" />
      <circle cx="12" cy="13.5" r="3.2" />
    </>
  ),
  layers: <path d="m12 3 9 4.5-9 4.5-9-4.5Zm-9 9 9 4.5 9-4.5m-18 4.5 9 4.5 9-4.5" />,
  cube: (
    <>
      <path d="m12 2.5 8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3Z" />
      <path d="M12 12v9.5M12 12l8.5-4.7M12 12 3.5 7.3" />
    </>
  ),
  "flag-fr": (
    <g stroke="none">
      <rect x="2" y="5" width="6.67" height="14" fill="#1f4aa8" />
      <rect x="8.67" y="5" width="6.67" height="14" fill="#f4f1ea" />
      <rect x="15.33" y="5" width="6.67" height="14" fill="#d1343f" />
    </g>
  ),
  "flag-uk": (
    <g stroke="none">
      <clipPath id="uk-clip">
        <rect x="2" y="5" width="20" height="14" />
      </clipPath>
      <g clipPath="url(#uk-clip)">
        <rect x="2" y="5" width="20" height="14" fill="#203a7c" />
        <path d="M2 5l20 14M22 5 2 19" stroke="#f4f1ea" strokeWidth="3.2" />
        <path d="M2 5l20 14M22 5 2 19" stroke="#c8303c" strokeWidth="1.2" />
        <path d="M12 5v14M2 12h20" stroke="#f4f1ea" strokeWidth="4.4" />
        <path d="M12 5v14M2 12h20" stroke="#c8303c" strokeWidth="2.4" />
      </g>
    </g>
  ),
};

export function Icon({ name, size = 20, className, title }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : "true"}
      role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      {paths[name]}
    </svg>
  );
}
