import React from 'react';
import { Home, MapPin } from 'lucide-react';

export default function GridCell({ x, y, type, tunnelPairIndex }) {
  const baseClasses = "w-full h-full flex items-center justify-center relative";
  const borderStyle = "2px solid";
  
  // Define 3 different color pairs for tunnels
const tunnelColors = [
  { bg: "#240046", border: "#3C096C", icon: "#FFD166" }, // Near Black Purple / Yellow
  { bg: "#3A0CA3", border: "#480CA8", icon: "#F9C74F" }, // Blue-Purple / Gold
  { bg: "#560BAD", border: "#7209B7", icon: "#FFB347" }, // Bright Purple / Orange
];
  const pixelColors = {
    store: { bg: "#1E40AF", border: "#0F172A", icon: "#FFF" },
    destination: { bg: "#15803D", border: "#0F2313", icon: "#FFF" },
    empty: { bg: "#D1D5DB", border: "#9CA3AF", icon: "#000" }
  };

  // Get colors based on type and tunnel pair
  let colors;
  if (type === "tunnel" && tunnelPairIndex !== undefined) {
    colors = tunnelColors[tunnelPairIndex % 3]; // Cycle through 3 colors
  } else {
    colors = pixelColors[type] || pixelColors.empty;
  }

  return (
    <div
      className={baseClasses}
      style={{
        backgroundColor: colors.bg,
        border: `${borderStyle} ${colors.border}`,
        boxShadow: `inset -2px -2px 0px rgba(0,0,0,0.3), inset 2px 2px 0px rgba(255,255,255,0.2)`,
        position: "relative"
      }}
      aria-label={`cell-${x}-${y}`}
    >
      {type === "store" && <Home size={24} style={{ color: colors.icon }} strokeWidth={2.5} />}
      {type === "destination" && <MapPin size={24} style={{ color: colors.icon }} strokeWidth={2.5} />}
      {type === "tunnel" && (
        <div style={{ color: colors.icon, fontSize: "18px", fontWeight: "900" }}>◈</div>
      )}
      {type === "empty" && (
        <div style={{ width: "60%", height: "60%", borderRadius: "2px", backgroundColor: "rgba(0,0,0,0.05)" }} />
      )}
    </div>
  );
}