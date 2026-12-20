import { expect, test } from "bun:test"
import { lineIntersectsRectangle } from "../lib/solvers/BuildGridSolver/geometry"
import { lineIntersection } from "../lib/solvers/ComputeIntersectionsSolver/lineIntersection"

test("lineIntersection finds intersections for small-scale perpendicular segments", () => {
  const intersection = lineIntersection(
    { start: { x: 0, y: 0.0025 }, end: { x: 0.005, y: 0.0025 } },
    { start: { x: 0.0025, y: 0 }, end: { x: 0.0025, y: 0.005 } },
  )
  expect(intersection).not.toBeNull()
  expect(intersection!.x).toBeCloseTo(0.0025, 8)
  expect(intersection!.y).toBeCloseTo(0.0025, 8)
})

test("lineIntersectsRectangle detects segments crossing small rectangles", () => {
  const hitsSmallRect = lineIntersectsRectangle(
    { x: -0.005, y: 0.0025 },
    { x: 0.01, y: 0.0025 },
    { cellId: "small", x: 0, y: 0, width: 0.005, height: 0.005 },
  )
  expect(hitsSmallRect).toBe(true)
})
