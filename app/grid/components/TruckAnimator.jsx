import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Truck } from "lucide-react";
import { calculateCellPosition } from "../utils/helpers";

export default function TruckAnimator({ path, gridSize, speed = 600, tunnels = [] }) {
  const [index, setIndex] = useState(0);
  const [pauseUntil, setPauseUntil] = useState(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    if (!path || path.length <= 0) return;
    setIndex(0);
    setPauseUntil(0);
    
    const id = setInterval(() => {
      setIndex((i) => {
        if (i >= path.length - 1) return i;
        const nextIndex = i + 1;
        const nextPos = path[nextIndex];
        
        // Check if next position is marked as tunnel exit
        if (nextPos.isTunnelExit) {
          // Pause for 800ms before teleporting
          setPauseUntil(Date.now() + 800);
        }
        
        return nextIndex;
      });
    }, speed);
    
    return () => {
      mounted.current = false;
      clearInterval(id);
    };
  }, [path, speed]);

  if (!path || path.length === 0) return null;
  if (!gridSize || gridSize <= 0) return null;

  const currentPos = path[Math.min(index, path.length - 1)];
  
  // If we're at a tunnel exit and haven't finished pausing, show at previous position
  let pos = currentPos;
  if (currentPos.isTunnelExit && Date.now() < pauseUntil && index > 0) {
    pos = path[index - 1];
  }
  
  const { xPx, yPx } = calculateCellPosition(pos, gridSize, 8, 10);

  return (
    <motion.div
      initial={{ x: xPx, y: yPx, scale: 0.9 }}
      animate={{ x: xPx, y: yPx, scale: 1.0 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      style={{ 
        position: "absolute", 
        width: gridSize * 0.7, 
        height: gridSize * 0.7, 
        marginLeft: -gridSize * 0.35, 
        marginTop: -gridSize * 0.35, 
        zIndex: 10 
      }}
    >
      <div className="w-full h-full grid place-items-center">
        <div
          style={{
            background: "#FFB800",
            color: "#1F0F00",
            padding: "4px",
            borderRadius: "2px",
            boxShadow: `2px 2px 0px rgba(0,0,0,0.4), inset -1px -1px 0px rgba(0,0,0,0.2)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "900"
          }}
        >
          <Truck size={28} strokeWidth={2.5} />
        </div>
      </div>
    </motion.div>
  );
}