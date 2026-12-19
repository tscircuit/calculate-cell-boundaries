import { expect, test } from "bun:test"
import { calculateCellBoundaries } from "../lib"

test("preferred margin preserves separated inputs and never shrinks actual content", () => {
  const cells = [
    { minX: 0, minY: 0, maxX: 2, maxY: 2 },
    { minX: 6, minY: 0, maxX: 8, maxY: 2 },
  ]
  expect(calculateCellBoundaries(cells)).toEqual(
    calculateCellBoundaries(cells, { cellMargin: 0 }),
  )
  expect(calculateCellBoundaries(cells, { cellMargin: 1 })).toEqual([
    { start: { x: 4, y: -1 }, end: { x: 4, y: 3 } },
  ])
  const overlapping = [cells[0]!, { minX: 1, minY: 0, maxX: 3, maxY: 2 }]
  expect(calculateCellBoundaries(overlapping, { cellMargin: 1 })).toEqual([])
  expect(calculateCellBoundaries([], { cellMargin: 1 })).toEqual([])
  expect(calculateCellBoundaries([cells[0]!], { cellMargin: 1 })).toEqual([])
  expect(() => calculateCellBoundaries(cells, { cellMargin: -1 })).toThrow()
  expect(() =>
    calculateCellBoundaries(cells, { cellMargin: Infinity }),
  ).toThrow()
})

test("preferred margin relaxes when any subset of originally separated cells would collide", () => {
  const cells = [
    { minX: 0, minY: 0, maxX: 2, maxY: 2 },
    { minX: 3, minY: 0, maxX: 5, maxY: 2 },
    { minX: 10, minY: 0, maxX: 12, maxY: 2 },
  ]
  const lines = calculateCellBoundaries(cells, { cellMargin: 1 })
  expect(lines).toEqual([
    { start: { x: 2.5, y: 0 }, end: { x: 2.5, y: 2 } },
    { start: { x: 7.5, y: 0 }, end: { x: 7.5, y: 2 } },
  ])
})

test("preferred margin still expands separated groups when some cells already overlapped", () => {
  const cells = [
    { minX: 0, minY: 0, maxX: 2, maxY: 2 },
    { minX: 1, minY: 0, maxX: 3, maxY: 2 },
    { minX: 8, minY: 0, maxX: 10, maxY: 2 },
  ]
  const lines = calculateCellBoundaries(cells, { cellMargin: 1 })
  expect(lines).toEqual([{ start: { x: 5.5, y: -1 }, end: { x: 5.5, y: 3 } }])
})
