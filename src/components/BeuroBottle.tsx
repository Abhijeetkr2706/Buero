import { useId } from 'react';
import type { Fragrance } from '../data/catalog';

interface BeuroBottleProps {
  fragrance: Fragrance;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  glintOffset?: number; // percentage shift for scroll-linked light sweep (-60..60)
  onDark?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BeuroBottleProps['size']>, string> = {
  sm: 'w-24 h-36',
  md: 'w-32 h-48 sm:w-36 sm:h-52',
  lg: 'w-44 h-64 sm:w-48 sm:h-72',
  xl: 'w-56 h-80 sm:w-64 sm:h-96',
};

/**
 * Precision studio-lit BEURO perfume flacon rendered in transparent layered SVG
 * so each fragrance displays its exact liquid tone, heavy optical glass base,
 * specular highlights, matte Bureau Black cap, and printed archival label
 * directly over architectural stone pedestals or dark gallery surfaces.
 */
export function BeuroBottle({
  fragrance,
  size = 'md',
  glintOffset = 0,
  onDark = false,
  className = '',
}: BeuroBottleProps) {
  const uid = useId().replace(/:/g, '');
  const capGradId = `cap-${uid}`;
  const collarGradId = `collar-${uid}`;
  const liquidGradId = `liq-${uid}`;
  const glassSheenId = `sheen-${uid}`;
  const baseRefractId = `base-${uid}`;
  const clipLiquidId = `clip-liq-${uid}`;
  const glintGradId = `glint-${uid}`;

  // Format fragrance name cleanly onto 1 or 2 crisp lines for the bottle label
  const nameLines = (() => {
    const words = fragrance.name.split(' ');
    if (words.length <= 2 && fragrance.name.length <= 13) {
      return [fragrance.name];
    }
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  })();

  const edgeStroke = onDark ? 'rgba(255,255,255,0.28)' : 'rgba(20,20,21,0.28)';
  const innerGlassStroke = onDark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.65)';
  const glintX = 110 + glintOffset * 1.1;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
      aria-label={`${fragrance.name} BEURO perfume flacon`}
    >
      <svg
        viewBox="0 0 220 330"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          {/* Matte Bureau Black cylindrical cap shading */}
          <linearGradient id={capGradId} x1="76" y1="0" x2="144" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0D0D0E" />
            <stop offset="22%" stopColor="#2A2A2D" />
            <stop offset="34%" stopColor="#3B3B40" />
            <stop offset="56%" stopColor="#161618" />
            <stop offset="86%" stopColor="#101011" />
            <stop offset="100%" stopColor="#262629" />
          </linearGradient>

          {/* Brushed metallic atomizer collar */}
          <linearGradient id={collarGradId} x1="88" y1="0" x2="132" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7A7A7D" />
            <stop offset="28%" stopColor="#E4E4E6" />
            <stop offset="52%" stopColor="#A2A2A6" />
            <stop offset="80%" stopColor="#525256" />
            <stop offset="100%" stopColor="#B8B8BC" />
          </linearGradient>

          {/* Accurate fragrance liquid vertical + horizontal depth */}
          <linearGradient id={liquidGradId} x1="36" y1="112" x2="184" y2="286" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={fragrance.liquidHighlight} stopOpacity={Math.min(1, fragrance.liquidOpacity + 0.08)} />
            <stop offset="24%" stopColor={fragrance.liquidColor} stopOpacity={fragrance.liquidOpacity} />
            <stop offset="76%" stopColor={fragrance.liquidColor} stopOpacity={Math.min(1, fragrance.liquidOpacity + 0.06)} />
            <stop offset="100%" stopColor={fragrance.liquidDeepColor} stopOpacity={Math.min(1, fragrance.liquidOpacity + 0.14)} />
          </linearGradient>

          {/* Optical glass surface reflections */}
          <linearGradient id={glassSheenId} x1="28" y1="90" x2="192" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
            <stop offset="7%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="14%" stopColor="#FFFFFF" stopOpacity="0.24" />
            <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="82%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="91%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.38" />
          </linearGradient>

          {/* Thick optical glass bottom base refraction tinted by liquid */}
          <linearGradient id={baseRefractId} x1="30" y1="282" x2="190" y2="314" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={fragrance.liquidDeepColor} stopOpacity="0.45" />
            <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.42" />
            <stop offset="55%" stopColor={fragrance.liquidColor} stopOpacity="0.32" />
            <stop offset="82%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor={fragrance.liquidDeepColor} stopOpacity="0.5" />
          </linearGradient>

          {/* Dynamic moving specular highlight driven by scroll/hover */}
          <linearGradient
            id={glintGradId}
            x1={glintX - 24}
            y1="96"
            x2={glintX + 24}
            y2="312"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity={onDark ? '0.22' : '0.32'} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <clipPath id={clipLiquidId}>
            <rect x="38" y="102" width="144" height="184" rx="2" />
          </clipPath>
        </defs>

        {/* Ground caustic tint shadow right beneath base */}
        <ellipse
          cx="110"
          cy="318"
          rx="76"
          ry="7"
          fill="#0B0B0C"
          fillOpacity={onDark ? '0.68' : '0.28'}
        />
        <ellipse
          cx="110"
          cy="317"
          rx="52"
          ry="4"
          fill={fragrance.liquidColor}
          fillOpacity={onDark ? '0.24' : '0.18'}
        />

        {/* Heavy matte Bureau Black cap */}
        <rect x="78" y="14" width="64" height="60" rx="1.5" fill={`url(#${capGradId})`} />
        <rect x="78" y="14" width="64" height="3" fill="#FFFFFF" fillOpacity="0.16" />
        <line x1="78" y1="73.5" x2="142" y2="73.5" stroke="#000000" strokeOpacity="0.6" />

        {/* Brushed collar & glass neck */}
        <rect x="91" y="74" width="38" height="13" fill={`url(#${collarGradId})`} />
        <rect x="85" y="87" width="50" height="7" fill="#FFFFFF" fillOpacity="0.28" stroke={edgeStroke} strokeWidth="0.75" />

        {/* Outer heavy architectural glass vessel */}
        <rect
          x="28"
          y="94"
          width="164"
          height="220"
          rx="3"
          fill={onDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.34)'}
          stroke={edgeStroke}
          strokeWidth="1.2"
        />

        {/* Interior chamber & visible dip tube */}
        <line
          x1="110"
          y1="95"
          x2="112"
          y2="284"
          stroke={onDark ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.65)'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="110.8"
          y1="95"
          x2="112.8"
          y2="284"
          stroke="rgba(20,20,21,0.16)"
          strokeWidth="0.8"
        />

        {/* Liquid fill inside thick glass walls */}
        <g clipPath={`url(#${clipLiquidId})`}>
          <rect x="38" y="116" width="144" height="170" fill={`url(#${liquidGradId})`} />
          {/* Liquid meniscus surface */}
          <ellipse
            cx="110"
            cy="116"
            rx="72"
            ry="3.2"
            fill={fragrance.liquidHighlight}
            fillOpacity="0.58"
          />
          <line
            x1="38"
            y1="116"
            x2="182"
            y2="116"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {/* Subtle internal side refraction darkening */}
          <rect x="38" y="116" width="8" height="170" fill={fragrance.liquidDeepColor} fillOpacity="0.22" />
          <rect x="174" y="116" width="8" height="170" fill={fragrance.liquidDeepColor} fillOpacity="0.26" />
        </g>

        {/* Thick optical crystal base slab */}
        <rect x="30" y="286" width="160" height="27" rx="1.5" fill={`url(#${baseRefractId})`} />
        <line x1="36" y1="286.5" x2="184" y2="286.5" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1" />
        <line x1="34" y1="308" x2="186" y2="308" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" />

        {/* Glass thickness walls & vertical specular reflections */}
        <rect
          x="38"
          y="102"
          width="144"
          height="184"
          rx="1.5"
          stroke={innerGlassStroke}
          strokeWidth="1"
        />
        <rect x="28" y="94" width="164" height="220" rx="3" fill={`url(#${glassSheenId})`} />
        <rect x="28" y="94" width="164" height="220" rx="3" fill={`url(#${glintGradId})`} />

        {/* Top shoulder highlight */}
        <line x1="34" y1="96.5" x2="186" y2="96.5" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.4" />

        {/* Archival Paper Ivory Label */}
        <g>
          <rect
            x="55"
            y="148"
            width="110"
            height="108"
            fill="#F3F4EF"
            stroke="#141415"
            strokeOpacity="0.16"
            strokeWidth="0.9"
          />
          {/* Subtle fine inner border frame */}
          <rect
            x="59"
            y="152"
            width="102"
            height="100"
            fill="none"
            stroke="#141415"
            strokeOpacity="0.12"
            strokeWidth="0.6"
          />
          {/* Brand title */}
          <text
            x="110"
            y="172"
            textAnchor="middle"
            fill="#141415"
            fontFamily="Archivo, sans-serif"
            fontWeight="700"
            fontSize="12.5"
            letterSpacing="3.4"
          >
            BEURO
          </text>
          <line x1="72" y1="180" x2="148" y2="180" stroke="#141415" strokeOpacity="0.22" strokeWidth="0.6" />

          {/* Project identifier */}
          <text
            x="110"
            y="193"
            textAnchor="middle"
            fill="#8A817C"
            fontFamily="DM Sans, sans-serif"
            fontWeight="500"
            fontSize="6.4"
            letterSpacing="1.8"
          >
            {fragrance.projectNumber} · {fragrance.projectTitle}
          </text>

          {/* Fragrance name */}
          {nameLines.length === 1 ? (
            <text
              x="110"
              y="214"
              textAnchor="middle"
              fill="#141415"
              fontFamily="Archivo, sans-serif"
              fontWeight="600"
              fontSize="9.5"
              letterSpacing="1.1"
            >
              {nameLines[0]}
            </text>
          ) : (
            <>
              <text
                x="110"
                y="210"
                textAnchor="middle"
                fill="#141415"
                fontFamily="Archivo, sans-serif"
                fontWeight="600"
                fontSize="9.2"
                letterSpacing="1.1"
              >
                {nameLines[0]}
              </text>
              <text
                x="110"
                y="222"
                textAnchor="middle"
                fill="#141415"
                fontFamily="Archivo, sans-serif"
                fontWeight="600"
                fontSize="9.2"
                letterSpacing="1.1"
              >
                {nameLines[1]}
              </text>
            </>
          )}

          {/* Bottom concentration spec */}
          <text
            x="110"
            y="243"
            textAnchor="middle"
            fill="#8A817C"
            fontFamily="DM Sans, sans-serif"
            fontWeight="400"
            fontSize="5.8"
            letterSpacing="1.4"
          >
            EAU DE PARFUM · 100 ML
          </text>
        </g>

        {/* Subtle front reflection passing across label corner */}
        <polygon
          points="29,95 45,95 45,312 29,312"
          fill="#FFFFFF"
          fillOpacity="0.14"
        />
      </svg>
    </div>
  );
}
