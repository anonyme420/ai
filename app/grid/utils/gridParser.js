// utils/gridParser.js
import { generateMissingRoads } from './roadAnalyzer';


export const parseGridGeneration = (responseString) => {
  const parts = responseString.split(';').filter(p => p.trim());
  
  const rows =parseInt(parts[0]);
  const cols = parseInt(parts[1]);
  
  const nbrDest = parseInt(parts[2]);
  const nbrStores = parseInt(parts[3]);
  
  const destinations = [];
  if (parts[4]) {
    const destCoords = parts[4].split(',');
    for (let i = 0; i < destCoords.length; i += 2) {
      if (destCoords[i] && destCoords[i + 1]) {
        destinations.push({
          x: parseInt(destCoords[i]),
          y: parseInt(destCoords[i+1 ])
        });
      }
    }
  }
  const stores = [];
  if (parts[5]) {
    const storeCoords = parts[5].split(',');
    for (let i = 0; i < storeCoords.length; i += 2) {
      if (storeCoords[i] && storeCoords[i + 1]) {
        stores.push({
          x: parseInt(storeCoords[i]),
          y: parseInt(storeCoords[i+1 ])
        });
      }
    }
  }
  
  // Parse tunnels - swap x and y
  const tunnels = [];
  for (let i = 6; i < parts.length; i++) {
    if (parts[i]) {
      const tunnelCoords = parts[i].split(',');
      if (tunnelCoords.length === 4) {
        tunnels.push({
          from: {
            x: parseInt(tunnelCoords[0]),
            y: parseInt(tunnelCoords[1])
          },
          to: {
            x: parseInt(tunnelCoords[2]),
            y: parseInt(tunnelCoords[3])
          }
        });
      }
    }
  }
  
  return {
    rows,
    cols,
    nbrDest,
    nbrStores,
    destinations,
    stores,
    tunnels
  };
};

/**
 * Parses the traffic response to create road network
 * Format: from_x,from_y,to_x,to_y,weight;...
 * Backend: x = rows, y = columns
 * Frontend: x = rows, y = columns
 * Example: "0,0,0,1,1;0,0,1,0,2;..."
 * weight = 0 means blocked, 1-4 is traffic level
 */
export const parseTraffic = (trafficString) => {
  const roads = [];
  const blockedRoads = [];
  
  if (!trafficString || typeof trafficString !== 'string') {
    console.warn('Invalid traffic string provided');
    return { roads, blockedRoads };
  }
  
  // Save full response to window for inspection
  window.__trafficRawResponse = trafficString;
  
  // Log response info without printing the full string (console truncates long strings)
  console.log(`%c=== TRAFFIC RESPONSE INFO ===`, 'color: blue; font-weight: bold;');
  console.log(`Total length: ${trafficString.length} characters`);
  console.log(`Starts with: "${trafficString.substring(0, 100)}..."`);
  console.log(`Ends with: "...${trafficString.substring(trafficString.length - 100)}"`);
  console.log(`Ends with semicolon: ${trafficString.trimEnd().endsWith(';')}`);
  console.log(`Full response saved to: window.__trafficRawResponse`);
  console.log(`To see full response: console.log(window.__trafficRawResponse)`);
  console.log(`Response length: ${trafficString.length}`);
  
  const entries = trafficString.split(';').filter(e => e.trim());
  console.log(`%cTotal entries found: ${entries.length}`, 'color: green;');
  
  let validCount = 0;
  let invalidCount = 0;
  
  entries.forEach((entry, idx) => {
    const parts = entry.split(',').map(p => p.trim());
    if (parts.length === 5) {
      // Backend sends: x (row), y (col), x (row), y (col), weight
      // Swap to: y (col), x (row), y (col), x (row), weight
      const backendX1 = parseInt(parts[0], 10);
      const backendY1 = parseInt(parts[1], 10);
      const backendX2 = parseInt(parts[2], 10);
      const backendY2 = parseInt(parts[3], 10);
      const weight = parseInt(parts[4], 10);
      
      // Swap coordinates
      const x1 = backendY1;
      const y1 = backendX1;
      const x2 = backendY2;
      const y2 = backendX2;
      
      if (weight === 0) {
        // Blocked road
        blockedRoads.push({
          from: { x: x1, y: y1 },
          to: { x: x2, y: y2 }
        });
      } else {
        // Regular road with traffic level (1-4)
        roads.push({
          from: { x: x1, y: y1 },
          to: { x: x2, y: y2 },
          traffic: weight
        });
      }
      validCount++;
    } else {
      invalidCount++;
      if (invalidCount <= 3) {
        console.warn(`Entry ${idx} has wrong format: "${entry.substring(0, 50)}..."`);
      }
    }
  });
  
  if (invalidCount > 3) {
    console.warn(`... and ${invalidCount - 3} more invalid entries`);
  }
  
  console.log(`✓ Parsed ${roads.length} regular roads and ${blockedRoads.length} blocked roads (${invalidCount} invalid)`);
  if (invalidCount > 0) {
    console.warn(`⚠️ ${invalidCount} entries could not be parsed - check response format`);
  }
  
  return { roads, blockedRoads };
};

/**
 * Combines parsed grid and traffic data into the expected format
 */
export const createGridData = (gridGenResponse, trafficResponse) => {
  const gridData = parseGridGeneration(gridGenResponse);
  let { roads, blockedRoads } = parseTraffic(trafficResponse);
  
  // Analyze road coverage
  const totalCells = gridData.rows * gridData.cols;
  const cellsWithRoads = new Set();
  
  // Track which cells have at least one road connection
  [...roads, ...blockedRoads].forEach(road => {
    cellsWithRoads.add(`${road.from.x}-${road.from.y}`);
    cellsWithRoads.add(`${road.to.x}-${road.to.y}`);
  });
  
  const cellsWithoutRoads = totalCells - cellsWithRoads.size;
  
  // Calculate expected roads for a grid
  // In a grid, each cell can have up to 4 neighbors (up, down, left, right)
  // Interior cells: 4 connections, edge cells: 2-3 connections, corner cells: 2 connections
  const cornerCells = 4;
  const edgeCells = (gridData.rows - 2) * 2 + (gridData.cols - 2) * 2;
  const interiorCells = totalCells - cornerCells - edgeCells;
  
  const maxConnections = cornerCells * 2 + edgeCells * 3 + interiorCells * 4;
  const maxRoadsOneWay = maxConnections / 2; // Each road connects 2 cells
  
  // Log analysis to console for debugging
  console.log('=== Grid Road Network Analysis ===');
  console.log(`Grid Size: ${gridData.rows}x${gridData.cols} (${totalCells} total cells)`);
  console.log(`Corner cells: ${cornerCells}, Edge cells: ${edgeCells}, Interior cells: ${interiorCells}`);
  console.log(`Roads parsed: ${roads.length} regular + ${blockedRoads.length} blocked = ${roads.length + blockedRoads.length} total`);
  console.log(`Cells with road connections: ${cellsWithRoads.size}/${totalCells}`);
  console.log(`Cells without roads: ${cellsWithoutRoads}`);
  console.log(`Expected max one-way connections: ~${Math.floor(maxRoadsOneWay)}`);
  console.log(`Coverage: ${((cellsWithRoads.size / totalCells) * 100).toFixed(1)}%`);
  
  if (cellsWithoutRoads > 0) {
    console.warn(`⚠️  ${cellsWithoutRoads} cells have no road connections!`);
  } else {
    console.log(`✓ All cells are connected to the road network`);
  }
  
  return {
    rows: gridData.rows,
    cols: gridData.cols,
    stores: gridData.stores,
    destinations: gridData.destinations,
    obstacles: [], // Add if your API provides obstacles
    tunnels: gridData.tunnels,
    roads: roads,
    blockedRoads: blockedRoads
  };
};