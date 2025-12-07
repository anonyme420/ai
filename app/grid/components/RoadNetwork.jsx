import React from 'react';

export default function RoadNetwork({ roads, blockedRoads, gridPxSize, rows, cols, data }) {
  const calculateRoadPositions = (road) => {
    const gap = 40;
    const padding = 20;
    const cellHeight = (gridPxSize * cols - padding * 2 - gap * (cols - 1)) / cols;
    const cellWidth = (gridPxSize * rows - padding * 2 - gap * (rows - 1)) / rows;
    
    // Matrix coordinates: x = row (vertical), y = column (horizontal)
    // Calculate cell center positions
    const fromCx = padding + road.from.x * (cellWidth + gap) + cellWidth / 2;   // y = column → horizontal
    const fromCy = padding + road.from.y * (cellHeight + gap) + cellHeight / 2; // x = row → vertical
    const toCx = padding + road.to.x * (cellWidth + gap) + cellWidth / 2;       // y = column → horizontal
    const toCy = padding + road.to.y * (cellHeight + gap) + cellHeight / 2;     // x = row → vertical
    
    // Calculate direction and draw from edge to edge
    const dx = toCx - fromCx;
    const dy = toCy - fromCy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const normalize = dist > 0 ? 1 / dist : 0;
    
    // Calculate edge positions accounting for cell borders
    const edgeOffset = cellHeight / 2 + 2;
    const x1 = fromCx + dx * normalize * edgeOffset;
    const y1 = fromCy + dy * normalize * edgeOffset;
    const x2 = toCx - dx * normalize * edgeOffset;
    const y2 = toCy - dy * normalize * edgeOffset;

    return { x1, y1, x2, y2 };
  };

  const isRoadBlocked = (road) => {
    return blockedRoads && blockedRoads.some(blocked =>
      (blocked.from.x === road.from.x && blocked.from.y === road.from.y &&
       blocked.to.x === road.to.x && blocked.to.y === road.to.y) ||
      (blocked.to.x === road.from.x && blocked.to.y === road.from.y &&
       blocked.from.x === road.to.x && blocked.from.y === road.to.y)
    );
  };

  return (
    <svg width={cols * gridPxSize} height={rows * gridPxSize} className="absolute left-0 top-0 pointer-events-none" style={{ zIndex: 5 }}>
      {roads && roads.map((road, i) => {
        const { x1, y1, x2, y2 } = calculateRoadPositions(road);
        const isBlocked = isRoadBlocked(road);
        
        const trafficColors = { 1: "#4ADE80", 2: "#FBBF24", 3: "#FB923C", 4: "#EF4444" };
        const color = isBlocked ? "#DC2626" : (trafficColors[road.traffic] || "#4ADE80");
        
        return (
          <g key={`road-${i}`}>
            {isBlocked ? (
              <>
                {/* Base road (dark) */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#2a2a3e"
                  strokeWidth={5}
                  strokeLinecap="round"
                />

                {/* Blocked road (simple red) */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#DC2626"
                  strokeWidth={3}
                  strokeLinecap="round"
                />

                {/* Simple stop-dot in the middle */}
                <circle
                  cx={(x1 + x2) / 2}
                  cy={(y1 + y2) / 2}
                  r="6"
                  fill="#DC2626"
                  stroke="#7F1D1D"
                  strokeWidth={2}
                />
              </>
            ) : (
              <>
                {/* Road base - darker asphalt color */}
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#2a2a3e" strokeWidth={5} strokeLinecap="round" opacity={1} />
                {/* Road with traffic color */}
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={3} strokeLinecap="round" opacity={1} />
                {/* Center line marking - dashed for visual road effect */}
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.4)" strokeWidth={1} strokeDasharray="4,3" strokeLinecap="round" opacity={0.6} />
              </>
            )}
          </g>
        );
      })}
      {/* Render any blocked roads that aren't in the main roads array */}
      {blockedRoads && blockedRoads.map((road, i) => {
        const { x1, y1, x2, y2 } = calculateRoadPositions(road);
        
        return (
          <g key={`blocked-${i}`}>
            {/* Base road (dark) */}
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#2a2a3e"
              strokeWidth={5}
              strokeLinecap="round"
            />

            {/* Blocked road (red) */}
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#DC2626"
              strokeWidth={3}
              strokeLinecap="round"
            />

            {/* Stop-dot */}
            <circle
              cx={(x1 + x2) / 2}
              cy={(y1 + y2) / 2}
              r="6"
              fill="#DC2626"
              stroke="#7F1D1D"
              strokeWidth={2}
            />
          </g>
        );
      })}
    </svg>
  );
}