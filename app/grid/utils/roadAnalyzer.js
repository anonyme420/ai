/**
 * Analyzes the road network to find isolated cells with no connections
 */
export function findIsolatedCells(rows, cols, roads, blockedRoads = []) {
  const cellConnections = new Map();

  // Initialize all cells
  for (let x = 0; x < rows; x++) {
    for (let y = 0; y < cols; y++) {
      const key = `${x}-${y}`;
      cellConnections.set(key, []);
    }
  }

  // Track which cells have roads
  const roadsToCheck = [...(roads || []), ...(blockedRoads || [])];
  
  roadsToCheck.forEach(road => {
    const fromKey = `${road.from.x}-${road.from.y}`;
    const toKey = `${road.to.x}-${road.to.y}`;
    
    if (cellConnections.has(fromKey)) {
      cellConnections.get(fromKey).push({ x: road.to.x, y: road.to.y });
    }
    if (cellConnections.has(toKey)) {
      cellConnections.get(toKey).push({ x: road.from.x, y: road.from.y });
    }
  });

  // Find isolated cells (no connections)
  const isolatedCells = [];
  cellConnections.forEach((connections, key) => {
    if (connections.length === 0) {
      const [x, y] = key.split('-').map(Number);
      isolatedCells.push({ x, y });
    }
  });

  return {
    isolatedCells,
    cellConnections,
    totalCells: rows * cols,
    connectedCells: rows * cols - isolatedCells.length,
    isolatedCount: isolatedCells.length
  };
}

/**
 * Generate missing roads to connect isolated cells to their neighbors
 */
export function generateMissingRoads(rows, cols, roads, blockedRoads = []) {
  const analysis = findIsolatedCells(rows, cols, roads, blockedRoads);
  
  if (analysis.isolatedCount === 0) {
    console.log('✓ All cells are connected');
    return { roads, blockedRoads, analysis };
  }

  console.warn(`⚠ Found ${analysis.isolatedCount} isolated cells:`, analysis.isolatedCells);

  // Create new roads array
  let newRoads = [...(roads || [])];

  // For each isolated cell, connect to all adjacent valid neighbors
  analysis.isolatedCells.forEach(isolated => {
    // Try to connect to adjacent cells (up, down, left, right)
    const neighbors = [
      { x: isolated.x - 1, y: isolated.y },  // up
      { x: isolated.x + 1, y: isolated.y },  // down
      { x: isolated.x, y: isolated.y - 1 },  // left
      { x: isolated.x, y: isolated.y + 1 }   // right
    ].filter(n => n.x >= 0 && n.x < rows && n.y >= 0 && n.y < cols);

    // Connect to all valid neighbors
    neighbors.forEach(neighbor => {
      newRoads.push({
        from: { x: isolated.x, y: isolated.y },
        to: { x: neighbor.x, y: neighbor.y },
        traffic: 1 // Default traffic level
      });
      console.log(`+ Connected (${isolated.x},${isolated.y}) to (${neighbor.x},${neighbor.y})`);
    });
  });

  return {
    roads: newRoads,
    blockedRoads,
    analysis: findIsolatedCells(rows, cols, newRoads, blockedRoads)
  };
}
