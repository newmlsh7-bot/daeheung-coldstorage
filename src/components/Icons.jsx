const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true };

export const StorageIcon = () => (
  <svg {...base}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 10h16M9 6.5h2M9 14h2" /></svg>
);
export const SplitIcon = () => (
  <svg {...base}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M10 4v16M6 9l1.5 1.5M6 12h2" /></svg>
);
export const HouseIcon = () => (
  <svg {...base}><path d="M3 11l9-7 9 7M5 10v10h14V10M9 20v-6h6v6" /></svg>
);
export const PhoneIcon = () => (
  <svg {...base} width={20} height={20}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  </svg>
);
