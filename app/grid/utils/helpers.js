// Utility functions for grid calculations and pathfinding

export function inList(list, x, y) {
  return list.some((p) => p.x === x && p.y === y);
}

export function cellKey(x, y) {
  return `${x}-${y}`;
}

export function manhattanPath(from, to) {
  const path = [];
  let cx = from.x;
  let cy = from.y;
  while (cx !== to.x || cy !== to.y) {
    if (cx < to.x) cx++;
    else if (cx > to.x) cx--;
    else if (cy < to.y) cy++;
    else if (cy > to.y) cy--;
    path.push({ x: cx, y: cy });
  }
  return path;
}

export function calculateCellDimensions(gridPxSize, rows, cols) {
  const gap = 40;
  const padding = 20;
  const cellWidth = (gridPxSize * cols - padding * 2 - gap * (cols - 1)) / cols;
  const cellHeight = (gridPxSize * rows - padding * 2 - gap * (rows - 1)) / rows;
  
  return { cellWidth, cellHeight, gap, padding };
}

export function calculateCellPosition(pos, gridPxSize, rows, cols) {
  const { cellWidth, cellHeight, gap, padding } = calculateCellDimensions(gridPxSize, rows, cols);
  
  const xPx = padding + pos.y * (cellWidth + gap) + cellWidth / 2;
  const yPx = padding + pos.x * (cellHeight + gap) + cellHeight / 2;
  
  return { xPx, yPx };
}
