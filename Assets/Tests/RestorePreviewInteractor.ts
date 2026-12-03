import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractorTriggerType} from "InteractionKit.lspkg/Core/Interactor/Interactor"
import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {awaitEventOnce, findSceneObjectByName, nextFrame} from "Leaf.lspkg/Utils/common/Utils"

export const PRODUCT = {object: "Product Box", handle: "Grab Product", guide: "Product Guide"}
export const LIGHT = {object: "Directional Lamp", handle: "Grab Light", guide: "Light Guide"}
export const CAMERA = {object: "Shooting Camera", handle: "Grab Camera", guide: "Camera Guide"}
type Placement = typeof PRODUCT

export function sceneObject(name: string): SceneObject {
  const object = findSceneObjectByName(name)
  if (!object || isNull(object)) throw new Error("Missing scene object: " + name)
  return object
}

export function position(name: string): vec3 {
  return sceneObject(name).getTransform().getWorldPosition()
}

export function rotation(name: string): quat {
  return sceneObject(name).getTransform().getWorldRotation()
}

export function visible(name: string): boolean {
  return sceneObject(name).isEnabledInHierarchy
}

export function textOn(name: string): string {
  return sceneObject(name).getComponent("Component.Text").text
}

export function expectPosition(name: string, expected: vec3): void {
  expect(position(name).distance(expected), name + " world-position error (cm)").toBeLessThan(0.02)
}

export function expectRotation(name: string, expected: quat): void {
  expect(quat.angleBetween(rotation(name), expected), name + " orientation change (rad)").toBeLessThan(0.01)
}

/** Moves a LEAF targeting ray in world space, with the endpoint held steady before release. */
export class RestorePreviewInteractor extends DefaultLeafInteractor {
  constructor() {
    super("Restore Preview Interactor")
    this.eventTimeoutMs = 3500
  }

  protected async setTarget(target: Interactable): Promise<void> {
    this.overrideInteractable = target
    this.startPoint = position("Camera Object")
    this.endPoint = target.getTransform().getWorldPosition()
  }

  async pinch(name: string): Promise<void> {
    await this.select(this.target(name), async () => {})
  }

  async assertHover(name: string, highlight: string): Promise<void> {
    await this.enterHover(this.target(name))
    try {
      expect(visible(highlight), highlight).toBe(true)
    } finally {
      this.overrideInteractable = undefined
      await nextFrame()
    }
  }

  async place(prop: Placement, destination: vec3, inspectWhileHeld?: () => void): Promise<vec3> {
    const delta = destination.sub(position(prop.object))
    let beforeRelease = position(prop.object)
    await this.select(this.target(prop.handle), async () => {
      const start = this.endPoint
      const steps = 12
      for (let step = 1; step <= steps; step++) {
        this.endPoint = start.add(delta.uniformScale(step / steps))
        await nextFrame()
      }
      await nextFrame()
      beforeRelease = position(prop.object)
      inspectWhileHeld?.()
    })
    return beforeRelease
  }

  private target(name: string): Interactable {
    const object = sceneObject(name)
    const target = object.getComponent(Interactable.getTypeName()) as Interactable
    if (!target || !target.isEnabledInHierarchy) throw new Error("Inactive Interactable: " + name)
    return target
  }

  private async select(target: Interactable, whileHeld: () => Promise<void>): Promise<void> {
    await this.enterHover(target)
    try {
      const started = awaitEventOnce(target.onTriggerStart, {
        timeoutMs: this.eventTimeoutMs,
        description: "pinch start on " + target.sceneObject.name,
      })
      this.setTriggerType(InteractorTriggerType.Select)
      await started
      await nextFrame()
      await whileHeld()
      const ended = awaitEventOnce(target.onTriggerEnd, {
        timeoutMs: this.eventTimeoutMs,
        description: "pinch release on " + target.sceneObject.name,
      })
      this.setTriggerType(InteractorTriggerType.None)
      await ended
    } finally {
      this.setTriggerType(InteractorTriggerType.None)
      this.overrideInteractable = undefined
      await nextFrame()
    }
  }
}
