// UI Kit controls and text anchored in front of the workbench. State and actions are supplied by the Lens.
import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {createChildSceneObjectWithParentLayer as child} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"

export const WHITE = new vec4(0.96, 0.99, 1, 1)
export const SECONDARY = new vec4(0.77, 0.87, 0.94, 1)
export const MINT = new vec4(0.54, 1, 0.80, 1)

export type Phase = "idle" | "compose" | "captured" | "restoring" | "ready"

interface Actions {
  trySample(): void
  setReference(): void
  restoreSaved(): void
  saveReference(): void
  moveGear(): void
  reset(): void
}

export function positioned(parent: SceneObject, name: string, position: vec3): SceneObject {
  const object = child(name, parent)
  object.getTransform().setLocalPosition(position)
  return object
}

export function label(object: SceneObject, text: string, size: number, width: number, color: vec4, weight: number): Text {
  const view = object.createComponent("Component.Text")
  view.text = text
  view.depthTest = true
  view.size = size
  view.weight = weight
  view.horizontalAlignment = HorizontalAlignment.Center
  view.verticalAlignment = VerticalAlignment.Center
  view.horizontalOverflow = HorizontalOverflow.Overflow
  view.layoutRect = Rect.create(-width / 2, width / 2, -2.2, 2.2)
  view.textFill.mode = TextFillMode.Solid
  view.textFill.color = color
  return view
}

function button(parent: SceneObject, name: string, title: string, onRelease: () => void, primary = false): SceneObject {
  const object = child(name, parent)
  const control = object.createComponent(Button.getTypeName()) as Button
  control.setVariant({theme: "System3", shape: "Capsule", style: primary ? "Prism" : "Secondary"})
  control.size = new vec3(14.5, 4.6, 1)
  control.initialize()
  const content = addContentToElement(object, {text: title, textSize: 56})
  content.useTextColorOverride = true
  content.textColorOverride = WHITE
  control.onTriggerUp.add(onRelease)
  return object
}

function placeButton(object: SceneObject, x: number): void {
  object.getTransform().setLocalPosition(new vec3(x, -3.2, 0))
}

export class RestoreControls {
  private readonly entry: SceneObject
  private readonly active: SceneObject
  private readonly edit: SceneObject
  private readonly sample: SceneObject
  private readonly resume: SceneObject
  private readonly capture: SceneObject
  private readonly move: SceneObject
  private readonly reset: SceneObject
  private readonly status: SceneObject
  private readonly ready: SceneObject
  private readonly stateText: Text
  private readonly hint: Text
  private lastPress = -1

  constructor(root: SceneObject, actions: Actions) {
    const mount = positioned(root, "Tabletop Controls", new vec3(0, -1.8, 13.8))
    mount.createComponent("Component.Canvas").setSize(new vec2(48, 34))
    this.entry = child("Restore Entry", mount)
    label(positioned(this.entry, "Start Heading", new vec3(0, 2.8, 0.08)),
      "Restore a product shoot", 58, 42, WHITE, 700)
    this.edit = button(this.entry, "Set reference", "Set reference", this.guard(actions.setReference), true)
    this.sample = button(this.entry, "Start restore", "Try sample", this.guard(actions.trySample))
    this.resume = button(this.entry, "Restore saved", "Restore saved", this.guard(actions.restoreSaved))

    this.active = positioned(mount, "Active Restore Controls", new vec3(0, -4.8, 0))
    this.status = child("Restore Progress", this.active)
    this.stateText = label(positioned(this.status, "Remaining Targets", new vec3(0, 4.3, 0.08)), "", 56, 43, WHITE, 700)
    this.hint = label(positioned(this.status, "Placement Hint", new vec3(0, 1.2, 0.08)), "", 43, 43, SECONDARY, 500)
    this.ready = positioned(this.active, "Ready to reshoot", new vec3(0, 2.8, 0.08))
    label(this.ready, "Ready to reshoot", 64, 43, MINT, 700)
    this.capture = button(this.active, "Save reference", "Save reference", this.guard(actions.saveReference), true)
    this.move = button(this.active, "Move gear", "Move gear", this.guard(actions.moveGear), true)
    this.reset = button(this.active, "Reset setup", "Reset setup", this.guard(actions.reset))
    placeButton(this.capture, -8.4)
    placeButton(this.move, 8.4)
  }

  private guard(action: () => void): () => void {
    return () => {
      const now = getTime()
      // Ignore duplicate releases during a panel transition.
      if (now - this.lastPress < 0.45) return
      this.lastPress = now
      action()
    }
  }

  display(phase: Phase, hasReference: boolean, status: string, hint: string): void {
    this.entry.enabled = phase === "idle"
    placeButton(this.edit, -8.4)
    placeButton(this.resume, 8.4)
    this.sample.getTransform().setLocalPosition(hasReference ? new vec3(0, -8.8, 0) : new vec3(8.4, -3.2, 0))
    this.resume.enabled = hasReference
    this.active.enabled = phase !== "idle"
    this.status.enabled = phase !== "ready"
    this.ready.enabled = phase === "ready"
    this.stateText.text = status
    this.setHint(hint)
    this.capture.enabled = phase === "compose"
    this.move.enabled = phase === "captured"
    if (phase === "captured") {
      this.reset.getTransform().setLocalPosition(new vec3(0, -8.8, 0))
    } else {
      placeButton(this.reset, phase === "compose" ? 8.4 : 0)
    }
  }

  setHint(text: string, color = SECONDARY): void {
    if (this.hint.text !== text) {
      this.hint.text = text
      this.hint.textFill.color = color
    }
  }
}
