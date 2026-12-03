// Owns the compose, capture, and restore workflow and the Interaction Kit grab state.
import {
  Interactable,
  TargetingPriority,
} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {Interactor, TargetingMode} from "InteractionKit.lspkg/Core/Interactor/Interactor"
import {createChildSceneObjectWithParentLayer as child} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {FramingComparison} from "./CameraFraming"
import {label, MINT, Phase, positioned, RestoreControls, SECONDARY} from "./RestoreControls"
import {Gear, onTable, readReference, ReferenceLayout, shiftFromReference, TablePoint, writeReference} from "./RestoreReference"
import {buildCameraRig, buildLamp, buildProduct, buildTable, Color, StudioMesh} from "./StudioGeometry"

const CHECK_SECONDS = 1.5
const TRACE_MIN_DISTANCE_CM = 7
const TRACE_HEIGHT_CM = 0.25
const MATCHED_LABEL = new vec4(0.63, 0.74, 0.75, 1)

interface Guide {
  root: SceneObject
  outline: SceneObject
  softened: SceneObject
  highlight: SceneObject
  snap: SceneObject
  check: SceneObject
  label: Text
  accent: vec4
  target: Interactable
  hovered: boolean
  hideCheck: DelayedCallbackEvent
}

interface Prop {
  name: Gear
  root: SceneObject
  start: vec3
  guide: Guide
  grab: Interactable
  outline: SceneObject
  hovered: boolean
  matched: boolean
}

interface Drag {
  prop: Prop
  interactor: Interactor
  mode: TargetingMode
  grabHeight: number
  offset: vec3
  origin: vec3
}

function host(parent: SceneObject, name: string): SceneObject {
  for (let i = 0; i < parent.getChildrenCount(); i++) {
    const item = parent.getChild(i)
    if (item.name === name) return item
  }
  throw new Error("Missing scene object: " + name)
}

function hitBox(object: SceneObject, size: vec3): Interactable {
  const collider = object.createComponent("Physics.ColliderComponent")
  const shape = Shape.createBoxShape()
  shape.size = size
  collider.shape = shape
  const target = object.createComponent(Interactable.getTypeName()) as Interactable
  target.allowMultipleInteractors = false
  return target
}

function setTablePosition(object: SceneObject, point: TablePoint): void {
  const pose = object.getTransform()
  pose.setLocalPosition(new vec3(point.x, pose.getLocalPosition().y, point.z))
}

@component
export class ShootingSetupRestore extends BaseScriptComponent {
  @input releaseToleranceCm: number = 2

  private phase: Phase = "idle"
  private props: Prop[] = []
  private activeDrag: Drag | null = null
  private material!: Material
  private controls!: RestoreControls
  private framing!: FramingComparison
  private placementTrace!: SceneObject
  private sampleReference!: ReferenceLayout
  private savedReference: ReferenceLayout | null = null

  onAwake(): void {
    const studio = this.getSceneObject()
    this.material = requireAsset("../Materials/Studio Vertex Color.mat") as Material
    const table = host(studio, "Tabletop")
    const product = host(studio, "Product Box")
    const light = host(studio, "Directional Lamp")
    const camera = host(studio, "Shooting Camera")
    buildTable(table, this.material)
    buildProduct(product, this.material)
    buildLamp(light, this.material)
    buildCameraRig(camera, this.material)

    this.props = [
      this.makeProp("Product", product, host(studio, "Product Guide"), new vec3(11.4, 12.4, 8), [0.32, 0.92, 1]),
      this.makeProp("Light", light, host(studio, "Light Guide"), new vec3(13, 16, 11), [1, 0.84, 0.39]),
      this.makeProp("Camera", camera, host(studio, "Camera Guide"), new vec3(9.0, 4.9, 7.2), [0.77, 0.68, 1]),
    ]
    this.placementTrace = this.buildPlacementTrace(studio)
    this.sampleReference = this.readPositions((prop) => prop.guide.root)
    const imageMaterial = requireAsset("../Materials/Framing Preview.mat") as Material
    this.framing = new FramingComparison(studio, table,
      this.props.map(({name, root, guide}) => ({name, root, target: guide.root})), imageMaterial)
    this.controls = new RestoreControls(host(studio, "Restore Controls"), {
      trySample: () => {
        if (this.phase === "idle") this.startRestore(this.sampleReference)
      },
      setReference: () => this.compose(),
      restoreSaved: () => {
        if (this.phase === "idle" && this.savedReference) {
          this.startRestore(this.savedReference, shiftFromReference(this.savedReference))
        }
      },
      saveReference: () => this.captureReference(),
      moveGear: () => {
        if (this.phase === "captured" && this.savedReference) {
          this.startRestore(this.savedReference, shiftFromReference(this.savedReference))
        }
      },
      reset: () => this.reset(),
    })

    this.createEvent("OnStartEvent").bind(() => {
      for (const prop of this.props) this.bindProp(prop)
      this.savedReference = readReference()
      this.applyReference(this.sampleReference)
      this.reset()
    })
  }

  private makeProp(name: Gear, root: SceneObject, guideRoot: SceneObject, size: vec3, color: Color): Prop {
    const handleX = name === "Light" ? -1 : 0
    // Leave the space around the tripod legs clear for the other gear's grab rays.
    const handleHeight = name === "Camera" ? 10.1 : size.y / 2
    const grabHost = positioned(root, "Grab " + name, new vec3(handleX, handleHeight, 0))
    const grab = hitBox(grabHost, size)
    grab.targetingPriority = TargetingPriority.High
    const outline = this.makeOutline(root, name, name + " Grab Outline", [0.78, 0.97, 1], 0.37)

    const accent = new vec4(color[0], color[1], color[2], 1)
    const labelOffset = name === "Camera" ? new vec3(-7.1, 2.1, -0.7)
      : new vec3(name === "Product" ? 1.1 : 0, 2.4, 8.5)
    const guideLabel = label(positioned(guideRoot, name + " Guide Label", labelOffset), name, 56, 15, accent, 700)
    const check = positioned(guideRoot, name + " Confirmation", labelOffset.add(new vec3(0, 3.6, 0)))
    label(check, "✓", 64, 9, MINT, 700)
    const hideCheck = this.createEvent("DelayedCallbackEvent")
    hideCheck.bind(() => { check.enabled = false })
    const target = hitBox(guideRoot, new vec3(name === "Camera" ? 11 : 13.5, 0.6, name === "Light" ? 13.5 : 11))
    const guide: Guide = {
      root: guideRoot,
      outline: this.makeOutline(guideRoot, name, name + " Pending Outline", color, 0.62),
      softened: this.makeOutline(guideRoot, name, name + " Matched Outline", [0.31, 0.47, 0.47], 0.41),
      highlight: this.makeOutline(guideRoot, name, name + " Highlight Outline", [0.83, 0.95, 1], 0.80),
      snap: this.makeOutline(guideRoot, name, name + " Snap Outline", [0.54, 1, 0.80], 0.95),
      check, label: guideLabel, accent, target, hovered: false, hideCheck,
    }
    return {name, root, start: root.getTransform().getLocalPosition(), guide, grab, outline, hovered: false, matched: false}
  }

  private makeOutline(root: SceneObject, prop: Gear, name: string, color: Color, width: number): SceneObject {
    const object = child(name, root)
    const mesh = new StudioMesh()
    if (prop === "Light") {
      mesh.ring(6.7, width, color)
    } else {
      const halfWidth = prop === "Camera" ? 5.3 : 6.4
      for (const z of [-5.3, 5.3]) {
        mesh.box(new vec3(0, 0.13, z), new vec3(halfWidth * 2 + width, 0.20, width), color)
      }
      for (const x of [-halfWidth, halfWidth]) {
        mesh.box(new vec3(x, 0.13, 0), new vec3(width, 0.20, 10.6 - width), color)
      }
      if (prop === "Camera") mesh.arrow(color)
    }
    mesh.attach(object, this.material)
    return object
  }

  private buildPlacementTrace(studio: SceneObject): SceneObject {
    const trace = child("Placement Direction", studio)
    const mesh = new StudioMesh()
    for (const mark of [0.24, 0.40, 0.56, 0.72, 0.88]) {
      mesh.box(new vec3(0, 0, mark), new vec3(0.4, 0.10, 0.08), [0.69, 0.85, 1])
    }
    mesh.attach(trace, this.material)
    trace.enabled = false
    return trace
  }

  private showPlacementTrace(prop: Prop, distance: number): void {
    this.placementTrace.enabled = distance >= TRACE_MIN_DISTANCE_CM
    if (!this.placementTrace.enabled) return
    const start = prop.root.getTransform().getLocalPosition()
    const delta = prop.guide.root.getTransform().getLocalPosition().sub(start)
    const trace = this.placementTrace.getTransform()
    trace.setLocalPosition(new vec3(start.x, start.y + TRACE_HEIGHT_CM, start.z))
    trace.setLocalRotation(quat.fromEulerAngles(0, Math.atan2(delta.x, delta.z), 0))
    trace.setLocalScale(new vec3(1, 1, distance))
  }

  private bindProp(prop: Prop): void {
    prop.grab.onHoverEnter.add(() => { prop.hovered = true; this.refreshProp(prop) })
    prop.grab.onHoverExit.add(() => { prop.hovered = false; this.refreshProp(prop) })
    prop.guide.target.onHoverEnter.add(() => { prop.guide.hovered = true; this.refreshProp(prop) })
    prop.guide.target.onHoverExit.add(() => { prop.guide.hovered = false; this.refreshProp(prop) })

    prop.grab.onTriggerStart.add(({interactor}) => {
      if (!this.movable(prop) || this.activeDrag) return
      const mode = interactor.activeTargetingMode
      const grabHeight = interactor.targetHitPosition?.y ?? prop.grab.sceneObject.getTransform().getWorldPosition().y
      const grabPoint = this.pointOnTable(interactor, mode, grabHeight)
      if (!grabPoint) return
      const origin = prop.root.getTransform().getLocalPosition()
      this.activeDrag = {prop, interactor, mode, grabHeight, offset: origin.sub(grabPoint), origin}
      this.refreshProp(prop)
    })
    prop.grab.onTriggerUpdate.add(({interactor}) => {
      const drag = this.activeDrag
      if (!drag || drag.prop !== prop || drag.interactor !== interactor) return
      const point = this.pointOnTable(interactor, drag.mode, drag.grabHeight)
      if (!point) return
      setTablePosition(prop.root, onTable(prop.name, point.add(drag.offset)))
      if (prop.name === "Camera") this.framing.updateCurrent()
      this.refreshProp(prop)
    })
    const release = ({interactor}: {interactor: Interactor}) => this.finishDrag(prop, interactor, false)
    prop.grab.onTriggerEnd.add(release)
    prop.grab.onTriggerEndOutside.add(release)
    prop.grab.onTriggerCanceled.add(({interactor}) => this.finishDrag(prop, interactor, true))
  }

  private pointOnTable(interactor: Interactor, mode: TargetingMode, height: number): vec3 | null {
    let point = interactor.endPoint
    // Far-field pinches project onto the plane at the initial grab height.
    if ((mode & TargetingMode.Indirect) !== 0) {
      const origin = interactor.startPoint
      const ray = interactor.direction
      if (!origin || !ray || Math.abs(ray.y) < 0.001) return null
      const distance = (height - origin.y) / ray.y
      if (distance < 0) return null
      point = origin.add(ray.uniformScale(distance))
    }
    return point ? this.getSceneObject().getTransform().getInvertedWorldTransform().multiplyPoint(point) : null
  }

  private finishDrag(prop: Prop, interactor: Interactor, canceled: boolean): void {
    const drag = this.activeDrag
    if (!drag || drag.prop !== prop || drag.interactor !== interactor) return
    this.activeDrag = null
    const transform = prop.root.getTransform()
    let missed: Prop | undefined
    if (canceled) {
      transform.setLocalPosition(drag.origin)
    } else if (this.phase === "restoring") {
      if (this.distanceToGuide(prop) <= this.releaseToleranceCm) {
        transform.setLocalPosition(prop.guide.root.getTransform().getLocalPosition())
        prop.matched = true
        prop.guide.check.enabled = true
        prop.guide.hideCheck.reset(CHECK_SECONDS)
        if (this.props.every((item) => item.matched)) this.phase = "ready"
      } else {
        missed = prop
      }
    }
    this.refreshState(missed)
  }

  private readPositions(object: (prop: Prop) => SceneObject): ReferenceLayout {
    const points = {} as Record<Gear, TablePoint>
    for (const prop of this.props) {
      const {x, z} = object(prop).getTransform().getLocalPosition()
      points[prop.name] = {x, z}
    }
    return points
  }

  private compose(): void {
    if (this.phase !== "idle") return
    const layout = this.savedReference ?? this.sampleReference
    this.phase = "compose"
    for (const prop of this.props) setTablePosition(prop.root, layout[prop.name])
    this.refreshState()
  }

  private captureReference(): void {
    if (this.phase !== "compose") return
    if (this.activeDrag) {
      this.controls.setHint("Release the gear to save")
      return
    }
    const reference = this.readPositions((prop) => prop.root)
    this.savedReference = reference
    writeReference(reference)
    this.applyReference(reference)
    this.phase = "captured"
    this.refreshState()
  }

  private applyReference(reference: ReferenceLayout): void {
    for (const prop of this.props) setTablePosition(prop.guide.root, reference[prop.name])
    this.framing.updateReference()
  }

  private startRestore(reference: ReferenceLayout, displaced?: ReferenceLayout): void {
    this.phase = "restoring"
    this.applyReference(reference)
    for (const prop of this.props) setTablePosition(prop.root, displaced ? displaced[prop.name] : prop.start)
    this.refreshState()
  }

  private distanceToGuide(prop: Prop): number {
    const current = prop.root.getTransform().getLocalPosition()
    const target = prop.guide.root.getTransform().getLocalPosition()
    return current.distance(target)
  }

  private distanceHint(prop: Prop, distance: number): string {
    const displayed = distance.toFixed(1)
    const qualifier = Number(displayed) <= this.releaseToleranceCm ? "just over " : ""
    return prop.name + " · " + qualifier + displayed + " cm to guide"
  }

  private movable(prop: Prop): boolean {
    return this.phase === "compose" || (this.phase === "restoring" && !prop.matched)
  }

  private refreshProp(prop: Prop): void {
    const guide = prop.guide
    const pending = this.phase === "restoring" && !prop.matched
    const dragging = pending && this.activeDrag?.prop === prop
    const distance = dragging ? this.distanceToGuide(prop) : 0
    const canSnap = dragging && distance <= this.releaseToleranceCm
    const highlighted = pending && !dragging && guide.hovered
    guide.outline.enabled = pending && !highlighted && !canSnap
    guide.highlight.enabled = highlighted
    guide.snap.enabled = canSnap
    guide.softened.enabled = prop.matched
    prop.outline.enabled = this.movable(prop) && (prop.hovered || this.activeDrag?.prop === prop)

    if (dragging) {
      this.showPlacementTrace(prop, distance)
      this.controls.setHint(canSnap ? "Release to align " + prop.name : this.distanceHint(prop, distance),
        canSnap ? MINT : SECONDARY)
    }
  }

  private refreshState(missed?: Prop): void {
    let status = ""
    let hint = ""
    if (this.phase === "compose") {
      status = "Compose your reference"
      hint = "Move the gear and check the camera view"
    } else if (this.phase === "captured") {
      status = "Reference saved"
      hint = "Move the gear to try restoring this shot"
    } else if (this.phase === "restoring") {
      const remaining = this.props.filter((prop) => !prop.matched)
      status = remaining.length === 1 ? "1 target remaining" : remaining.length + " targets remaining"
      hint = remaining.length === 1 ? "Drag the " + remaining[0].name.toLowerCase() + " to its guide"
        : "Pinch and drag each item to its guide"
      if (missed) hint = this.distanceHint(missed, this.distanceToGuide(missed))
    }
    this.controls.display(this.phase, this.savedReference !== null, status, hint)
    this.placementTrace.enabled = false
    this.framing.display(this.phase)
    this.framing.updateCurrent()

    for (const prop of this.props) {
      prop.grab.enabled = this.movable(prop)
      prop.guide.root.enabled = this.phase === "restoring" || this.phase === "ready"
      prop.guide.target.enabled = this.phase === "restoring" && !prop.matched
      prop.guide.label.textFill.color = prop.matched ? MATCHED_LABEL : prop.guide.accent
      this.refreshProp(prop)
    }
  }

  private reset(): void {
    this.phase = "idle"
    this.activeDrag = null
    for (const prop of this.props) {
      prop.root.getTransform().setLocalPosition(prop.start)
      prop.matched = false
      prop.hovered = false
      prop.guide.hovered = false
      prop.guide.hideCheck.cancel()
      prop.guide.check.enabled = false
    }
    this.refreshState()
  }
}
