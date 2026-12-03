// Captured layouts store only tabletop coordinates. All placements share the scene's authored height and orientation.
export const REFERENCE_STORAGE_KEY = "shooting-setup-restore.reference"

export const GEAR = ["Product", "Light", "Camera"] as const
export type Gear = typeof GEAR[number]
export type TablePoint = Readonly<{x: number, z: number}>
export type ReferenceLayout = Readonly<Record<Gear, TablePoint>>

interface Bounds {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

const SHOOTING_AREA: Bounds = {minX: -30.5, maxX: 30.5, minZ: -18, maxZ: 7.5}
const CAMERA_LANE: Bounds = {minX: -12, maxX: 12, minZ: 14.5, maxZ: 24.5}
const BOUNDS: Record<Gear, Bounds> = {Product: SHOOTING_AREA, Light: SHOOTING_AREA, Camera: CAMERA_LANE}
const VERSION = 1

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function onTable(gear: Gear, point: TablePoint): TablePoint {
  const bounds = BOUNDS[gear]
  return {x: clamp(point.x, bounds.minX, bounds.maxX), z: clamp(point.z, bounds.minZ, bounds.maxZ)}
}

export function shiftFromReference(reference: ReferenceLayout): ReferenceLayout {
  return {
    Product: shift("Product", reference.Product, -11, -4),
    Light: shift("Light", reference.Light, 11, -4),
    Camera: shift("Camera", reference.Camera, 8, -5),
  }
}

function shift(gear: Gear, point: TablePoint, x: number, z: number): TablePoint {
  const bounds = BOUNDS[gear]
  return {
    x: shiftInRange(point.x, x, bounds.minX, bounds.maxX),
    z: shiftInRange(point.z, z, bounds.minZ, bounds.maxZ),
  }
}

function shiftInRange(value: number, offset: number, min: number, max: number): number {
  const proposed = value + offset
  return proposed >= min && proposed <= max ? proposed : value - offset
}

function isTablePoint(gear: Gear, input: unknown): input is TablePoint {
  if (!input || typeof input !== "object" || !("x" in input) || !("z" in input)) return false
  const {x, z} = input as TablePoint
  const bounds = BOUNDS[gear]
  return Number.isFinite(x) && Number.isFinite(z)
    && x >= bounds.minX && x <= bounds.maxX && z >= bounds.minZ && z <= bounds.maxZ
}

export function readReference(): ReferenceLayout | null {
  try {
    const raw = global.persistentStorageSystem?.store?.getString(REFERENCE_STORAGE_KEY)
    if (!raw) return null
    const stored = JSON.parse(raw) as {version: number, layout?: Partial<ReferenceLayout>}
    const layout = stored?.layout
    if (stored?.version !== VERSION || !layout) return null
    const {Product, Light, Camera} = layout
    if (!isTablePoint("Product", Product) || !isTablePoint("Light", Light) || !isTablePoint("Camera", Camera)) return null
    return {Product, Light, Camera}
  } catch {
    return null
  }
}

export function writeReference(layout: ReferenceLayout): boolean {
  try {
    const store = global.persistentStorageSystem?.store
    if (!store) return false
    store.putString(REFERENCE_STORAGE_KEY, JSON.stringify({version: VERSION, layout}))
    return true
  } catch {
    return false
  }
}
