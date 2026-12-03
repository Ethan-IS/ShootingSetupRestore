// Render meshes for the tabletop scene and its virtual equipment.
export type Color = readonly [number, number, number]

export class StudioMesh {
  private mesh = new MeshBuilder([
    {name: "position", components: 3},
    {name: "normal", components: 3, normalized: true},
    {name: "color", components: 4},
  ])

  constructor() {
    this.mesh.topology = MeshTopology.Triangles
    this.mesh.indexType = MeshIndexType.UInt16
  }

  private face(points: vec3[], color: Color, shade = 1): void {
    const normal = points[1].sub(points[0]).cross(points[2].sub(points[0])).normalize()
    const first = this.mesh.getVerticesCount()
    const vertices: number[] = []
    for (const p of points) {
      vertices.push(p.x, p.y, p.z, normal.x, normal.y, normal.z,
        color[0] * shade, color[1] * shade, color[2] * shade, 1)
    }
    this.mesh.appendVerticesInterleaved(vertices)
    this.mesh.appendIndices(points.length === 4
      ? [first, first + 1, first + 2, first, first + 2, first + 3]
      : [first, first + 1, first + 2])
  }

  box(center: vec3, size: vec3, color: Color): void {
    const low = center.sub(size.uniformScale(0.5))
    const high = center.add(size.uniformScale(0.5))
    const front = [
      new vec3(low.x, low.y, high.z), new vec3(high.x, low.y, high.z),
      new vec3(high.x, high.y, high.z), new vec3(low.x, high.y, high.z),
    ]
    const back = front.map((p) => new vec3(p.x, p.y, low.z))
    this.face(front, color, 0.90)
    this.face([front[1], back[1], back[2], front[2]], color, 0.74)
    this.face([back[1], back[0], back[3], back[2]], color, 0.84)
    this.face([back[0], front[0], front[3], back[3]], color, 0.81)
    this.face([front[3], front[2], back[2], back[3]], color)
    this.face([back[0], back[1], front[1], front[0]], color, 0.67)
  }

  frustum(start: vec3, end: vec3, startRadius: number, endRadius: number, color: Color, segments = 16): void {
    const axis = end.sub(start).normalize()
    const reference = Math.abs(axis.y) > 0.8 ? vec3.forward() : vec3.up()
    const u = axis.cross(reference).normalize()
    const v = axis.cross(u)
    const ring = (i: number) => {
      const angle = 2 * Math.PI * i / segments
      return u.uniformScale(Math.cos(angle)).add(v.uniformScale(Math.sin(angle)))
    }
    for (let i = 0; i < segments; i++) {
      const a = ring(i)
      const b = ring(i + 1)
      const lowA = start.add(a.uniformScale(startRadius))
      const lowB = start.add(b.uniformScale(startRadius))
      const highA = end.add(a.uniformScale(endRadius))
      const highB = end.add(b.uniformScale(endRadius))
      this.face([lowA, lowB, highB, highA], color, 0.8 + 0.2 * Math.max(a.y, a.z, 0))
      this.face([start, lowB, lowA], color, 0.7)
      this.face([end, highA, highB], color)
    }
  }

  ring(radius: number, width: number, color: Color): void {
    const segments = 32
    for (let i = 0; i < segments; i++) {
      const point = (step: number, r: number) => {
        const angle = 2 * Math.PI * step / segments
        return new vec3(r * Math.cos(angle), 0.16, r * Math.sin(angle))
      }
      this.face([point(i, radius), point(i, radius - width),
        point(i + 1, radius - width), point(i + 1, radius)], color)
    }
  }

  arrow(color: Color): void {
    this.face([new vec3(-1.45, 0.16, -5.2), new vec3(1.45, 0.16, -5.2), new vec3(0, 0.16, -8.0)], color)
  }

  attach(object: SceneObject, material: Material): void {
    const visual = object.createComponent("Component.RenderMeshVisual")
    visual.mesh = this.mesh.getMesh()
    visual.mainMaterial = material
    this.mesh.updateMesh()
  }
}

export function buildTable(root: SceneObject, material: Material): void {
  const mesh = new StudioMesh()
  mesh.box(new vec3(0, -1, 0), new vec3(75, 2, 60), [0.19, 0.28, 0.37])
  mesh.box(new vec3(0, -2.55, 0), new vec3(74, 1.1, 59), [0.31, 0.46, 0.54])
  mesh.box(new vec3(0, 0.01, -7.5), new vec3(64, 0.02, 36), [0.21, 0.33, 0.41])
  for (const x of [-32, 32]) {
    for (const z of [-25, 25]) {
      mesh.box(new vec3(x, -16, z), new vec3(2.3, 27, 2.3), [0.16, 0.24, 0.31])
    }
  }
  mesh.attach(root, material)
}

export function buildProduct(root: SceneObject, material: Material): void {
  const mesh = new StudioMesh()
  mesh.box(new vec3(0, 6, 0), new vec3(10.4, 12, 7.6), [0.98, 0.46, 0.23])
  mesh.box(new vec3(0, 7.1, 3.84), new vec3(8.1, 6.8, 0.09), [0.99, 0.90, 0.70])
  mesh.box(new vec3(0, 8.3, 3.92), new vec3(3.9, 1.6, 0.08), [0.72, 0.27, 0.18])
  mesh.box(new vec3(0, 6.2, 3.92), new vec3(4.7, 0.32, 0.08), [0.69, 0.39, 0.24])
  mesh.box(new vec3(0, 5.5, 3.92), new vec3(3.1, 0.30, 0.08), [0.69, 0.39, 0.24])
  mesh.attach(root, material)
}

export function buildLamp(root: SceneObject, material: Material): void {
  const mesh = new StudioMesh()
  const body: Color = [0.25, 0.66, 0.64]
  mesh.frustum(new vec3(0, 0, 0), new vec3(0, 1.25, 0), 5.2, 4.7, body)
  mesh.frustum(new vec3(0.9, 1.15, -0.6), new vec3(0.9, 12.15, -0.6), 0.68, 0.53, body)
  mesh.frustum(new vec3(0.9, 12.15, -0.6), new vec3(-1.5, 13.2, -0.12), 0.55, 0.65, body)
  const back = new vec3(-1.15, 13.2, -0.15)
  const front = new vec3(-5.05, 10.9, 2.15)
  const axis = front.sub(back).normalize()
  mesh.frustum(back, front, 1.7, 3.65, body, 20)
  mesh.frustum(front, front.add(axis.uniformScale(0.30)), 3.65, 3.65, [0.55, 0.83, 0.79], 20)
  mesh.frustum(front.add(axis.uniformScale(0.31)), front.add(axis.uniformScale(0.37)),
    3.22, 3.22, [1, 0.90, 0.57], 20)
  mesh.attach(root, material)
}

export function buildCameraRig(root: SceneObject, material: Material): void {
  const mesh = new StudioMesh()
  const frame: Color = [0.42, 0.48, 0.63]
  const casing: Color = [0.57, 0.64, 0.77]
  const band: Color = [0.69, 0.62, 0.98]
  const glass: Color = [0.35, 0.75, 0.85]
  const head = new vec3(0, 7.3, 0)
  for (const foot of [new vec3(-4.5, 0.35, 2.4), new vec3(4.5, 0.35, 2.4), new vec3(0, 0.35, -4.4)]) {
    mesh.frustum(foot, head, 0.47, 0.37, frame, 8)
    mesh.box(new vec3(foot.x, 0.16, foot.z), new vec3(1.15, 0.32, 1.15), casing)
  }
  mesh.box(new vec3(0, 7.4, 0), new vec3(4.1, 0.8, 2.6), frame)
  mesh.box(new vec3(0, 10.1, 0), new vec3(8.5, 4.8, 3.6), casing)
  mesh.box(new vec3(2.3, 12.65, 0.45), new vec3(1.55, 0.45, 1.23), band)
  mesh.box(new vec3(0, 10.05, 1.84), new vec3(6.1, 3.5, 0.12), frame)
  mesh.box(new vec3(0, 10.05, 1.92), new vec3(4.9, 2.7, 0.09), [0.31, 0.51, 0.66])
  mesh.box(new vec3(0, 10.03, 1.98), new vec3(2.1, 0.12, 0.07), [0.77, 0.93, 1])
  mesh.frustum(new vec3(0, 10.15, -1.8), new vec3(0, 9.8, -4.5), 2.34, 2.07, frame, 20)
  mesh.frustum(new vec3(0, 9.8, -4.5), new vec3(0, 9.74, -4.82), 2.07, 2.07, band, 20)
  mesh.frustum(new vec3(0, 9.74, -4.82), new vec3(0, 9.7, -4.89), 1.64, 1.64, glass, 20)
  mesh.attach(root, material)
}
