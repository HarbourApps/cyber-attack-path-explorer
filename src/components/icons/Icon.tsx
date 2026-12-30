/**
 * Inline SVG icon set.
 *
 * These are deliberately plain, professional line icons — no hacker clichés.
 * To swap in a custom icon library later, replace the paths in `PATHS` (or the
 * whole component); every caller uses `<Icon name="…" />` and nothing else.
 * Bitmap assets, if ever needed, belong in `public/assets/`.
 */

import type { CSSProperties, ReactNode } from 'react';

import type { IconName } from '../../engine/types';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Provide a label to expose the icon to screen readers; omit to hide it. */
  title?: string;
}

const PATHS: Record<IconName, ReactNode> = {
  employee: (
    <>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  email: (
    <>
      <rect x="2.8" y="5" width="18.4" height="14" rx="2.4" />
      <path d="m3.6 7 7.2 5.4a2 2 0 0 0 2.4 0L20.4 7" />
    </>
  ),
  laptop: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="2" />
      <path d="M2 19h20" />
    </>
  ),
  cloud: (
    <>
      <path d="M7 18a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.4 9.6 3.7 3.7 0 0 1 17 18Z" />
    </>
  ),
  files: (
    <>
      <path d="M3.5 7.5a2 2 0 0 1 2-2h3.2l2 2.4h7.8a2 2 0 0 1 2 2v8.6a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" />
      <path d="M9.6 15.5v-2a2.4 2.4 0 0 1 4.8 0v2" />
    </>
  ),
  shield: <path d="M12 3.2 5 6v5.4c0 4.4 2.9 7.9 7 9.4 4.1-1.5 7-5 7-9.4V6Z" />,
  'shield-check': (
    <>
      <path d="M12 3.2 5 6v5.4c0 4.4 2.9 7.9 7 9.4 4.1-1.5 7-5 7-9.4V6Z" />
      <path d="m8.8 12 2.2 2.2 4.2-4.4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  filter: <path d="M3.5 5.5h17l-6.6 7.6v5.6l-3.8 2v-7.6Z" />,
  training: (
    <>
      <path d="m12 4 9 4.4-9 4.4-9-4.4Z" />
      <path d="M6.6 10.6v4.6c0 1.5 2.4 2.8 5.4 2.8s5.4-1.3 5.4-2.8v-4.6" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="12" r="3.6" />
      <path d="M11.6 12H21m-3 0v3.2m-3.2-3.2v2.4" />
    </>
  ),
  lock: (
    <>
      <rect x="4.8" y="10.4" width="14.4" height="9.4" rx="2.2" />
      <path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6" />
    </>
  ),
  location: (
    <>
      <path d="M12 21s6.4-5.6 6.4-10.2A6.4 6.4 0 0 0 5.6 10.8C5.6 15.4 12 21 12 21Z" />
      <circle cx="12" cy="10.6" r="2.4" />
    </>
  ),
  check: <path d="m4.8 12.4 4.6 4.6L19.2 7" />,
  cross: <path d="M6 6 18 18M18 6 6 18" />,
  alert: (
    <>
      <path d="M12 4.6 2.9 20h18.2Z" />
      <path d="M12 10.4v4.2m0 2.6v.2" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M12 11v5.4M12 7.9v.2" />
    </>
  ),
  /* A picture frame, used where artwork is expected but not yet supplied. */
  image: (
    <>
      <rect x="3.2" y="4.6" width="17.6" height="14.8" rx="2.2" />
      <circle cx="8.6" cy="9.8" r="1.5" />
      <path d="m4.4 17.2 4.9-4.6 3.4 3.1 2.9-2.4 4.2 3.9" />
    </>
  ),
  play: <path d="M8 5.4 18.6 12 8 18.6Z" />,
  pause: <path d="M9 5.5v13M15 5.5v13" />,
  volume: (
    <>
      <path d="M5 10h3l4-3.5v11L8 14H5Z" />
      <path d="M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.2 7.2 0 0 1 0 10.4" />
    </>
  ),
  'volume-off': (
    <>
      <path d="M5 10h3l4-3.5v11L8 14H5Z" />
      <path d="m16 10 4 4m0-4-4 4" />
    </>
  ),
  'step-back': (
    <>
      <path d="M18.4 5.8v12.4L9.4 12Z" />
      <path d="M6.2 5.6v12.8" />
    </>
  ),
  'step-forward': (
    <>
      <path d="M5.6 5.8v12.4L14.6 12Z" />
      <path d="M17.8 5.6v12.8" />
    </>
  ),
  restart: (
    <>
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20.4 4.4v4.4H16" />
    </>
  ),
  'arrow-right': <path d="M4.5 12h14m-5.4-5.6L18.7 12l-5.6 5.6" />,
  trophy: (
    <>
      <path d="M7.6 4.6h8.8v4.6a4.4 4.4 0 0 1-8.8 0Z" />
      <path d="M7.6 6H5.2a2.6 2.6 0 0 0 2.6 3.6M16.4 6h2.4a2.6 2.6 0 0 1-2.6 3.6M10 13.6v2.6h4v-2.6M8 19.4h8" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.2V12l3.2 2" />
    </>
  ),
  sliders: (
    <>
      <path d="M5 6h14M5 12h14M5 18h14" />
      <circle cx="9" cy="6" r="2" />
      <circle cx="15" cy="12" r="2" />
      <circle cx="8" cy="18" r="2" />
    </>
  ),
  server: (
    <>
      <rect x="3.4" y="4.4" width="17.2" height="6" rx="2" />
      <rect x="3.4" y="13.6" width="17.2" height="6" rx="2" />
      <path d="M7 7.4v.2M7 16.6v.2" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6.4" rx="7.2" ry="2.8" />
      <path d="M4.8 6.4v11.2c0 1.5 3.2 2.8 7.2 2.8s7.2-1.3 7.2-2.8V6.4" />
      <path d="M4.8 12c0 1.5 3.2 2.8 7.2 2.8s7.2-1.3 7.2-2.8" />
    </>
  ),
  users: (
    <>
      <circle cx="9.4" cy="8.4" r="3" />
      <path d="M3.6 19.4a5.8 5.8 0 0 1 11.6 0" />
      <path d="M16.4 6.2a3 3 0 0 1 0 5.8M17.4 14.2a5 5 0 0 1 3 5.2" />
    </>
  ),
  message: <path d="M20.4 15.2a2 2 0 0 1-2 2H8.2L4 20.4V6.4a2 2 0 0 1 2-2h12.4a2 2 0 0 1 2 2Z" />,
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.2" />
      <path d="m15.4 15.4 4.4 4.4" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16.2V4.6" />
      <path d="m7.6 9 4.4-4.4L16.4 9" />
      <path d="M4.4 15.6v2.4a2 2 0 0 0 2 2h11.2a2 2 0 0 0 2-2v-2.4" />
    </>
  ),
  archive: (
    <>
      <rect x="3.4" y="4.6" width="17.2" height="4.4" rx="1.6" />
      <path d="M5 9v8.4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9" />
      <path d="M10 13.2h4" />
    </>
  ),
  network: (
    <>
      <rect x="9.4" y="3.4" width="5.2" height="5.2" rx="1.6" />
      <rect x="2.6" y="15.4" width="5.2" height="5.2" rx="1.6" />
      <rect x="16.2" y="15.4" width="5.2" height="5.2" rx="1.6" />
      <path d="M12 8.6v3.6M5.2 15.4v-1.6a1.6 1.6 0 0 1 1.6-1.6h10.4a1.6 1.6 0 0 1 1.6 1.6v1.6" />
    </>
  ),
};

export function Icon({ name, size = 20, className, style, title }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {PATHS[name]}
    </svg>
  );
}
