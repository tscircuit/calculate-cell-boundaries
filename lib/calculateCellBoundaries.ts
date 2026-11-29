import { mergeAlignedOutlineSegments } from "./mergeAlignedOutlineSegments"
import { CellBoundariesPipeline } from "./solvers/CellBoundariesPipeline"
import type { CellContent, Line, Point } from "./types"

const offsetLine = <T extends { start: Point; end: Point }>(
  l: T,
  offsetX: number,
  offsetY: number,
): T => ({
  ...l,
  start: { x: l.start.x + offsetX, y: l.start.y + offsetY },
  end: { x: l.end.x + offsetX, y: l.end.y + offsetY },
})

export const computeBoundsFromCellContents = (
  cellContents: { minX: number; minY: number; maxX: number; maxY: number }[],
) => {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity
  for (const cell of cellContents) {
    minX = Math.min(minX, cell.minX)
    minY = Math.min(minY, cell.minY)
    maxX = Math.max(maxX, cell.maxX)
    maxY = Math.max(maxY, cell.maxY)
  }
  return { minX, minY, maxX, maxY }
}

const pointSortKey = (A: Point, B: Point) =>
  A.x !== B.x ? A.x - B.x : A.y - B.y

export const calculateCellBoundaries = (
  inputCellContents: Omit<CellContent, "cellId">[],
  containerWidth?: number,
  containerHeight?: number,
) => {
  const cellContents = inputCellContents.map((c, i) => ({
    ...c,
    cellId: `cell-${i}`,
  }))

  const bounds = computeBoundsFromCellContents(
    cellContents.map((c) => ({
      minX: c.x,
      minY: c.y,
      maxX: c.x + c.width,
      maxY: c.y + c.height,
    })),
  )

  const offsetX = bounds.minX
  const offsetY = bounds.minY
  containerWidth ??= bounds.maxX - bounds.minX
  containerHeight ??= bounds.maxY - bounds.minY

  const normalizedCells = cellContents.map((c) => ({
    ...c,
    x: c.x - offsetX,
    y: c.y - offsetY,
  }))

  const pipeline = new CellBoundariesPipeline({
    cellContents: normalizedCells,
    containerWidth,
    containerHeight,
    offsetX,
    offsetY,
  })
  pipeline.solve()

  const output = pipeline.getOutput()

  const applyLineOffset = (l: Line) => offsetLine(l, offsetX, offsetY)

  const rawOutlineLines = output.outlineLines.map(applyLineOffset)
  const outlineLines = mergeAlignedOutlineSegments(rawOutlineLines)
    .map((l) => ({
      start: pointSortKey(l.start, l.end) < 0 ? l.start : l.end,
      end: pointSortKey(l.start, l.end) < 0 ? l.end : l.start,
    }))
    .sort(
      (a, b) => pointSortKey(a.start, b.start) || pointSortKey(a.end, b.end),
    )

  return outlineLines
}
