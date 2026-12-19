import type { InputRect } from "./types"

function rectsTouchOrOverlap(a: InputRect, b: InputRect): boolean {
  return (
    a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY
  )
}

export function applyCellMargin(cells: InputRect[], cellMargin: number) {
  if (!Number.isFinite(cellMargin) || cellMargin < 0) {
    throw new Error("cellMargin must be finite and nonnegative")
  }
  if (cellMargin === 0 || cells.length < 2) return cells

  const expandedCells = cells.map((cell) => ({
    ...cell,
    minX: cell.minX - cellMargin,
    maxX: cell.maxX + cellMargin,
    minY: cell.minY - cellMargin,
    maxY: cell.maxY + cellMargin,
  }))

  for (let i = 0; i < cells.length; i++) {
    for (let j = i + 1; j < cells.length; j++) {
      if (
        !rectsTouchOrOverlap(cells[i]!, cells[j]!) &&
        rectsTouchOrOverlap(expandedCells[i]!, expandedCells[j]!)
      ) {
        // A margin merging any originally separated pair erases their
        // separating boundary. Keep actual content bounds hard and relax
        // only the requested margin.
        return cells
      }
    }
  }

  return expandedCells
}
