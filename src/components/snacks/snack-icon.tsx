import type { CSSProperties } from "react";
import type { SnackKind } from "./snack-kinds";

/**
 * Small flat SVG snack doodles used as heading and pill decorations. Rendered on
 * the server; inline SVG shapes are never LCP candidates.
 */
export function SnackIcon({ kind, className = "", style }: { kind: SnackKind; className?: string; style?: CSSProperties }) {
  const common = { stroke: "#1A1A1A", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden focusable={false}>
      {kind === "nacho" && (
        <g>
          <path d="M32 8 56 52H8Z" fill="#F5C04A" {...common} />
          <circle cx="30" cy="30" r="2.4" fill="#C2410C" />
          <circle cx="38" cy="40" r="2.4" fill="#C2410C" />
          <circle cx="24" cy="44" r="2.4" fill="#C2410C" />
        </g>
      )}
      {kind === "chakli" && (
        <g fill="none">
          <path
            d="M32 32c0-3 4-3 4 0s-3 7-8 7-9-5-9-10 6-12 13-12 15 7 15 15-8 17-18 17-20-9-20-20"
            stroke="#1A1A1A"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M32 32c0-3 4-3 4 0s-3 7-8 7-9-5-9-10 6-12 13-12 15 7 15 15-8 17-18 17-20-9-20-20"
            stroke="#D08A3C"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      )}
      {kind === "mathri" && (
        <g>
          <circle cx="32" cy="32" r="22" fill="#E9C27B" {...common} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={32 + Math.cos((i * Math.PI) / 3) * 11}
              cy={32 + Math.sin((i * Math.PI) / 3) * 11}
              r="2"
              fill="#8A5A1F"
            />
          ))}
          <circle cx="32" cy="32" r="2" fill="#8A5A1F" />
        </g>
      )}
      {kind === "laddu" && (
        <g>
          <circle cx="32" cy="34" r="20" fill="#EFAE3D" {...common} />
          <circle cx="26" cy="30" r="2" fill="#C9771A" />
          <circle cx="36" cy="27" r="2" fill="#C9771A" />
          <circle cx="38" cy="38" r="2" fill="#C9771A" />
          <circle cx="28" cy="40" r="2" fill="#C9771A" />
          <ellipse cx="25" cy="25" rx="4" ry="2.4" fill="#FFFFFF88" />
        </g>
      )}
      {kind === "cashew" && (
        <path d="M18 18c10-8 28-6 32 8 3 11-4 22-14 24-6 1-8-5-3-8 5-2 7-8 5-12-3-6-11-6-16-2-4 3-9 0-4-10Z" fill="#F0DDB8" {...common} />
      )}
      {kind === "peanut" && (
        <path d="M22 14c8-6 20-2 20 8 0 5-3 7-3 10s4 6 4 11c0 10-12 14-20 8-6-4-6-11-2-15 2-2 2-5 0-8-4-4-4-10 1-14Z" fill="#C99558" {...common} />
      )}
    </svg>
  );
}
