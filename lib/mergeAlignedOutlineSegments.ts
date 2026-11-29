import type { Line } from "./types"

const AXIS_ALIGN_TOLERANCE = 1e-9
const SPAN_MERGE_TOLERANCE = 1e-3

export function mergeAlignedOutlineSegments(segments: Line[]): Line[] {
  if (!segments || segments.length === 0) {
    return []
  }

  const horizontalBuckets: { coordinate: number; segments: Line[] }[] = []
  const verticalBuckets: { coordinate: number; segments: Line[] }[] = []

  for (const seg of segments) {
    const dx = Math.abs(seg.start.x - seg.end.x)
    const dy = Math.abs(seg.start.y - seg.end.y)
    if (dx <= AXIS_ALIGN_TOLERANCE && dy <= AXIS_ALIGN_TOLERANCE) continue

    if (dy <= AXIS_ALIGN_TOLERANCE && dy <= dx) {
      const y = (seg.start.y + seg.end.y) / 2
      const minX = Math.min(seg.start.x, seg.end.x)
      const maxX = Math.max(seg.start.x, seg.end.x)
      let bucket: { coordinate: number; segments: Line[] } | undefined
      for (const entry of horizontalBuckets) {
        if (Math.abs(entry.coordinate - y) <= AXIS_ALIGN_TOLERANCE) {
          bucket = entry
          break
        }
      }
      if (!bucket) {
        bucket = { coordinate: y, segments: [] }
        horizontalBuckets.push(bucket)
      }
      bucket.segments.push({
        ...seg,
        start: { x: minX, y: bucket.coordinate },
        end: { x: maxX, y: bucket.coordinate },
      })
    } else if (dx <= AXIS_ALIGN_TOLERANCE) {
      const x = (seg.start.x + seg.end.x) / 2
      const minY = Math.min(seg.start.y, seg.end.y)
      const maxY = Math.max(seg.start.y, seg.end.y)
      let bucket: { coordinate: number; segments: Line[] } | undefined
      for (const entry of verticalBuckets) {
        if (Math.abs(entry.coordinate - x) <= AXIS_ALIGN_TOLERANCE) {
          bucket = entry
          break
        }
      }
      if (!bucket) {
        bucket = { coordinate: x, segments: [] }
        verticalBuckets.push(bucket)
      }
      bucket.segments.push({
        ...seg,
        start: { x: bucket.coordinate, y: minY },
        end: { x: bucket.coordinate, y: maxY },
      })
    }
  }

  const mergedSegments: Line[] = []

  for (const bucket of horizontalBuckets) {
    bucket.segments.sort((a, b) => a.start.x - b.start.x)
    let currentMerged: Line | undefined
    for (const seg of bucket.segments) {
      if (!currentMerged) {
        currentMerged = { ...seg }
        continue
      }
      if (seg.start.x <= currentMerged.end.x + SPAN_MERGE_TOLERANCE) {
        currentMerged.end = {
          x: Math.max(currentMerged.end.x, seg.end.x),
          y: bucket.coordinate,
        }
      } else {
        mergedSegments.push(currentMerged)
        currentMerged = { ...seg }
      }
    }
    if (currentMerged) mergedSegments.push(currentMerged)
  }

  for (const bucket of verticalBuckets) {
    bucket.segments.sort((a, b) => a.start.y - b.start.y)
    let currentMerged: Line | undefined
    for (const seg of bucket.segments) {
      if (!currentMerged) {
        currentMerged = { ...seg }
        continue
      }
      if (seg.start.y <= currentMerged.end.y + SPAN_MERGE_TOLERANCE) {
        currentMerged.end = {
          x: bucket.coordinate,
          y: Math.max(currentMerged.end.y, seg.end.y),
        }
      } else {
        mergedSegments.push(currentMerged)
        currentMerged = { ...seg }
      }
    }
    if (currentMerged) mergedSegments.push(currentMerged)
  }

  return mergedSegments
}
