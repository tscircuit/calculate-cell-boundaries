import { expect, test } from "bun:test"
import { lineIntersectsRectangle } from "../lib/solvers/BuildGridSolver/geometry"
import { lineIntersection } from "../lib/solvers/ComputeIntersectionsSolver/lineIntersection"
import {
  candidateIsValid,
  connectedComponentCount,
  mergeAlignedSegments,
} from "../lib/solvers/ReduceBoundaryLinesSolver/geometry"

test("mergeAlignedSegments does not mutate caller input segment endpoints", () => {
  const segA = { start: { x: 0, y: 0 }, end: { x: 2, y: 0 } }
  const segB = { start: { x: 1, y: 0 }, end: { x: 4, y: 0 } }
  const segV1 = { start: { x: 5, y: 0 }, end: { x: 5, y: 2 } }
  const segV2 = { start: { x: 5, y: 1 }, end: { x: 5, y: 6 } }

  const merged = mergeAlignedSegments([segA, segB, segV1, segV2])

  expect(segA.end).toEqual({ x: 2, y: 0 })
  expect(segV1.end).toEqual({ x: 5, y: 2 })
  expect(merged).toEqual([
    { start: { x: 0, y: 0 }, end: { x: 4, y: 0 } },
    { start: { x: 5, y: 0 }, end: { x: 5, y: 6 } },
  ])
})

test("candidateIsValid allows vertical segment touching a cell bottom edge without entering interior", () => {
  const cell = { minX: 0, maxX: 4, minY: 2, maxY: 6 }
  const touchingVertical = { start: { x: 2, y: 0 }, end: { x: 2, y: 2 } }
  const touchingHorizontal = { start: { x: -2, y: 4 }, end: { x: 0, y: 4 } }

  expect(candidateIsValid([touchingHorizontal], [cell])).toBe(true)
  expect(candidateIsValid([touchingVertical], [cell])).toBe(true)
})

test("connectedComponentCount treats overlapping collinear segments as one component", () => {
  const count = connectedComponentCount([
    { start: { x: 0, y: 0 }, end: { x: 2, y: 0 } },
    { start: { x: 1, y: 0 }, end: { x: 3, y: 0 } },
  ])
  expect(count).toBe(1)
})

test("lineIntersection and lineIntersectsRectangle handle small-scale segments accurately", () => {
  const intersection = lineIntersection(
    { start: { x: 0, y: 0.0025 }, end: { x: 0.005, y: 0.0025 } },
    { start: { x: 0.0025, y: 0 }, end: { x: 0.0025, y: 0.005 } },
  )
  expect(intersection).not.toBeNull()
  expect(intersection!.x).toBeCloseTo(0.0025, 8)
  expect(intersection!.y).toBeCloseTo(0.0025, 8)

  const hitsSmallRect = lineIntersectsRectangle(
    { x: -0.005, y: 0.0025 },
    { x: 0.01, y: 0.0025 },
    { cellId: "small", x: 0, y: 0, width: 0.005, height: 0.005 },
  )
  expect(hitsSmallRect).toBe(true)
})
