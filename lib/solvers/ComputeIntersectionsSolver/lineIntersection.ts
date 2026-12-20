import type { Point } from "./types"

export const lineIntersection = (
  line1: { start: Point; end: Point },
  line2: { start: Point; end: Point },
): Point | null => {
  const x1 = line1.start.x,
    y1 = line1.start.y
  const x2 = line1.end.x,
    y2 = line1.end.y
  const x3 = line2.start.x,
    y3 = line2.start.y
  const x4 = line2.end.x,
    y4 = line2.end.y
  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
  const scale = Math.hypot(x1 - x2, y1 - y2) * Math.hypot(x3 - x4, y3 - y4)
  if (scale === 0 || Math.abs(denom) <= scale * 1e-9) return null
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1) }
  }
  return null
}
