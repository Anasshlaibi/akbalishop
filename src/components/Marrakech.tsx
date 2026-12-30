import React from 'react';

// Marrakech artwork of the shop, drawn in the brand's yellow, white and black.
// Decorative only: everything here is hidden from screen readers.

const STAR_INNER = 0.7654; // inner radius of the eight-pointed star (khatam)

const starPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 16 }, (_, i) => {
    const angle = (i * Math.PI) / 8;
    const radius = i % 2 ? r * STAR_INNER : r;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');

// The shop's emblem: a zellige star whose centre closes like the eight blades of a lens
export const ApertureStar: React.FC<{ cx: number; cy: number; r: number; fill: string; line: string }> = ({ cx, cy, r, fill, line }) => (
  <g>
    <polygon points={starPoints(cx, cy, r)} fill={fill} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      const b = a + (Math.PI * 3) / 8;
      return (
        <line
          key={i}
          x1={cx + r * 0.2 * Math.cos(a)} y1={cy + r * 0.2 * Math.sin(a)}
          x2={cx + r * STAR_INNER * Math.cos(b)} y2={cy + r * STAR_INNER * Math.sin(b)}
          stroke={line} strokeWidth={r * 0.022}
        />
      );
    })}
    <polygon
      points={Array.from({ length: 8 }, (_, i) => `${cx + r * 0.2 * Math.cos((i * Math.PI) / 4)},${cy + r * 0.2 * Math.sin((i * Math.PI) / 4)}`).join(' ')}
      fill={line}
    />
  </g>
);

const ARCH = 'M88 400V300H68A215 215 0 0 1 230 14A215 215 0 0 1 392 300H372V400Z';

// City gate: a pointed horseshoe arch with the nested outlines of Bab Agnaou
export const GateArch: React.FC<{ fill: string; className?: string }> = ({ fill, className }) => (
  <svg viewBox="0 0 460 400" aria-hidden="true" className={className} overflow="visible">
    {[1.36, 1.24, 1.12].map((scale, i) => (
      <path
        key={scale}
        d={ARCH}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        opacity={0.25 + i * 0.25}
        vectorEffect="non-scaling-stroke"
        transform={`translate(230 236) scale(${scale}) translate(-230 -236)`}
      />
    ))}
    <path d={ARCH} fill={fill} />
  </svg>
);

const Palm: React.FC<{ x: number; y: number; s: number; flip?: boolean }> = ({ x, y, s, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-3 0C-1-30 0-58 5-88L9-87C6-58 5-30 5 0Z" />
    {[-172, -146, -118, -88, -60, -32, -6, 18].map(angle => (
      <path key={angle} transform={`translate(7 -88) rotate(${angle})`} d="M0 0C12-9 30-9 44 6C30 1 14 2 0 3Z" />
    ))}
  </g>
);

const merlons = (from: number, to: number, y: number) => {
  let d = '';
  for (let x = from; x < to; x += 14) d += `M${x} ${y}v-6h2.5v-4h4v4h2.5v6z`;
  return d;
};

// The Koutoubia, the ramparts and the palm grove in front of the Atlas
export const MarrakechSkyline: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
    <ApertureStar cx={768} cy={100} r={58} fill="#fff" line="#000" />
    {/* Atlas */}
    <path d="M0 196L70 160L122 176L214 118L262 146L330 100L392 142L470 116L548 160L640 126L716 158L806 128L884 162L960 112L1034 150L1104 122L1200 170V240H0Z" fill="#fff" />
    <path d="M0 214L92 180L170 200L268 158L372 196L486 164L600 198L742 170L868 200L990 164L1096 192L1200 176V240H0Z" fill="#FFCC33" />
    <path d="M0 214L92 180L170 200L268 158L372 196L486 164L600 198L742 170L868 200L990 164L1096 192L1200 176V240H0Z" fill="#000" opacity=".16" />
    <g fill="#000">
      {/* Ramparts */}
      <path d="M0 208H1200V240H0Z" />
      <path d={merlons(2, 1198, 209)} />
      <path d="M150 194H182V240H150ZM420 190H456V240H420ZM1010 192H1044V240H1010Z" />
      <path d={merlons(152, 180, 195) + merlons(423, 452, 191) + merlons(1012, 1042, 193)} />
      {/* Medina roofs */}
      <path d="M470 196H520V186H556V196H596V240H470ZM706 192H752V200H800V240H706Z" />
      {/* Koutoubia */}
      <path d="M626 74H680V240H626Z" />
      <path d="M626 75v-7h4v-5h5v5h5v-5h5v5h5v-5h6v5h5v-5h5v5h5v-5h5v5h4v7z" />
      <path d="M641 40H665V66H641Z" />
      <path d="M641 41v-5h3v-3h4v3h3v-3h4v3h3v-3h4v3h3v5z" />
      <path d="M645 34C644 24 648 18 653 14C658 18 662 24 661 34Z" />
      <path d="M652 0h2v16h-2z" />
      <circle cx="653" cy="12" r="3.4" /><circle cx="653" cy="6.4" r="2.5" /><circle cx="653" cy="2" r="1.7" />
      <Palm x={92} y={212} s={0.8} />
      <Palm x={118} y={214} s={0.6} flip />
      <Palm x={330} y={212} s={0.72} flip />
      <Palm x={560} y={214} s={0.78} />
      <Palm x={586} y={214} s={0.56} flip />
      <Palm x={936} y={214} s={0.95} />
      <Palm x={968} y={214} s={0.7} flip />
      <Palm x={1130} y={214} s={0.82} flip />
    </g>
    {/* Windows, tile band and the city gate */}
    <g fill="#FFCC33">
      <path d="M632 80H674V86H632Z" />
      <path d="M640 118V106C640 100 646 98 646 96C646 98 652 100 652 106V118ZM654 118V106C654 100 660 98 660 96C660 98 666 100 666 106V118Z" />
      <path d="M646 152V138C646 131 653 129 653 126C653 129 660 131 660 138V152Z" />
      <path d="M646 188V174C646 167 653 165 653 162C653 165 660 167 660 174V188Z" />
      <path d="M649 60V52C649 48 653 47 653 45C653 47 657 48 657 52V60Z" />
      <path d="M431 240V222H429C428 211 434 206 438 203C442 206 448 211 447 222H445V240Z" />
    </g>
  </svg>
);
