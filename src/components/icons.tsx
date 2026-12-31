const paths = {
  dashboard: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
  order: "M8 4h8v3H8zM8 5H5v15h14V5h-3M8.5 13l2.5 2.5 4.5-5",
  asset: "M4 20V9l6 4V9l6 4V4h4v16zM4 20h16",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15h6",
  parts: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  users: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3 3 0 010 6M17 14c2.4.6 4 2.9 4 6",
  signout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  arrow: "M5 12h14M13 6l6 6-6 6",
  alert: "M12 4l9 16H3zM12 10v4M12 17v.5",
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="6" fill="var(--amber)" />
        <path d="M7 23V9l9 9 9-9v14" fill="none" stroke="var(--ink)" strokeWidth="3.4" strokeLinejoin="round" />
      </svg>
      Maintara
    </span>
  );
}
