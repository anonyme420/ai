import React, { useState } from 'react';
import { planForGoal } from '../Grid.service';

const STRATEGIES = [
  "BFS",
  "DFS",
  "UCS",
  "ASTAR1",
  "ASTAR2",
  "ITERATIVEDEEPENING",
  "GREEDY1",
  "GREEDY2"
];

/**
 * Parse the backend response format: "store_x,store_y;moves;nodes_expanded;cost"
 * Example: "7,5;up,up,up;5;4"
 * Example with tunnel: "5,2;right,up,tunnel,right;9;22"
 * Returns: { startX, startY, moves, path, nodesExpanded, cost }
 */
const parsePlanResponse = (responseString, tunnels = []) => {
  if (!responseString || typeof responseString !== 'string') {
    console.error('Invalid response string');
    return null;
  }
  
  const parts = responseString.split(';');
  if (parts.length < 4) {
    console.error('Response format incorrect (expected 4 parts):', responseString);
    return null;
  }
  
  // Parse starting position
  const [startX, startY] = parts[0].split(',').map(n => parseInt(n.trim(), 10));
  
  // Parse moves
  const movesString = parts[1].trim();
  const moves = movesString ? movesString.split(',').map(m => m.trim().toLowerCase()) : [];
  
  // Parse nodes expanded and cost
  const cost = parseInt(parts[2].trim(), 10);
  const nodesExpanded = parseInt(parts[3].trim(), 10);
  
  console.log(`%c=== PLAN RESPONSE ===`, 'color: blue; font-weight: bold;');
  console.log(`Start Position: (${startX}, ${startY})`);
  console.log(`Moves: ${moves.join(', ')}`);
  console.log(`Nodes Expanded: ${nodesExpanded}`);
  console.log(`Cost: ${cost}`);
  console.log(`Tunnels available:`, tunnels);
  
  // Convert moves to path coordinates
  const path = [];
  let x = startX;
  let y = startY;
  
  // Add starting position
  path.push({ x, y });
  
  // Apply each move (MATRIX COORDINATES: x = row, y = column)
  moves.forEach((move, idx) => {
    switch (move) {
      case 'up':
        x--; // row decreases
        path.push({ x, y });
        break;
      case 'down':
        x++; // row increases
        path.push({ x, y });
        break;
      case 'left':
        y--; // column decreases
        path.push({ x, y });
        break;
      case 'right':
        y++; // column increases
        path.push({ x, y });
        break;
      case 'tunnel':
        // Find the tunnel at current position (check both directions)
        const tunnel = tunnels.find(t => 
          (t.from.x === x && t.from.y === y) || // Entering from 'from' side
          (t.to.x === x && t.to.y === y)         // Entering from 'to' side
        );
        if (tunnel) {
          // Determine which end we're entering from and teleport to the other end
          if (tunnel.from.x === x && tunnel.from.y === y) {
            // Entering from 'from' side, exit at 'to' side
            console.log(`🚇 Tunnel: (${x}, ${y}) → (${tunnel.to.x}, ${tunnel.to.y})`);
            x = tunnel.to.x;
            y = tunnel.to.y;
          } else {
            // Entering from 'to' side, exit at 'from' side
            console.log(`🚇 Tunnel: (${x}, ${y}) → (${tunnel.from.x}, ${tunnel.from.y})`);
            x = tunnel.from.x;
            y = tunnel.from.y;
          }
          path.push({ x, y, isTunnelExit: true }); // Mark as tunnel exit
        } else {
          console.warn(`Tunnel move at (${x}, ${y}) but no tunnel found!`);
          path.push({ x, y });
        }
        break;
      default:
        console.warn(`Unknown move: ${move}`);
        path.push({ x, y });
    }
    
    if (idx < 10) {
      console.log(`After move ${idx + 1} (${move}): (${x}, ${y})`);
    }
  });
  
  console.log(`Total path length: ${path.length} positions`);
  
  return { startX, startY, moves, path, nodesExpanded, cost };
};

export default function ControlPanel({ stores, destinations, setTruckPath, setExploredCells, setShowTruck, tunnels = [] }) {
  const [selectedStrategy, setSelectedStrategy] = useState("BFS");
  const [selectedDestination, setSelectedDestination] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [pathInfo, setPathInfo] = useState(null);
  
  const handleStartTruck = async () => {
    try {
      setIsLoading(true);
      const dest = destinations[selectedDestination];
      const goalCoord = `${dest.x},${dest.y}`;
      
      console.log(`Planning route to destination (${dest.x}, ${dest.y}) using ${selectedStrategy}`);
      
      const response = await planForGoal(goalCoord, selectedStrategy);
      console.log('Raw backend response:', response);
      
      // Parse the response: "store_x,store_y;moves;nodes_expanded;cost"
      const result = parsePlanResponse(response, tunnels);
      
      if (!result) {
        console.error('Failed to parse plan response');
        return;
      }
      
      // Store path info for display
      setPathInfo({
        strategy: selectedStrategy,
        destination: dest,
        nodesExpanded: result.nodesExpanded,
        cost: result.cost
      });
      
      // Set the truck path and show the truck
      setTruckPath(result.path);
      setShowTruck(true);
      
      console.log(`%cTruck ready! Path has ${result.path.length} positions`, 'color: green; font-weight: bold;');
      
    } catch (err) {
      console.error("Error planning route:", err);
      alert(`Error planning route: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 rounded-lg" style={{ background: "#1a1a2e", border: "2px solid #0F172A", boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.5)" }}>
      <div className="font-bold mb-3 text-lg" style={{ color: "#FFB800", textShadow: "1px 1px 2px rgba(0,0,0,0.7)" }}>
         CONTROLS
      </div>
      
      <div className="flex flex-col gap-3">
        {/* Strategy Dropdown */}
        <div>
          <label style={{ color: "#E5E7EB", fontSize: "14px", display: "block", marginBottom: "6px" }}>
            Strategy
          </label>
          <select
            value={selectedStrategy}
            onChange={(e) => setSelectedStrategy(e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              borderRadius: "2px",
              border: "2px solid #0F172A",
              background: "#0F172A",
              color: "#E5E7EB",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            {STRATEGIES.map(strategy => (
              <option key={strategy} value={strategy}>{strategy}</option>
            ))}
          </select>
        </div>

        {/* Destination Dropdown */}
        <div>
          <label style={{ color: "#E5E7EB", fontSize: "14px", display: "block", marginBottom: "6px" }}>
            Destination
          </label>
          <select
            value={selectedDestination}
            onChange={(e) => setSelectedDestination(parseInt(e.target.value))}
            style={{
              width: "100%",
              padding: "8px",
              borderRadius: "2px",
              border: "2px solid #0F172A",
              background: "#0F172A",
              color: "#E5E7EB",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            {destinations.map((dest, idx) => (
              <option key={idx} value={idx}>
                Destination {idx + 1} ({dest.x}, {dest.y})
              </option>
            ))}
          </select>
        </div>

        {/* Path Info Display */}
        {pathInfo && (
          <div style={{
            background: "#0F172A",
            padding: "8px",
            borderRadius: "2px",
            border: "2px solid #374151",
            fontSize: "12px",
            color: "#9CA3AF"
          }}>
            <div>Strategy: <span style={{ color: "#FFB800" }}>{pathInfo.strategy}</span></div>
            <div>Nodes Expanded: <span style={{ color: "#60A5FA" }}>{pathInfo.nodesExpanded}</span></div>
            <div>Cost: <span style={{ color: "#4ADE80" }}>{pathInfo.cost}</span></div>
          </div>
        )}

        {/* Start Truck Button */}
        <button
          onClick={handleStartTruck}
          disabled={isLoading}
          style={{
            background: isLoading ? "#666" : "#059669",
            color: "#FFF",
            padding: "10px",
            borderRadius: "2px",
            border: "2px solid #0F172A",
            boxShadow: "2px 2px 0px rgba(0,0,0,0.4), inset -1px -1px 0px rgba(0,0,0,0.2)",
            cursor: isLoading ? "not-allowed" : "pointer",
            fontWeight: "bold",
            width: "100%"
          }}
        >
          {isLoading ? "PLANNING..." : " START TRUCK"}
        </button>
        

        {/* Clear Map Button */}
        <button
          style={{
            background: "#7C2D12",
            color: "#FFF",
            padding: "10px",
            borderRadius: "2px",
            border: "2px solid #1F0F00",
            boxShadow: "2px 2px 0px rgba(0,0,0,0.4), inset -1px -1px 0px rgba(0,0,0,0.2)",
            cursor: "pointer",
            fontWeight: "bold",
            width: "100%"
          }}
          onClick={() => {
            setExploredCells([]);
            setTruckPath([]);
            setShowTruck(false);
            setPathInfo(null);
          }}
        >
           CLEAR MAP
        </button>
      </div>
    </div>
  );
}