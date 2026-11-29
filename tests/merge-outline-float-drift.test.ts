import { expect, test } from "bun:test"
import { calculateCellBoundaries } from "../lib/calculateCellBoundaries"

test("calculateCellBoundaries merges collinear midlines separated by IEEE-754 ULP drift", () => {
  const lines = calculateCellBoundaries([
    { x: 0, y: 0, width: 1, height: 0.1 },
    { x: 0, y: 0.2, width: 1, height: 0.8 },
    { x: 2, y: 0, width: 1, height: 0.05 },
    { x: 2, y: 0.25, width: 1, height: 0.75 },
  ])

  expect(lines).toHaveLength(2)
  const horizontal = lines.find(
    (line) => Math.abs(line.start.y - line.end.y) < 1e-9,
  )
  const vertical = lines.find(
    (line) => Math.abs(line.start.x - line.end.x) < 1e-9,
  )
  expect(horizontal?.start.x).toBeCloseTo(0, 9)
  expect(horizontal?.end.x).toBeCloseTo(3, 9)
  expect(horizontal?.start.y).toBeCloseTo(0.15, 9)
  expect(vertical?.start.x).toBeCloseTo(1.5, 9)
  expect(vertical?.start.y).toBeCloseTo(0, 9)
  expect(vertical?.end.y).toBeCloseTo(1, 9)
})
