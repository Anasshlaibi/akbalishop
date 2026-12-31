import React from 'react';

// One family of icons for the shop's categories: black line, one yellow part, 64px grid.
// The colours come from the tile (currentColor and --tone), so they can change on hover.
const tone = { fill: 'var(--tone, #FFCC33)' };

const ICONS: Record<string, React.ReactNode> = {
  // Cinema camera: two reels, body, lens hood
  cameras: <>
    <circle cx="19" cy="17" r="9" /><circle cx="39" cy="19" r="7" />
    <rect x="8" y="28" width="36" height="24" rx="4" style={tone} />
    <path d="M44 36l12-6v20l-12-6" /><path d="M15 36h8" />
    <circle cx="19" cy="17" r="1.6" fill="currentColor" stroke="none" /><circle cx="39" cy="19" r="1.6" fill="currentColor" stroke="none" />
  </>,
  // The blades of a lens
  objectifs: <>
    <circle cx="32" cy="32" r="24" style={tone} /><path d="M32.0 21.5L41.1 26.8L41.1 37.2L32.0 42.5L22.9 37.2L22.9 26.8z" fill="#fff" stroke="none" />
    <path d="M32.0 21.5L55.8 35.2M41.1 26.8L41.1 54.2M41.1 37.2L17.3 51.0M32.0 42.5L8.2 28.8M22.9 37.2L22.9 9.8M22.9 26.8L46.7 13.0" />
  </>,
  // Studio softbox on its stand
  eclairage: <>
    <path d="M14 8h36l-6 22H20z" style={tone} /><path d="M27 30h10v6H27z" />
    <path d="M32 36v20M32 44L20 56M32 44l12 12" /><path d="M25 15h14" />
  </>,
  // Studio microphone
  audio: <>
    <rect x="22" y="7" width="20" height="31" rx="10" style={tone} />
    <path d="M14 28v2a18 18 0 0 0 36 0v-2" /><path d="M32 48v9M22 57h20" /><path d="M22 20h7M22 27h7" />
  </>,
  // Camera on a three-axis gimbal
  stabilisateurs: <>
    <path d="M13 11.5a3 3 0 0 1 3-3h5l2-3h8l2 3h5a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z" style={tone} /><circle cx="27" cy="16.5" r="4.5" />
    <path d="M13 31h33" /><circle cx="50" cy="31" r="4" />
    <path d="M50 35v3a5 5 0 0 1-5 5h-9" /><circle cx="32" cy="43" r="4" />
    <path d="M28.5 47v9a3.5 3.5 0 0 0 7 0v-9" /><path d="M27 57l-6 4M37 57l6 4" />
  </>,
  // Memory card and battery
  accessoires: <>
    <path d="M10 14a4 4 0 0 1 4-4h12l8 8v26a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" style={tone} />
    <path d="M17 17v6M23 17v6" />
    <path d="M40 24h12a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H33a3 3 0 0 1-3-3v-5" /><path d="M43 24v-4h6v4" /><path d="M46 33l-5 8h7l-5 8" />
  </>,
  // A camera inside two turning arrows: second hand
  occasions: <>
    <path d="M20 26h5l2.5-4h9l2.5 4h5a2.5 2.5 0 0 1 2.5 2.500v12A2.5 2.5 0 0 1 44 43H20a2.5 2.5 0 0 1-2.5-2.500v-12A2.5 2.5 0 0 1 20 26z" style={tone} />
    <circle cx="32" cy="34" r="4.5" />
    <path d="M8 29A24 24 0 0 1 52 18.7" /><path d="M53 9v10H43" /><path d="M56 35a24 24 0 0 1-44 10.3" /><path d="M11 55V45h10" />
  </>,
  // Calendar with the days of a rental
  location: <>
    <rect x="9" y="13" width="46" height="43" rx="5" /><path d="M9 18a5 5 0 0 1 5-5h36a5 5 0 0 1 5 5v8H9z" style={tone} />
    <path d="M21 8v9M43 8v9" /><path d="M22 41l7 7 13-14" />
  </>
};

const OTHER = <><path d="M9 12a3 3 0 0 1 3-3h20l23 23-23 23L9 32z" style={tone} /><circle cx="22" cy="22" r="4" /></>;

export const CategoryIcon: React.FC<{ slug: string; className?: string }> = ({ slug, className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    {ICONS[slug] || OTHER}
  </svg>
);
