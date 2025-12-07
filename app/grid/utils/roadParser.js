/**
 * Parse road string from API response
 * Format: "x1,y1,x2,y2,weight;x1,y1,x2,y2,weight;..."
 * Matrix format: x = row, y = column
 * weight = 0 means blocked, 1-4 is traffic level
 */
export function parseRoadsString(roadsString) {
  if (!roadsString || typeof roadsString !== 'string') return { roads: [], blockedRoads: [] };

  const roads = [];
  const blockedRoads = [];

  const segments = roadsString.trim().split(';').filter(s => s.length > 0);

  segments.forEach(segment => {
    const parts = segment.split(',').map(p => parseInt(p.trim(), 10));
    if (parts.length === 5) {
      // Matrix format: x = row, y = column (NO SWAP)
      const [x1, y1, x2, y2, weight] = parts;

      if (weight === 0) {
        // Blocked road
        blockedRoads.push({
          from: { x: x1, y: y1 },
          to: { x: x2, y: y2 }
        });
      } else {
        // Regular road with traffic level
        roads.push({
          from: { x: x1, y: y1 },
          to: { x: x2, y: y2 },
          traffic: weight
        });
      }
    }
  });

  return { roads, blockedRoads };
}

/**
 * Format roads to string (opposite of parseRoadsString)
 */
export function formatRoadsString(roads, blockedRoads = []) {
  const segments = [];

  if (roads && Array.isArray(roads)) {
    roads.forEach(road => {
      segments.push(`${road.from.x},${road.from.y},${road.to.x},${road.to.y},${road.traffic || 1}`);
    });
  }

  if (blockedRoads && Array.isArray(blockedRoads)) {
    blockedRoads.forEach(road => {
      segments.push(`${road.from.x},${road.from.y},${road.to.x},${road.to.y},0`);
    });
  }

  return segments.join(';');
}