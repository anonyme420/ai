import React from 'react';
import { Home, MapPin, Truck } from 'lucide-react';

export default function LegendItem({ label, icon }) {
  const pixelColors = {
    store: { bg: "#1E40AF", border: "#0F172A" },
    destination: { bg: "#15803D", border: "#0F2313" },
    "blocked road": { bg: "#7F1D1D", border: "#450A0A" },
    tunnel: { bg: "#6B21A8", border: "#2D0A4E" },
    truck: { bg: "#FFB800", border: "#1F0F00" }
  };

  const colors = pixelColors[label.toLowerCase()] || { bg: "#D1D5DB", border: "#9CA3AF" };

  return (
    <div className="flex items-center gap-2">
      <div
        style={{
          width: "32px",
          height: "32px",
          backgroundColor: colors.bg,
          border: `2px solid ${colors.border}`,
          borderRadius: "2px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `inset -1px -1px 0px rgba(0,0,0,0.3), inset 1px 1px 0px rgba(255,255,255,0.1)`,
          color: label === "Blocked Road" ? "#FCA5A5" : label === "Tunnel" ? "#FFE066" : "#FFF"
        }}
      >
        {icon}
      </div>
      <div className="text-sm font-medium">{label}</div>
    </div>
  );
}
