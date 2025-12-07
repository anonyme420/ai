import React from 'react';
import { Home, MapPin, Truck } from 'lucide-react';
import LegendItem from './LegendItem';

export default function Legend() {
  return (
    <div className="w-64">
      <div className="mb-4 p-4 rounded-lg" style={{ background: "#1a1a2e", border: "2px solid #0F172A", boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.5)" }}>
        <div className="font-bold mb-3 text-lg" style={{ color: "#FFB800", textShadow: "1px 1px 2px rgba(0,0,0,0.7)" }}> LEGEND</div>
        <div className="flex flex-col gap-2">
          <LegendItem label="Store" icon={<Home size={16} />} />
          <LegendItem label="Destination" icon={<MapPin size={16} />} />
          <LegendItem label="Tunnel" icon={<div style={{ fontSize: "16px", fontWeight: "900" }}>◈</div>} />
          <LegendItem label="Truck" icon={<Truck size={150} />} />
        </div>
        <div className="mt-4 pt-4 border-t-2" style={{ borderColor: "#0F172A" }}>
          <div className="font-bold mb-2 text-sm" style={{ color: "#FFB800" }}>TRAFFIC LEVELS</div>
          <div className="flex flex-col gap-1 text-xs">
            <div className="flex items-center gap-2">
              <div style={{ width: "20px", height: "4px", background: "#22C55E", borderRadius: "2px" }} />
              <span>Level 1 - Light</span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ width: "20px", height: "4px", background: "#EAB308", borderRadius: "2px" }} />
              <span>Level 2 - Moderate</span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ width: "20px", height: "4px", background: "#F97316", borderRadius: "2px" }} />
              <span>Level 3 - Heavy</span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ width: "20px", height: "4px", background: "#EF4444", borderRadius: "2px" }} />
              <span>Level 4 - Severe</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
