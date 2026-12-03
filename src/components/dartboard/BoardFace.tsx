import React, { useId, useState } from 'react';
import { BOARD_ORDER } from '../../utils/heatmap';
import { RINGS, NUMBER_RADIUS, bedAngles, wedgePath, discPath } from '../../utils/boardGeometry';

/**
 * The regulation board as the landing page draws it (WDF geometry from
 * boardGeometry, board colours, spider wire, numbers, soft light). Shared by
 * the landing demo and the in-game input board, so both look the same.
 * Coordinates: centre at (0,0), outer double wire at 100, surround to 124.
 */

// Regulation board colours — the board is the subject, not a theme surface.
export const BOARD_COLORS = {
  black: '#1b1a1c', cream: '#efe6cf', red: '#d7263d', green: '#1f8a4c',
  wire: '#9a9aa0', surround: '#121113', number: '#f4f1ea',
} as const;

export const SURROUND_RADIUS = 124;

export type BedZone = 'inner-single' | 'triple' | 'outer-single' | 'double' | 'outer-bull' | 'bull';

export interface BedProps {
  fill?: string;
  className?: string;
  onClick?: () => void;
}

interface BoardFaceProps {
  /** Override fill / add handlers per bed; return nothing for the plain board. */
  bed?: (segment: number, multiplier: 1 | 2 | 3, zone: BedZone) => BedProps | undefined;
  /** Input board: the bed under a mouse/pen gets a white hairline whose halo pulses, its number lights up (motion.css `.sotd-bed-glow`). */
  hoverGlow?: boolean;
}

const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
};

const BoardFace: React.FC<BoardFaceProps> = ({ bed, hoverGlow = false }) => {
  const uid = useId().replace(/:/g, '');
  const lightId = `board-light-${uid}`;
  const surroundId = `board-surround-${uid}`;
  const haloId = `board-halo-${uid}`;
  // The bed under a hovering pointer (mouse/pen — a touch would leave it stuck).
  const [hot, setHot] = useState<string | null>(null);
  const glows: { key: string; segment: number; d: string; evenodd: boolean }[] = [];
  const props = (segment: number, multiplier: 1 | 2 | 3, zone: BedZone, base: string) => {
    const p = bed?.(segment, multiplier, zone);
    const className = [hoverGlow ? 'sotd-bed' : '', p?.className ?? ''].filter(Boolean).join(' ') || undefined;
    return { fill: p?.fill ?? base, className, onClick: p?.onClick };
  };
  const bedPath = (d: string, segment: number, multiplier: 1 | 2 | 3, zone: BedZone, base: string, evenodd = false) => {
    const key = `${segment}-${zone}`;
    if (hoverGlow) glows.push({ key, segment, d, evenodd });
    const hover = hoverGlow ? {
      'data-bed': key,
      onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType !== 'touch') setHot(key); },
      onPointerLeave: () => setHot(h => (h === key ? null : h)),
    } : {};
    return <path key={zone} d={d} fillRule={evenodd ? 'evenodd' : undefined} {...props(segment, multiplier, zone, base)} {...hover} />;
  };
  const hotSegment = hot ? Number(hot.split('-')[0]) : null;

  return (
    <g>
      <defs>
        <radialGradient id={surroundId} cx="38%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#262326" />
          <stop offset="68%" stopColor={BOARD_COLORS.surround} />
          <stop offset="100%" stopColor="#09080a" />
        </radialGradient>
        <radialGradient id={lightId} cx="30%" cy="22%" r="80%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.18} />
          <stop offset="48%" stopColor="#ffffff" stopOpacity={0.02} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.38} />
        </radialGradient>
        {hoverGlow && (
          <filter id={haloId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.8" />
          </filter>
        )}
      </defs>
      {/* Tournament surround with outer metallic bevel + inner recessed rim */}
      <circle r={SURROUND_RADIUS} fill={`url(#${surroundId})`} />
      <circle r={SURROUND_RADIUS - 0.6} fill="none" stroke="#ffffff" strokeOpacity={0.1} strokeWidth={0.8} pointerEvents="none" />
      <circle r={RINGS.doubleOuter + 2.2} fill="none" stroke="#000000" strokeOpacity={0.55} strokeWidth={2.4} pointerEvents="none" />
      <circle r={RINGS.doubleOuter + 1.1} fill="none" stroke={BOARD_COLORS.wire} strokeOpacity={0.32} strokeWidth={0.55} pointerEvents="none" />
      {BOARD_ORDER.map((seg, i) => {
        const { start, end } = bedAngles(seg);
        const dark = i % 2 === 0;
        const single = dark ? BOARD_COLORS.black : BOARD_COLORS.cream;
        const ring = dark ? BOARD_COLORS.red : BOARD_COLORS.green;
        return (
          <g key={seg}>
            {bedPath(wedgePath(start, end, RINGS.outerBull, RINGS.tripleInner), seg, 1, 'inner-single', single)}
            {bedPath(wedgePath(start, end, RINGS.tripleInner, RINGS.tripleOuter), seg, 3, 'triple', ring)}
            {bedPath(wedgePath(start, end, RINGS.tripleOuter, RINGS.doubleInner), seg, 1, 'outer-single', single)}
            {bedPath(wedgePath(start, end, RINGS.doubleInner, RINGS.doubleOuter), seg, 2, 'double', ring)}
          </g>
        );
      })}
      {bedPath(discPath(RINGS.bull, RINGS.outerBull), 25, 1, 'outer-bull', BOARD_COLORS.green, true)}
      {bedPath(discPath(0, RINGS.bull), 25, 2, 'bull', BOARD_COLORS.red)}
      {/* Spider wire — subtle dark bed-shadow + brushed metallic highlight */}
      <g stroke="#000000" strokeWidth={0.95} fill="none" opacity={0.35} pointerEvents="none">
        {[RINGS.outerBull, RINGS.tripleInner, RINGS.tripleOuter, RINGS.doubleInner, RINGS.doubleOuter].map(r => <circle key={`s-${r}`} r={r} />)}
        {BOARD_ORDER.map(seg => {
          const a = pt(RINGS.outerBull, bedAngles(seg).start);
          const b = pt(RINGS.doubleOuter, bedAngles(seg).start);
          return <line key={`s-${seg}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
      </g>
      <g stroke={BOARD_COLORS.wire} strokeWidth={0.48} fill="none" opacity={0.82} pointerEvents="none">
        {[RINGS.outerBull, RINGS.tripleInner, RINGS.tripleOuter, RINGS.doubleInner, RINGS.doubleOuter].map(r => <circle key={r} r={r} />)}
        {BOARD_ORDER.map(seg => {
          const a = pt(RINGS.outerBull, bedAngles(seg).start);
          const b = pt(RINGS.doubleOuter, bedAngles(seg).start);
          return <line key={seg} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
      </g>
      {/* Hover light: a white hairline on a dark keyline (reads on cream and black alike) with a
          white halo that breathes evenly while the pointer stays.
          One layer over all beds, so no neighbour paints over the outer half of the rim. */}
      {hoverGlow && (
        <g pointerEvents="none" aria-hidden="true">
          {glows.map(g => (
            <g key={g.key} data-glow={g.key} className={`sotd-bed-glow${hot === g.key ? ' is-on' : ''}`}>
              <path className="sotd-bed-wash" d={g.d} fillRule={g.evenodd ? 'evenodd' : undefined} fill="#ffffff" />
              <path className="sotd-bed-halo" d={g.d} fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinejoin="round" filter={`url(#${haloId})`} />
              <path className="sotd-bed-keyline" d={g.d} fill="none" stroke="#000000" strokeOpacity={0.55} strokeWidth={1.8} strokeLinejoin="round" />
              <path className="sotd-bed-rim" d={g.d} fill="none" stroke="#ffffff" strokeWidth={0.75} strokeLinejoin="round" />
            </g>
          ))}
        </g>
      )}
      {BOARD_ORDER.map(seg => {
        const { start, end } = bedAngles(seg);
        const p = pt(NUMBER_RADIUS, (start + end) / 2);
        return (
          <text key={seg} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fill={BOARD_COLORS.number}
            pointerEvents="none" className={hoverGlow ? `sotd-bed-number${hotSegment === seg ? ' is-on' : ''}` : 'sotd-bed-number'}
            style={{ fontFamily: 'var(--sotd-font-display)', fontSize: 12, letterSpacing: '0.02em' }}>
            {seg}
          </text>
        );
      })}
      {/* Soft light from above-left, so the board sits in the room. */}
      <circle r={SURROUND_RADIUS} fill={`url(#${lightId})`} pointerEvents="none" />
    </g>
  );
};

export default React.memo(BoardFace);
