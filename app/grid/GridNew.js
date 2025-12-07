'use client'
import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GridCell from "./components/GridCell";
import TruckAnimator from "./components/TruckAnimator";
import RoadNetwork from "./components/RoadNetwork";
import Legend from "./components/Legend";
import ControlPanel from "./components/ControlPanel";
import { inList, cellKey, manhattanPath } from "./utils/helpers";

export default function PixelDeliveryVisualizer({ data = staticGrid }) {
  const { rows, cols, stores, destinations, obstacles, tunnels, roads, blockedRoads } = data;
  const gridRef = useRef(null);
  const DEFAULT_CELL_SIZE = 120;
  const [cellSize] = useState(DEFAULT_CELL_SIZE);
  const [gridPxSize, setGridPxSize] = useState(DEFAULT_CELL_SIZE);
  const [truckPath, setTruckPath] = useState([]);
  const [showExplored, setShowExplored] = useState(true);
  const [exploredCells, setExploredCells] = useState([]);
  const [showTruck, setShowTruck] = useState(false);
  
  useEffect(() => {
    // Don't automatically generate a path - wait for user to click START TRUCK
  }, [data, rows, cols, tunnels, stores, destinations]);

  useEffect(() => {
    function measure() {
      if (!gridRef.current) return;
      const w = gridRef.current.clientWidth;
      const size = Math.floor(w / cols);
      setGridPxSize(size || DEFAULT_CELL_SIZE);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [cols]);

  // Helper function to find which tunnel pair a position belongs to
  const getTunnelPairIndex = (x, y) => {
    if (!tunnels || tunnels.length === 0) return undefined;
    
    for (let i = 0; i < tunnels.length; i++) {
      const tunnel = tunnels[i];
      if ((tunnel.from.x === x && tunnel.from.y === y) || 
          (tunnel.to.x === x && tunnel.to.y === y)) {
        return i; // Return the tunnel index (0, 1, 2, etc.)
      }
    }
    return undefined;
  };

  const cells = [];
  for (let x = 0; x < rows; x++) {
    for (let y = 0; y < cols; y++) {
      let type = "empty";
      let tunnelPairIndex = undefined;
      
      if (inList(stores, x, y)) {
        type = "store";
      } else if (inList(destinations, x, y)) {
        type = "destination";
      } else {
        // Check if this cell is a tunnel entrance/exit
        tunnelPairIndex = getTunnelPairIndex(x, y);
        if (tunnelPairIndex !== undefined) {
          type = "tunnel";
        }
      }

      const isExplored = exploredCells.some((c) => c.x === x && c.y === y);

      cells.push(
        <div key={cellKey(x, y)} style={{ position: "relative", width: "100%", aspectRatio: "1 / 1" }}>
          <GridCell x={x} y={y} type={type} tunnelPairIndex={tunnelPairIndex} />
          <AnimatePresence>
            {showExplored && isExplored && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute top-0 left-0 w-full h-full pointer-events-none bg-blue-400/20 dark:bg-blue-500/20 rounded"
              />
            )}
          </AnimatePresence>
        </div>
      );
    }
  }

  const truckPixelPath = truckPath.map((p) => ({ x: p.x, y: p.y }));

  return (
    <div className="p-4" style={{ background: "#0a0a0a", minHeight: "100vh" }}>
      <div className="flex items-center justify-between mb-6"></div>

      <div className="flex gap-6">
        <div className="rounded-lg" style={{ maxWidth: "100%", overflow: "auto" }}>
          <div
            ref={gridRef}
            style={{
              position: "relative",
              width: cols * gridPxSize,
              height: rows * gridPxSize,
              background: "#1a1a2e",
              border: "4px solid #0F172A",
              borderRadius: "4px",
              padding: 0,
              boxShadow: `0px 8px 16px rgba(0, 0, 0, 0.5), inset 0px 2px 4px rgba(255, 255, 255, 0.1)`,
              overflow: "hidden"
            }}
            className="bg-gray-950"
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                gridAutoRows: "1fr",
                gap: 40,
                position: "absolute",
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                padding: "20px"
              }}
            >
              {cells}
            </div>

            <RoadNetwork roads={roads} blockedRoads={blockedRoads} gridPxSize={gridPxSize} rows={rows} cols={cols} data={data} />
            {showTruck && <TruckAnimator path={truckPixelPath} gridSize={gridPxSize} speed={600} tunnels={tunnels} />}
          </div>
        </div>

        <div>
          <Legend tunnels={tunnels} />
          <div className="mt-4">
            <ControlPanel 
              stores={stores} 
              destinations={destinations} 
              setTruckPath={setTruckPath} 
              setExploredCells={setExploredCells}
              setShowTruck={setShowTruck}
              tunnels={tunnels}
            />
          </div>
        </div>
      </div>
    </div>
  );
}