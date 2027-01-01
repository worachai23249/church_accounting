import { useId } from 'react';

// Imperial Baroque Cathedral SVG Ornaments: Carved Gold Filigree, Diamonds, Wings, Royal Crown & Crowned Glass-Tube Bars

export function FiligreeCorner({ className = '', flipX = false, flipY = false, size = 40 }) {
  const uid = useId();
  const goldId = `${uid}-bcGold`;
  const goldLightId = `${uid}-bcGoldLight`;
  const diamondId = `${uid}-bcDiamond`;
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: `scale(${sx}, ${sy})` }}
    >
      {/* Heavy dark bronze shadow behind carved gold */}
      <path
        d="M2.5 53V15C2.5 7.2 7.2 2.5 15 2.5H53"
        stroke="#4A300B"
        strokeWidth="5.4"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Main carved antique gold outer frame */}
      <path
        d="M2.5 53V15C2.5 7.2 7.2 2.5 15 2.5H53"
        stroke={`url(#${goldId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Inner double gold rim */}
      <path
        d="M8.5 46V18.5C8.5 12.2 12.2 8.5 18.5 8.5H46"
        stroke={`url(#${goldLightId})`}
        strokeWidth="1.25"
        strokeOpacity="0.88"
        strokeLinecap="round"
      />
      {/* Baroque acanthus leaf scrolls curving inward */}
      <path
        d="M22 3C16.5 9.5 13 13 11 19C13.8 14.2 17.5 11.2 24.5 9.8C19 13.5 15 17 12.2 22.8"
        stroke={`url(#${goldId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 22C9.5 16.5 13 13 19 11C14.2 13.8 11.2 17.5 9.8 24.5C13.5 19 17 15 22.8 12.2"
        stroke={`url(#${goldId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Curled corner rosette */}
      <path
        d="M15 15C18.5 15 21 17.5 21 21C17.5 21 15 18.5 15 15Z"
        fill={`url(#${goldId})`}
        stroke="#FFF4C8"
        strokeWidth="0.7"
      />
      <path
        d="M2 34C6 33 8.5 30 8.5 26C5 26 2.5 28.5 2 34Z"
        fill={`url(#${goldId})`}
        fillOpacity="0.92"
      />
      <path
        d="M34 2C33 6 30 8.5 26 8.5C26 5 28.5 2.5 34 2Z"
        fill={`url(#${goldId})`}
        fillOpacity="0.92"
      />
      {/* Secondary fine scroll dots */}
      <circle cx="2.8" cy="43" r="1.8" fill="#FFF0BA" />
      <circle cx="43" cy="2.8" r="1.8" fill="#FFF0BA" />
      <circle cx="28" cy="8.5" r="1.1" fill="#FFF5D4" />
      <circle cx="8.5" cy="28" r="1.1" fill="#FFF5D4" />
      {/* Faceted diamond jewel in corner socket */}
      <polygon points="8.5,3 14,8.5 8.5,14 3,8.5" fill={`url(#${goldId})`} stroke="#FFF6D6" strokeWidth="0.6" />
      <polygon points="8.5,4.8 12.2,8.5 8.5,12.2 4.8,8.5" fill={`url(#${diamondId})`} />
      <polygon points="8.5,5.8 10.6,8.5 8.5,9.5 6.4,8.5" fill="#FFFFFF" fillOpacity="0.9" />
      <defs>
        <linearGradient id={goldId} x1="0" y1="0" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF6D1" />
          <stop offset="32%" stopColor="#E6BF63" />
          <stop offset="68%" stopColor="#B88428" />
          <stop offset="100%" stopColor="#724D14" />
        </linearGradient>
        <linearGradient id={goldLightId} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF8DF" />
          <stop offset="55%" stopColor="#E3BC65" />
          <stop offset="100%" stopColor="#9A6D22" />
        </linearGradient>
        <radialGradient id={diamondId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#93C5FD" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function DiamondStud({ className = '', size = 11 }) {
  const uid = useId();
  const goldId = `${uid}-dsGold`;
  const gemId = `${uid}-dsGem`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_0_6px_rgba(255,244,204,0.8)] ${className}`}
    >
      <polygon points="9,0.8 17.2,9 9,17.2 0.8,9" fill={`url(#${goldId})`} stroke="#FFF7DB" strokeWidth="0.6" />
      <polygon points="9,3.2 14.8,9 9,14.8 3.2,9" fill={`url(#${gemId})`} />
      <polygon points="9,4.6 12,9 9,10.8 6,9" fill="#FFFFFF" fillOpacity="0.92" />
      <defs>
        <linearGradient id={goldId} x1="0" y1="0" x2="18" y2="18">
          <stop offset="0%" stopColor="#FFF6D1" />
          <stop offset="50%" stopColor="#DFB659" />
          <stop offset="100%" stopColor="#8C601D" />
        </linearGradient>
        <radialGradient id={gemId} cx="38%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function GoldWing({ className = '', flip = false, width = 22, height = 28 }) {
  const uid = useId();
  const goldId = `${uid}-gwGold`;
  const goldDarkId = `${uid}-gwGoldDark`;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 36"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_0_6px_rgba(235,198,114,0.55)] ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path
        d="M26 24C19 23 11 19 4 11C9.5 11.5 15.5 13 22 15.5C15.5 10.8 9.2 6.8 2 4C9.5 4.2 18 7.5 26 14"
        fill={`url(#${goldId})`}
        stroke="#FFF4CC"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M26 28C20 28.5 13.5 26.8 8 22.5C13.5 22.8 19.5 23.8 25.5 25"
        fill={`url(#${goldDarkId})`}
        stroke="#FFEBB3"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id={goldId} x1="2" y1="4" x2="26" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF5CC" />
          <stop offset="50%" stopColor="#E4BE67" />
          <stop offset="100%" stopColor="#9A6D22" />
        </linearGradient>
        <linearGradient id={goldDarkId} x1="8" y1="22" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5DC93" />
          <stop offset="100%" stopColor="#8C601D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function RoyalCrown({ className = '', width = 62, height = 38 }) {
  const uid = useId();
  const goldId = `${uid}-rcGold`;
  const rubyId = `${uid}-rcRuby`;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 80 50"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_3px_14px_rgba(248,220,140,0.85)] ${className}`}
    >
      {/* Cross & orb */}
      <path d="M40 2V10M36 6H44" stroke="#FFF4C8" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="40" cy="12.5" r="3.4" fill={`url(#${goldId})`} stroke="#FFF8DC" strokeWidth="0.9" />
      {/* Royal velvet dome */}
      <path
        d="M15 37C17 22 27 14.5 40 13.5C53 14.5 63 22 65 37H15Z"
        fill={`url(#${rubyId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="2.4"
      />
      {/* Side & center gold crown arches */}
      <path d="M40 13.5V37" stroke={`url(#${goldId})`} strokeWidth="2.6" />
      <path d="M26 17C22 22 20 29 20 37" stroke={`url(#${goldId})`} strokeWidth="2" />
      <path d="M54 17C58 22 60 29 60 37" stroke={`url(#${goldId})`} strokeWidth="2" />
      {/* Spiked crown points */}
      <path
        d="M13 37L7 19L23 28L40 14L57 28L73 19L67 37H13Z"
        stroke={`url(#${goldId})`}
        strokeWidth="2.6"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Pearls on spikes & arches */}
      <circle cx="7" cy="18" r="2.6" fill="#FFF8DC" stroke="#B8862D" strokeWidth="0.8" />
      <circle cx="73" cy="18" r="2.6" fill="#FFF8DC" stroke="#B8862D" strokeWidth="0.8" />
      <circle cx="24" cy="19" r="1.4" fill="#FFF8DC" />
      <circle cx="56" cy="19" r="1.4" fill="#FFF8DC" />
      <circle cx="40" cy="21" r="1.5" fill="#FFF8DC" />
      <circle cx="40" cy="28" r="1.5" fill="#FFF8DC" />
      {/* Jeweled imperial base band */}
      <rect x="12" y="36" width="56" height="9.5" rx="3.5" fill={`url(#${goldId})`} stroke="#FFF4CC" strokeWidth="1" />
      <circle cx="22" cy="40.75" r="2.2" fill="#10B981" stroke="#FFF6D6" strokeWidth="0.7" />
      <polygon points="31,40.75 33,38.75 35,40.75 33,42.75" fill="#DBEAFE" stroke="#FFF6D6" strokeWidth="0.5" />
      <polygon points="40,37.2 43.6,40.75 40,44.3 36.4,40.75" fill="#E11D48" stroke="#FFF6D6" strokeWidth="0.8" />
      <polygon points="45,40.75 47,38.75 49,40.75 47,42.75" fill="#DBEAFE" stroke="#FFF6D6" strokeWidth="0.5" />
      <circle cx="58" cy="40.75" r="2.2" fill="#2563EB" stroke="#FFF6D6" strokeWidth="0.7" />
      <defs>
        <linearGradient id={goldId} x1="8" y1="12" x2="72" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="38%" stopColor="#E6BF63" />
          <stop offset="76%" stopColor="#B88428" />
          <stop offset="100%" stopColor="#724D14" />
        </linearGradient>
        <linearGradient id={rubyId} x1="40" y1="13" x2="40" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BE123C" />
          <stop offset="100%" stopColor="#4C0519" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function OrnateFrame({ children, className = '', showOrnaments = false, cornerSize = 26, showGems = false, diamonds = false, ...rest }) {
  return (
    <div {...rest} className={`cathedral-card relative overflow-hidden ${className}`}>
      {showOrnaments && (
        <>
          <FiligreeCorner size={cornerSize} className="absolute top-0 left-0 z-20" />
          <FiligreeCorner size={cornerSize} flipX className="absolute top-0 right-0 z-20" />
          <FiligreeCorner size={cornerSize} flipY className="absolute bottom-0 left-0 z-20" />
          <FiligreeCorner size={cornerSize} flipX flipY className="absolute bottom-0 right-0 z-20" />
          {showGems && (
            <>
              <DiamondStud size={14} className="absolute top-[-3px] left-1/2 -translate-x-1/2 z-20" />
              <DiamondStud size={14} className="absolute bottom-[-3px] left-1/2 -translate-x-1/2 z-20" />
            </>
          )}
          {diamonds && (
            <>
              <DiamondStud size={10} className="hidden sm:block absolute top-[-2px] left-[22%] -translate-x-1/2 z-20" />
              <DiamondStud size={10} className="hidden sm:block absolute top-[-2px] left-[78%] -translate-x-1/2 z-20" />
              <DiamondStud size={10} className="hidden sm:block absolute bottom-[-2px] left-[22%] -translate-x-1/2 z-20" />
              <DiamondStud size={10} className="hidden sm:block absolute bottom-[-2px] left-[78%] -translate-x-1/2 z-20" />
            </>
          )}
        </>
      )}
      {children}
    </div>
  );
}

export function GoldDivider({ className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-hidden="true">
      <div className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent via-[#E5C16C]/85 to-[#D8B15E]/25" />
      <DiamondStud size={10} className="shrink-0" />
      <div className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent via-[#E5C16C]/85 to-[#D8B15E]/25" />
    </div>
  );
}

/**
 * Custom cylindrical glowing glass-tube bar topped with an ornate 3D miniature imperial gold crown
 */
export function GlassTubeBarShape(props) {
  const uid = useId();
  const { x, y, width, height, tone = 'emerald', payload, toneFn } = props;
  if (!width || !height || height <= 2) return null;

  const resolvedTone = toneFn ? toneFn(payload) : tone;
  const palettes = {
    emerald: { left: '#033A27', mid: '#14DC97', highlight: '#CCFFEA', right: '#022A1C', gem: '#34D399', glow: 'rgba(16,185,129,0.58)' },
    ruby: { left: '#52081B', mid: '#F43F5E', highlight: '#FFD6DF', right: '#3A0512', gem: '#FB7185', glow: 'rgba(244,63,94,0.54)' },
    violet: { left: '#2E1065', mid: '#A855F7', highlight: '#F1DBFF', right: '#1E0846', gem: '#C084FC', glow: 'rgba(168,85,247,0.58)' },
    gold: { left: '#5B3E11', mid: '#E6BF63', highlight: '#FFF6D4', right: '#422B08', gem: '#FDE68A', glow: 'rgba(228,186,96,0.52)' },
  };
  const p = palettes[resolvedTone] || palettes.emerald;

  const barW = Math.max(11, Math.min(width, 24));
  const bx = x + (width - barW) / 2;
  const cx = bx + barW / 2;
  const crownH = Math.min(14, Math.max(8, barW * 0.65));
  const capH = Math.min(4.5, Math.max(2.5, height * 0.1));
  const bodyTop = y + (height > 18 ? capH * 0.35 : 0);
  const bodyH = Math.max(2, y + height - bodyTop);
  const gradId = `${uid}-ctube-${resolvedTone}`;
  const capGradId = `${uid}-ccap-${resolvedTone}`;
  const showCrown = height >= 8 && barW >= 10;

  return (
    <g style={{ filter: `drop-shadow(0 0 8px ${p.glow})` }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={p.left} />
          <stop offset="26%" stopColor={p.mid} />
          <stop offset="46%" stopColor={p.highlight} stopOpacity="0.95" />
          <stop offset="70%" stopColor={p.mid} />
          <stop offset="100%" stopColor={p.right} />
        </linearGradient>
        <linearGradient id={capGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6D4915" />
          <stop offset="35%" stopColor="#FFF4C2" />
          <stop offset="68%" stopColor="#D4A344" />
          <stop offset="100%" stopColor="#5D3C0E" />
        </linearGradient>
      </defs>

      {/* Glass tube body */}
      <rect
        x={bx}
        y={bodyTop}
        width={barW}
        height={bodyH}
        rx={2.5}
        fill={`url(#${gradId})`}
        stroke="rgba(255,240,186,0.65)"
        strokeWidth="0.7"
      />
      {/* Specular vertical glass streak */}
      <rect
        x={bx + barW * 0.25}
        y={bodyTop + capH}
        width={Math.max(1.5, barW * 0.16)}
        height={Math.max(0, bodyH - capH * 2)}
        rx="1"
        fill="#FFFFFF"
        fillOpacity="0.45"
      />
      {/* Secondary thin inner rim streak */}
      <rect
        x={bx + barW * 0.72}
        y={bodyTop + capH}
        width={Math.max(0.8, barW * 0.06)}
        height={Math.max(0, bodyH - capH * 2)}
        rx="0.5"
        fill="#FFFFFF"
        fillOpacity="0.2"
      />
      {/* Top metallic collar */}
      <rect
        x={bx - 1.2}
        y={bodyTop - 1.2}
        width={barW + 2.4}
        height={capH}
        rx={capH / 2}
        fill={`url(#${capGradId})`}
        stroke="#FFF4CC"
        strokeWidth="0.55"
      />
      {/* Bottom metallic base */}
      {bodyH > capH * 2 && (
        <rect
          x={bx - 1.2}
          y={y + height - capH * 0.9}
          width={barW + 2.4}
          height={capH * 0.9}
          rx={1.5}
          fill={`url(#${capGradId})`}
        />
      )}
      {/* Delicate pure-gold miniature crown matching minimalist sanctuary mockups */}
      {showCrown && (
        <g transform={`translate(${bx - 1.5}, ${bodyTop - crownH - 0.5})`}>
          <path
            d={`M2 ${crownH} L0 ${crownH * 0.34} L${(barW + 3) * 0.28} ${crownH * 0.66} L${(barW + 3) * 0.5} ${crownH * 0.14} L${(barW + 3) * 0.72} ${crownH * 0.66} L${barW + 3} ${crownH * 0.34} L${barW + 1} ${crownH} Z`}
            fill={`url(#${capGradId})`}
            stroke="#FFF6D6"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
          <circle cx={(barW + 3) * 0.5} cy={crownH * 0.1} r="1.2" fill="#FFF8DC" />
          <circle cx="0.6" cy={crownH * 0.32} r="0.9" fill="#FFF4CC" />
          <circle cx={barW + 2.4} cy={crownH * 0.32} r="0.9" fill="#FFF4CC" />
          <circle cx={cx - (bx - 1.5)} cy={crownH * 0.72} r="1.15" fill={p.gem} stroke="#FFF6D6" strokeWidth="0.35" />
        </g>
      )}
    </g>
  );
}

/**
 * Rich 3D metallic gold Balance Scale illustration for KPI Card 3
 */
export function GoldenScaleIcon({ size = 68, className = '' }) {
  const uid = useId();
  const haloId = `${uid}-scaleHalo`;
  const goldId = `${uid}-scaleGold`;
  const panId = `${uid}-scalePan`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 88 88"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none shrink-0 drop-shadow-[0_0_14px_rgba(243,217,153,0.52)] ${className}`}
    >
      <defs>
        <radialGradient id={haloId} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#FFE9A3" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFE9A3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="12" y1="12" x2="76" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="35%" stopColor="#E6BF63" />
          <stop offset="72%" stopColor="#B88428" />
          <stop offset="100%" stopColor="#6D4914" />
        </linearGradient>
        <linearGradient id={panId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7C5418" />
          <stop offset="35%" stopColor="#FFF3C7" />
          <stop offset="70%" stopColor="#D6A444" />
          <stop offset="100%" stopColor="#6A4613" />
        </linearGradient>
      </defs>
      <circle cx="44" cy="44" r="38" fill={`url(#${haloId})`} />
      {/* Center finial & pillar */}
      <circle cx="44" cy="14" r="4.2" fill={`url(#${goldId})`} stroke="#FFF8DC" strokeWidth="0.9" />
      <path d="M44 10V7M41 14H47" stroke="#FFF4C8" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <rect x="41.8" y="17.5" width="4.4" height="48" rx="2" fill={`url(#${goldId})`} stroke="#FFF0B8" strokeWidth="0.5" />
      <ellipse cx="44" cy="25" rx="4.5" ry="2.2" fill={`url(#${goldId})`} />
      {/* Ornate curved balance beam */}
      <path
        d="M14 28C22 24 33 21 44 21C55 21 66 24 74 28"
        stroke={`url(#${goldId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M14 28C22 24 33 21 44 21C55 21 66 24 74 28"
        stroke="#FFF8DC"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.75"
      />
      <circle cx="14" cy="28" r="2.6" fill="#FFF0BA" stroke="#9E6E20" strokeWidth="0.8" />
      <circle cx="74" cy="28" r="2.6" fill="#FFF0BA" stroke="#9E6E20" strokeWidth="0.8" />
      {/* Left chains & pan */}
      <path d="M14 29L6 51M14 29L22 51M14 29V51" stroke="#F0D07D" strokeWidth="1.1" strokeOpacity="0.92" />
      <path d="M4 51H24C22.5 57.5 18.8 60.5 14 60.5C9.2 60.5 5.5 57.5 4 51Z" fill={`url(#${panId})`} stroke="#FFF3C7" strokeWidth="0.8" />
      <ellipse cx="14" cy="51" rx="10" ry="2.3" fill="#FFF0BA" fillOpacity="0.5" stroke="#FFF4CC" strokeWidth="0.7" />
      {/* Right chains & pan */}
      <path d="M74 29L66 51M74 29L82 51M74 29V51" stroke="#F0D07D" strokeWidth="1.1" strokeOpacity="0.92" />
      <path d="M64 51H84C82.5 57.5 78.8 60.5 74 60.5C69.2 60.5 65.5 57.5 64 51Z" fill={`url(#${panId})`} stroke="#FFF3C7" strokeWidth="0.8" />
      <ellipse cx="74" cy="51" rx="10" ry="2.3" fill="#FFF0BA" fillOpacity="0.5" stroke="#FFF4CC" strokeWidth="0.7" />
      {/* Sculpted pedestal base */}
      <path d="M35 66C35 63.5 39 61 44 61C49 61 53 63.5 53 66H35Z" fill={`url(#${goldId})`} stroke="#FFF2C2" strokeWidth="0.7" />
      <path d="M27 72C29 68 35 66 44 66C53 66 59 68 61 72H27Z" fill={`url(#${panId})`} stroke="#FFF2C2" strokeWidth="0.8" />
      <rect x="24" y="72" width="40" height="4.5" rx="2.2" fill={`url(#${goldId})`} stroke="#FFF6D6" strokeWidth="0.7" />
    </svg>
  );
}

/**
 * Clean 3D metallic gold upward zigzag arrow SVG (transparent on both Light Ivory & Dark Obsidian)
 */
export function GoldenGrowthArrowIcon({ size = 56, className = '' }) {
  const uid = useId();
  const arrowGrad = `${uid}-gaGrad`;
  const arrowHalo = `${uid}-gaHalo`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none shrink-0 drop-shadow-[0_3px_10px_rgba(204,158,62,0.42)] ${className}`}
    >
      <defs>
        <radialGradient id={arrowHalo} cx="54%" cy="46%" r="48%">
          <stop offset="0%" stopColor="#FFE9A3" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFE9A3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={arrowGrad} x1="12" y1="62" x2="66" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9E6E20" />
          <stop offset="35%" stopColor="#E6BF63" />
          <stop offset="68%" stopColor="#FFF4C4" />
          <stop offset="100%" stopColor="#C89333" />
        </linearGradient>
      </defs>
      <circle cx="42" cy="40" r="34" fill={`url(#${arrowHalo})`} />
      {/* Base beveled shadow path */}
      <path
        d="M12 58L29 40L40 49L63 23M63 23H47M63 23V39"
        stroke="#704B12"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.35"
        transform="translate(0,2.5)"
      />
      {/* Main sculpted gold arrow */}
      <path
        d="M12 58L29 40L40 49L63 23M63 23H47M63 23V39"
        stroke={`url(#${arrowGrad})`}
        strokeWidth="8.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner ivory sheen highlight */}
      <path
        d="M12 58L29 40L40 49L63 23M63 23H48.5M63 23V37.5"
        stroke="#FFF8DF"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.72"
      />
      {/* Crisp star sparkle accent */}
      <circle cx="52" cy="18" r="1.5" fill="#FFF7D6" />
      <circle cx="67" cy="34" r="1.2" fill="#FFE694" />
    </svg>
  );
}

/**
 * Luminous golden Sanctuary Archway icon for "ยังไม่ได้เข้าธนาคาร"
 */
export function GoldenTempleIcon({ size = 44, className = '' }) {
  const uid = useId();
  const g1 = `${uid}-gtMain`;
  const g2 = `${uid}-gtDoor`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none shrink-0 drop-shadow-[0_2px_10px_rgba(220,168,62,0.52)] ${className}`}
    >
      <defs>
        <linearGradient id={g1} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF6D2" />
          <stop offset="42%" stopColor="#E4B854" />
          <stop offset="100%" stopColor="#8C5D18" />
        </linearGradient>
        <linearGradient id={g2} x1="32" y1="22" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE8A3" />
          <stop offset="55%" stopColor="#C98A28" />
          <stop offset="100%" stopColor="#5D3B0C" />
        </linearGradient>
      </defs>
      {/* Outer arch facade */}
      <path
        d="M12 52V28C12 16 21 8 32 8C43 8 52 16 52 28V52H12Z"
        fill={`url(#${g1})`}
        stroke="#FFF4CC"
        strokeWidth="1.2"
      />
      {/* Side pillars */}
      <rect x="14" y="29" width="6" height="23" rx="1" fill="#A97422" stroke="#F8E2A2" strokeWidth="0.7" />
      <rect x="44" y="29" width="6" height="23" rx="1" fill="#A97422" stroke="#F8E2A2" strokeWidth="0.7" />
      {/* Glowing arched doorway */}
      <path
        d="M23 52V33C23 26.5 27 22 32 22C37 22 41 26.5 41 33V52H23Z"
        fill={`url(#${g2})`}
        stroke="#FFF5D4"
        strokeWidth="1"
      />
      <path d="M27 52V34.5C27 30 29.2 27 32 27C34.8 27 37 30 37 34.5V52" fill="#FFF1BD" fillOpacity="0.45" />
      {/* Stepped base */}
      <rect x="8" y="51" width="48" height="4.5" rx="2" fill={`url(#${g1})`} stroke="#FFF4CC" strokeWidth="0.8" />
      <rect x="5" y="55.5" width="54" height="3.5" rx="1.75" fill="#9A6B1D" stroke="#F5DA92" strokeWidth="0.6" />
    </svg>
  );
}

/**
 * Royal sapphire-blue & antique gold Classical Bank icon for "เข้าธนาคารแล้ว"
 */
export function GoldenBankIcon({ size = 44, className = '' }) {
  const uid = useId();
  const gold = `${uid}-gbGold`;
  const blue = `${uid}-gbBlue`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none shrink-0 drop-shadow-[0_2px_10px_rgba(79,114,224,0.42)] ${className}`}
    >
      <defs>
        <linearGradient id={gold} x1="8" y1="10" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF6D2" />
          <stop offset="48%" stopColor="#E4BA58" />
          <stop offset="100%" stopColor="#8E6018" />
        </linearGradient>
        <linearGradient id={blue} x1="12" y1="10" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B5B9C" />
          <stop offset="55%" stopColor="#23396B" />
          <stop offset="100%" stopColor="#142244" />
        </linearGradient>
      </defs>
      {/* Triangular pediment roof */}
      <path d="M8 24L32 9L56 24H8Z" fill={`url(#${blue})`} stroke={`url(#${gold})`} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="32" cy="18" r="2.8" fill={`url(#${gold})`} stroke="#FFF6D6" strokeWidth="0.6" />
      {/* Architrave */}
      <rect x="9" y="24" width="46" height="4.5" rx="1.2" fill={`url(#${gold})`} stroke="#FFF5D4" strokeWidth="0.7" />
      {/* Main facade recess */}
      <rect x="13" y="28.5" width="38" height="21.5" fill={`url(#${blue})`} />
      {/* 4 classical gold columns */}
      <rect x="14.5" y="29" width="5.2" height="20.5" rx="1" fill={`url(#${gold})`} stroke="#FFF3C7" strokeWidth="0.5" />
      <rect x="24.5" y="29" width="5.2" height="20.5" rx="1" fill={`url(#${gold})`} stroke="#FFF3C7" strokeWidth="0.5" />
      <rect x="34.5" y="29" width="5.2" height="20.5" rx="1" fill={`url(#${gold})`} stroke="#FFF3C7" strokeWidth="0.5" />
      <rect x="44.5" y="29" width="5.2" height="20.5" rx="1" fill={`url(#${gold})`} stroke="#FFF3C7" strokeWidth="0.5" />
      {/* Steps */}
      <rect x="8" y="49.5" width="48" height="4.5" rx="1.8" fill={`url(#${gold})`} stroke="#FFF4CC" strokeWidth="0.7" />
      <rect x="5" y="54" width="54" height="4" rx="2" fill={`url(#${blue})`} stroke={`url(#${gold})`} strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Refined rolled golden parchment scroll for KPI Card 4 (matching minimalist sanctuary mockups)
 */
export function GoldenCleanScrollIcon({ size = 58, className = '' }) {
  const uid = useId();
  const body = `${uid}-gcsBody`;
  const roll = `${uid}-gcsRoll`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none shrink-0 drop-shadow-[0_4px_10px_rgba(182,136,48,0.28)] ${className}`}
    >
      <defs>
        <linearGradient id={body} x1="20" y1="14" x2="64" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7DC" />
          <stop offset="50%" stopColor="#E6C578" />
          <stop offset="100%" stopColor="#B88732" />
        </linearGradient>
        <linearGradient id={roll} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8F611A" />
          <stop offset="38%" stopColor="#FFF3C9" />
          <stop offset="78%" stopColor="#C8943A" />
          <stop offset="100%" stopColor="#6D4813" />
        </linearGradient>
      </defs>
      <g transform="rotate(-12 42 42)">
        <rect x="20" y="13" width="44" height="9.5" rx="4.75" fill={`url(#${roll})`} stroke="#FFF6D8" strokeWidth="0.9" />
        <ellipse cx="22" cy="17.75" rx="2.8" ry="4.6" fill="#7D5418" stroke="#F6DC92" strokeWidth="0.6" />
        <path
          d="M24 21H60C61.5 34 59 50 60 63H23C22 50 25 34 24 21Z"
          fill={`url(#${body})`}
          stroke="#FFF2C4"
          strokeWidth="0.9"
        />
        <path
          d="M30 31H53M30 37.5H51M30 44H49M30 50.5H45M30 56.5H40"
          stroke="#8A601E"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.58"
        />
        <rect x="18" y="61" width="46" height="10" rx="5" fill={`url(#${roll})`} stroke="#FFF6D8" strokeWidth="0.9" />
        <ellipse cx="61.5" cy="66" rx="2.9" ry="4.8" fill="#7D5418" stroke="#F6DC92" strokeWidth="0.6" />
      </g>
    </svg>
  );
}

/**
 * Miniature sidebar nav gold icons (Quill, Heraldic Shield, Scroll)
 */
export function NavQuillIcon({ size = 18, className = '' }) {
  const uid = useId();
  const g = `${uid}-nqGold`;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <defs>
        <linearGradient id={g} x1="4" y1="24" x2="24" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9A6C1E" />
          <stop offset="48%" stopColor="#F5DC93" />
          <stop offset="100%" stopColor="#C99636" />
        </linearGradient>
      </defs>
      <path d="M5 24C8 15 14 7 23 4C21 12 16 17 9 19L5 24Z" fill={`url(#${g})`} stroke="#FFF5D4" strokeWidth="0.7" strokeLinejoin="round" />
      <path d="M5 24L16 12" stroke="#7A5114" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function NavShieldIcon({ size = 18, className = '' }) {
  const uid = useId();
  const g = `${uid}-nsGold`;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <defs>
        <linearGradient id={g} x1="6" y1="4" x2="22" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF5CE" />
          <stop offset="45%" stopColor="#E1B552" />
          <stop offset="100%" stopColor="#8E6018" />
        </linearGradient>
      </defs>
      <path d="M14 3L23 6.5V13.5C23 19.2 19 22.8 14 25C9 22.8 5 19.2 5 13.5V6.5L14 3Z" fill={`url(#${g})`} stroke="#FFF4CC" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M14 7.5V19.5M9.5 12H18.5" stroke="#6E470F" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function NavScrollIcon({ size = 18, className = '' }) {
  const uid = useId();
  const g = `${uid}-nrGold`;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <defs>
        <linearGradient id={g} x1="6" y1="4" x2="22" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF6D6" />
          <stop offset="50%" stopColor="#E3BC60" />
          <stop offset="100%" stopColor="#9A6B1E" />
        </linearGradient>
      </defs>
      <rect x="6" y="4" width="16" height="4" rx="2" fill={`url(#${g})`} stroke="#FFF4CC" strokeWidth="0.6" />
      <path d="M8 8H20V20H8V8Z" fill={`url(#${g})`} stroke="#FFF4CC" strokeWidth="0.6" />
      <path d="M11 11.5H17M11 14.5H16M11 17.5H14.5" stroke="#7A5114" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="6" y="20" width="16" height="4" rx="2" fill={`url(#${g})`} stroke="#FFF4CC" strokeWidth="0.6" />
    </svg>
  );
}

/**
 * Hero Architectural Artwork: Sunlit Golden Gothic Archway, Crystalline Columns & Sweeping Stardust
 * Renders cleanly and crisply on BOTH Light Mode (pearl ivory) and Dark Mode (warm obsidian)
 */
export function CathedralPortalArtwork({ className = '' }) {
  const uid = useId();
  const gArch = `${uid}-cpArch`;
  const gArchDark = `${uid}-cpArchD`;
  const gGlass = `${uid}-cpGlass`;
  const gHalo = `${uid}-cpHalo`;
  const gRay = `${uid}-cpRay`;
  const gDust = `${uid}-cpDust`;

  return (
    <svg
      viewBox="0 0 760 280"
      preserveAspectRatio="xMaxYMid slice"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <linearGradient id={gArch} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7DA" />
          <stop offset="32%" stopColor="#ECC874" />
          <stop offset="68%" stopColor="#C89636" />
          <stop offset="100%" stopColor="#8F6318" />
        </linearGradient>
        <linearGradient id={gArchDark} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5DC93" />
          <stop offset="55%" stopColor="#BA8930" />
          <stop offset="100%" stopColor="#724E14" />
        </linearGradient>
        <linearGradient id={gGlass} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C9BFA8" stopOpacity="0.45" />
          <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#D7E0EC" stopOpacity="0.42" />
          <stop offset="85%" stopColor="#9DAAB9" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#E6C97D" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={gHalo} cx="58%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#FFF4C8" stopOpacity="0.72" />
          <stop offset="38%" stopColor="#E9C265" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E9C265" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gRay} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7DA" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#E6BE62" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#E6BE62" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={gDust} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFF6D2" stopOpacity="0" />
          <stop offset="28%" stopColor="#FFE69A" stopOpacity="0.9" />
          <stop offset="68%" stopColor="#E8B94E" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#FFF8DF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft sanctuary golden backlight */}
      <ellipse cx="430" cy="118" rx="220" ry="130" fill={`url(#${gHalo})`} />

      {/* Diagonal sunbeams streaming from upper right */}
      <polygon points="620,-10 740,-10 530,220 440,220" fill={`url(#${gRay})`} />
      <polygon points="560,-10 610,-10 430,220 390,220" fill={`url(#${gRay})`} opacity="0.65" />

      {/* Main Grand Gothic Archway Portal (center-right) */}
      <g>
        {/* Outer pointed gable peak */}
        <path
          d="M276 205V115C276 58 320 26 376 12C432 26 476 58 476 115V205"
          stroke={`url(#${gArch})`}
          strokeWidth="12"
          strokeLinejoin="round"
        />
        <path
          d="M276 205V115C276 58 320 26 376 12C432 26 476 58 476 115V205"
          stroke="#FFF8E2"
          strokeWidth="2.2"
          strokeOpacity="0.85"
        />
        {/* Inner arch gable pediment triangle */}
        <path d="M294 114L376 10L458 114" stroke={`url(#${gArch})`} strokeWidth="8" strokeLinejoin="round" />
        <path d="M306 114L376 26L446 114" stroke={`url(#${gArchDark})`} strokeWidth="2.5" strokeLinejoin="round" />
        {/* Apex finial cross-fleur */}
        <path d="M376 -2V14M370 5H382" stroke={`url(#${gArch})`} strokeWidth="3" strokeLinecap="round" />
        <circle cx="376" cy="52" r="14" stroke={`url(#${gArch})`} strokeWidth="2.2" fill="#FFF7DC" fillOpacity="0.2" />
        <circle cx="376" cy="52" r="7" stroke={`url(#${gArchDark})`} strokeWidth="1.4" />

        {/* Inner stepped gothic arch opening */}
        <path
          d="M322 215V134C322 92 346 66 376 56C406 66 430 92 430 134V215"
          stroke={`url(#${gArch})`}
          strokeWidth="10"
        />
        <path
          d="M332 215V138C332 100 352 76 376 68C400 76 420 100 420 138V215"
          stroke="#FFF6D6"
          strokeWidth="2"
          strokeOpacity="0.72"
        />

        {/* Flanking Left & Right Arch Pillar Clusters */}
        {[276, 300, 452, 476].map((cx, i) => (
          <g key={i}>
            <rect x={cx - 8} y={i === 0 || i === 3 ? 98 : 112} width="16" height="118" rx="2" fill={`url(#${gGlass})`} stroke={`url(#${gArchDark})`} strokeWidth="1.2" />
            <rect x={cx - 12} y={i === 0 || i === 3 ? 90 : 104} width="24" height="9" rx="2" fill={`url(#${gArch})`} stroke="#FFF7DB" strokeWidth="0.7" />
            <rect x={cx - 10} y={i === 0 || i === 3 ? 84 : 98} width="20" height="6" rx="1.5" fill={`url(#${gArchDark})`} />
            {/* Gold collar lines */}
            <rect x={cx - 9} y="160" width="18" height="3" rx="1" fill={`url(#${gArch})`} />
          </g>
        ))}

        {/* Small outer left column accent */}
        <rect x="232" y="102" width="18" height="112" rx="2" fill={`url(#${gGlass})`} stroke={`url(#${gArchDark})`} strokeWidth="1.2" />
        <rect x="226" y="92" width="30" height="11" rx="2" fill={`url(#${gArch})`} stroke="#FFF7DB" strokeWidth="0.7" />
      </g>

      {/* Stepped Receding Crystalline Columns on Far Right */}
      {[
        { x: 586, top: 108, w: 22, h: 112 },
        { x: 632, top: 76, w: 26, h: 146 },
        { x: 688, top: 44, w: 32, h: 184 },
      ].map((col, idx) => (
        <g key={idx}>
          <rect
            x={col.x}
            y={col.top}
            width={col.w}
            height={col.h}
            rx="2"
            fill={`url(#${gGlass})`}
            stroke={`url(#${gArchDark})`}
            strokeWidth="1.2"
          />
          {/* Subtle vertical fluting specular lines */}
          <line x1={col.x + col.w * 0.28} y1={col.top + 4} x2={col.x + col.w * 0.28} y2={col.top + col.h - 4} stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.65" />
          <line x1={col.x + col.w * 0.65} y1={col.top + 4} x2={col.x + col.w * 0.65} y2={col.top + col.h - 4} stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.35" />
          {/* Gilded Corinthian Capital */}
          <path
            d={`M${col.x - 8} ${col.top - 10}H${col.x + col.w + 8}L${col.x + col.w + 3} ${col.top + 4}H${col.x - 3}Z`}
            fill={`url(#${gArch})`}
            stroke="#FFF7DB"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <rect x={col.x - 10} y={col.top - 15} width={col.w + 20} height="6" rx="1.8" fill={`url(#${gArch})`} stroke="#FFF8E2" strokeWidth="0.7" />
        </g>
      ))}

      {/* Graceful Swooping Golden Stardust Ribbons */}
      <path
        d="M170 156C250 188 330 92 435 128C515 156 595 96 740 132"
        stroke={`url(#${gDust})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M190 176C295 206 385 112 505 144C578 164 648 118 752 146"
        stroke={`url(#${gDust})`}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M270 116C348 162 422 86 525 116C596 136 668 92 752 108"
        stroke={`url(#${gDust})`}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.58"
      />

      {/* Twinkling Stardust Particles */}
      {[
        [295, 138, 2.2],
        [345, 122, 1.8],
        [398, 108, 2.6],
        [454, 136, 2.1],
        [512, 126, 1.6],
        [548, 102, 2.4],
        [612, 138, 1.9],
        [658, 118, 2.2],
        [710, 128, 1.7],
        [324, 152, 1.4],
        [482, 148, 1.6],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#FFF8DC" opacity={0.85} />
      ))}
    </svg>
  );
}
