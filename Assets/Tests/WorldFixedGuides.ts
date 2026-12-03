import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {nextFrame} from "Leaf.lspkg/Utils/common/Utils"
import {CAMERA, expectPosition, LIGHT, position, PRODUCT, RestorePreviewInteractor, sceneObject, visible} from "./RestorePreviewInteractor"

@component
export class WorldFixedGuides extends Scenario {
  async run(): Promise<void> {
    const hand = new RestorePreviewInteractor()
    expect(visible("Start restore")).toBe(true)
    expect(visible(PRODUCT.guide)).toBe(false)
    expect(visible(LIGHT.guide)).toBe(false)
    expect(visible(CAMERA.guide)).toBe(false)
    await hand.pinch("Start restore")

    expect(visible("Product Pending Outline")).toBe(true)
    expect(visible("Light Pending Outline")).toBe(true)
    expect(visible("Camera Pending Outline")).toBe(true)
    expectPosition(PRODUCT.guide, new vec3(-10.7, -32, -103))
    expectPosition(LIGHT.guide, new vec3(10.7, -32, -103))
    expectPosition(CAMERA.guide, new vec3(0, -32, -76.5))
    await hand.assertHover(LIGHT.guide, "Light Highlight Outline")

    const cameraObject = sceneObject("Camera Object")
    const camera = cameraObject.getComponent("Component.Camera")
    const tracking = cameraObject.getComponent("Component.DeviceTracking")
    const trackingWasEnabled = tracking?.enabled
    const transform = cameraObject.getTransform()
    const start = transform.getWorldPosition()
    const sideways = start.add(vec3.right().uniformScale(12))
    const productTarget = position(PRODUCT.guide)
    const lightTarget = position(LIGHT.guide)
    const cameraTarget = position(CAMERA.guide)
    const projection = camera.worldSpaceToScreenSpace(productTarget)

    try {
      if (tracking) tracking.enabled = false
      transform.setWorldPosition(sideways)
      await nextFrame()
      expectPosition("Camera Object", sideways)
      expectPosition(PRODUCT.guide, productTarget)
      expectPosition(LIGHT.guide, lightTarget)
      expectPosition(CAMERA.guide, cameraTarget)
      const movedProjection = camera.worldSpaceToScreenSpace(productTarget)
      expect(Math.abs(projection.x - movedProjection.x), "guide shifts on screen when the viewer moves").toBeGreaterThan(0.03)
      print("AC-001: All three guides stayed fixed during a 12 cm shift of the viewer.")
    } finally {
      transform.setWorldPosition(start)
      if (tracking && trackingWasEnabled !== undefined) tracking.enabled = trackingWasEnabled
    }
  }
}
