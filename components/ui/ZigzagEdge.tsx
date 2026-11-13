import React from "react";

interface ZigzagEdgeProps {
  position?: "top" | "bottom";
  toothWidth?: number;
  toothHeight?: number;
  color?: string; // CSS color string or CSS variable, e.g. "currentColor", "var(--card)", "#FFF4E6"
  fill?: string; // Alias for color
  className?: string;
  inverted?: boolean;
}

/**
 * ZigzagEdge renders the signature "torn ticket / ticket de caisse" zigzag edge
 * Uses an SVG pattern for crisp, resolution-independent rendering across all screen widths.
 */
export default function ZigzagEdge({
  position = "bottom",
  toothWidth = 16,
  toothHeight = 8,
  color,
  fill,
  className = "",
  inverted = false,
}: ZigzagEdgeProps) {
  const actualColor = fill || color || "currentColor";
  const patternId = React.useId().replace(/:/g, "_");

  return (
    <div
      className={`w-full overflow-hidden leading-none block select-none pointer-events-none ${className}`}
      style={{ height: `${toothHeight}px` }}
      aria-hidden="true"
    >
      <svg
        className="w-full h-full block"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={patternId}
            width={toothWidth}
            height={toothHeight}
            patternUnits="userSpaceOnUse"
          >
            {position === "bottom" ? (
              // Point pointing down
              <polygon
                points={
                  inverted
                    ? `0,0 ${toothWidth / 2},${toothHeight} ${toothWidth},0`
                    : `0,0 ${toothWidth / 2},${toothHeight} ${toothWidth},0`
                }
                fill={actualColor}
              />
            ) : (
              // Point pointing up
              <polygon
                points={`0,${toothHeight} ${toothWidth / 2},0 ${toothWidth},${toothHeight}`}
                fill={actualColor}
              />
            )}
          </pattern>
        </defs>
        <rect width="100%" height={toothHeight} fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
