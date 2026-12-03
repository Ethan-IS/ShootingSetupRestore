// The saved and live renders share a lens configuration and track separate equipment layouts.
import {createChildSceneObjectWithParentLayer as child} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {Gear} from "./RestoreReference"
import {label, Phase, positioned, SECONDARY, WHITE} from "./RestoreControls"

const FRAME_PIXELS = new vec2(320, 200)
const FRAME_WIDTH_CM = 18
const FRAME_ASPECT = FRAME_PIXELS.x / FRAME_PIXELS.y
const LENS_OFFSET_IN_RIG = new vec3(0, 9.7, -4.9)
const LENS_ROTATION_IN_RIG = quat.fromEulerAngles(-0.16, 0, 0)

interface FramingEquipment {
  name: Gear
  root: SceneObject
  target: SceneObject
}

function createShotCamera(object: SceneObject, layer: LayerSet): Camera {
  const target = global.scene.createRenderTargetTexture()
  const output = target.control as RenderTargetProvider
  output.useScreenResolution = false
  output.resolution = FRAME_PIXELS
  output.clearColorOption = ClearColorOption.CustomColor
  output.clearColor = new vec4(0.10, 0.15, 0.21, 1)
  output.clearDepthEnabled = true

  const camera = object.createComponent("Component.Camera")
  camera.devicePropertyUsage = Camera.DeviceProperty.None
  camera.type = Camera.Type.Perspective
  camera.fov = 1.04
  camera.aspect = FRAME_ASPECT
  camera.near = 1
  camera.far = 150
  camera.renderLayer = layer
  camera.renderOrder = -1
  camera.renderTarget = target
  return camera
}

function createShotDisplay(object: SceneObject, camera: Camera, template: Material): void {
  const material = template.clone()
  material.mainPass.baseTex = camera.renderTarget
  const halfWidth = FRAME_WIDTH_CM / 2
  const halfHeight = halfWidth / FRAME_ASPECT
  const mesh = new MeshBuilder([
    {name: "position", components: 3},
    {name: "texture0", components: 2},
  ])
  mesh.topology = MeshTopology.Triangles
  mesh.indexType = MeshIndexType.UInt16
  mesh.appendVerticesInterleaved([
    -halfWidth, -halfHeight, 0, 0, 0,
    halfWidth, -halfHeight, 0, 1, 0,
    halfWidth, halfHeight, 0, 1, 1,
    -halfWidth, halfHeight, 0, 0, 1,
  ])
  mesh.appendIndices([0, 1, 2, 0, 2, 3])

  const visual = object.createComponent("Component.RenderMeshVisual")
  visual.mesh = mesh.getMesh()
  visual.mainMaterial = material
  mesh.updateMesh()
}

function mirrorLens(camera: Camera, rig: SceneObject): void {
  const rigTransform = rig.getTransform()
  const cameraTransform = camera.getTransform()
  cameraTransform.setWorldPosition(rigTransform.getWorldTransform().multiplyPoint(LENS_OFFSET_IN_RIG))
  cameraTransform.setWorldRotation(rigTransform.getWorldRotation().multiply(LENS_ROTATION_IN_RIG))
}

function makeFrame(parent: SceneObject, name: string, x: number, camera: Camera, material: Material): SceneObject {
  const card = positioned(parent, name + " Shot", new vec3(x, 0, 0))
  createShotDisplay(positioned(card, name + " Frame", new vec3(0, -1, 0)), camera, material)
  label(positioned(card, name + " Frame Label", new vec3(0, 6.1, 0.1)), name, 49, 18, SECONDARY, 600)
  return card
}

export class FramingComparison {
  private readonly root: SceneObject
  private readonly referenceCamera: Camera
  private readonly currentCamera: Camera
  private readonly referenceCard: SceneObject
  private readonly currentCard: SceneObject
  private readonly rig: FramingEquipment
  private readonly standIns: Array<{object: SceneObject, target: SceneObject}> = []

  constructor(studio: SceneObject, table: SceneObject, equipment: readonly FramingEquipment[], material: Material) {
    this.root = child("Framing Comparison", studio)
    const referenceLayer = LayerSet.makeUnique()
    const currentLayer = LayerSet.makeUnique()
    table.layer = table.layer.union(referenceLayer).union(currentLayer)
    const rig = equipment.find(item => item.name === "Camera")
    if (!rig) throw new Error("Missing shooting camera")
    this.rig = rig

    for (const item of equipment) {
      if (item.name === "Camera") continue
      const object = child("Reference " + item.name, this.root)
      object.layer = referenceLayer
      const visual = item.root.getComponent("Component.RenderMeshVisual")
      const copy = object.createComponent("Component.RenderMeshVisual")
      copy.mesh = visual.mesh
      copy.mainMaterial = visual.mainMaterial
      this.standIns.push({object, target: item.target})
      item.root.layer = item.root.layer.union(currentLayer)
    }

    this.referenceCamera = createShotCamera(child("Reference Shot Camera", this.root), referenceLayer)
    this.currentCamera = createShotCamera(child("Current Shot Camera", this.root), currentLayer)
    const panel = positioned(this.root, "Shot Displays", new vec3(0, 25, -13))
    this.referenceCard = makeFrame(panel, "Reference", -10, this.referenceCamera, material)
    this.currentCard = makeFrame(panel, "Current", 10, this.currentCamera, material)
    label(positioned(panel, "Virtual Camera Label", new vec3(0, -8.4, 0.1)), "Virtual camera", 51, 39, WHITE, 700)
  }

  updateReference(): void {
    for (const {object, target} of this.standIns) {
      const source = target.getTransform()
      const pose = object.getTransform()
      pose.setWorldPosition(source.getWorldPosition())
      pose.setWorldRotation(source.getWorldRotation())
    }
    mirrorLens(this.referenceCamera, this.rig.target)
  }

  updateCurrent(): void {
    mirrorLens(this.currentCamera, this.rig.root)
  }

  display(phase: Phase): void {
    this.root.enabled = phase !== "idle"
    const comparing = phase !== "compose"
    this.referenceCamera.enabled = comparing
    this.referenceCard.enabled = comparing
    this.currentCard.getTransform().setLocalPosition(new vec3(comparing ? 10 : 0, 0, 0))
  }
}
