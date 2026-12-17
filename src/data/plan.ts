// Ground floor plan of Rashidiya Villa, read from Dayana's DWG ("INTERIOR TO SKETCH.dwg").
// Coordinates are metres; x runs right, y runs down from the top of the drawing.
// w: walls and structure, f: furniture and fixtures, t: palms and planting, c: cars.
export type Plan = { meta: { w: number; h: number }; w: number[][]; f: number[][]; t: number[][]; c: number[][] }

let cache: Promise<Plan> | null = null
export function loadPlan() {
  cache ??= fetch('/data/plan.json').then((r) => r.json() as Promise<Plan>)
  return cache
}

export function toPath(lines: number[][]) {
  let d = ''
  for (const a of lines) {
    d += `M${a[0]} ${a[1]}`
    for (let i = 2; i < a.length; i += 2) d += `L${a[i]} ${a[i + 1]}`
  }
  return d
}
