import React from "react";

interface ReelMatchLogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
  isDarkMode?: boolean;
}

export default function ReelMatchLogo({
  className = "",
  iconOnly = false,
  size = "md",
  isDarkMode = true,
}: ReelMatchLogoProps) {
  // Sizing definitions
  const dimensions = {
    sm: { icon: "w-6 h-6", text: "text-sm" },
    md: { icon: "w-8 h-8", text: "text-lg" },
    lg: { icon: "w-14 h-14", text: "text-2xl" },
  };

  const { icon: iconSize, text: textSize } = dimensions[size];

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* High-Fidelity SVG Film Reel & Strip */}
      <div className={`relative flex-shrink-0 ${iconSize}`}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_2px_8px_rgba(59,130,246,0.3)] animate-pulse-slow"
        >
          {/* Film Strip Path (Curved & Flowing) */}
          <path
            d="M 10 75 C 20 50, 40 85, 60 55 C 75 35, 75 45, 90 25"
            stroke="url(#filmStripGradient)"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          
          {/* Sprocket Holes on Film Strip */}
          <path
            d="M 13 71 C 21 48, 41 81, 61 51 C 73 35, 76 43, 87 28"
            stroke="#11131e"
            strokeWidth="2.5"
            strokeDasharray="1,5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Film Reel Outer Wheel */}
          <circle
            cx="65"
            cy="35"
            r="26"
            fill="url(#reelBodyGradient)"
            stroke="url(#reelEdgeGradient)"
            strokeWidth="2.5"
          />

          {/* Inner Reel Core */}
          <circle cx="65" cy="35" r="7" fill="#1e2235" />
          <circle cx="65" cy="35" r="3" fill="#3b82f6" />
          
          {/* Circular Cutouts (6 Holes of the Film Reel) */}
          <circle cx="65" cy="18" r="4.5" fill="#11131e" />
          <circle cx="65" cy="52" r="4.5" fill="#11131e" />
          <circle cx="49" cy="27" r="4.5" fill="#11131e" />
          <circle cx="81" cy="43" r="4.5" fill="#11131e" />
          <circle cx="49" cy="43" r="4.5" fill="#11131e" />
          <circle cx="81" cy="27" r="4.5" fill="#11131e" />

          {/* Center Axle Detail Cross */}
          <path
            d="M 62 35 L 68 35 M 65 32 L 65 38"
            stroke="#60a5fa"
            strokeWidth="1"
            strokeLinecap="round"
          />

          {/* Gradients definition */}
          <defs>
            <linearGradient id="reelBodyGradient" x1="45" y1="15" x2="85" y2="55">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="50%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="reelEdgeGradient" x1="45" y1="15" x2="85" y2="55">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="50%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="filmStripGradient" x1="10" y1="75" x2="90" y2="25">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="30%" stopColor="#334155" />
              <stop offset="70%" stopColor="#475569" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Brand Text Branding with Blue Theme */}
      {!iconOnly && (
        <span className={`${textSize} font-extrabold tracking-tight ${isDarkMode ? "text-white" : "text-black"}`}>
          Reel<span className="text-blue-500 font-black drop-shadow-[0_0_12px_rgba(59,130,246,0.4)]">Match</span>
        </span>
      )}
    </div>
  );
}
