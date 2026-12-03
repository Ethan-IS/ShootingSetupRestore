import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {CAMERA, expectPosition, LIGHT, position, PRODUCT, RestorePreviewInteractor, sceneObject, visible} from "./RestorePreviewInteractor"

@component
export class RestoredCameraFraming extends Scenario {
  async run(): Promise<void> {
    const hand = new RestorePreviewInteractor()
    const referenceCamera = sceneObject("Reference Shot Camera").getComponent("Component.Camera")
    const currentCamera = sceneObject("Current Shot Camera").getComponent("Component.Camera")
    const frameDifference = (object: string, reference: string) => {
      const currentPoint = currentCamera.worldSpaceToScreenSpace(position(object))
      const referencePoint = referenceCamera.worldSpaceToScreenSpace(position(reference))
      return currentPoint.distance(referencePoint)
    }

    expect(visible("Framing Comparison")).toBe(false)
    await hand.pinch("Start restore")
    expect(visible("Framing Comparison")).toBe(true)
    const referencePose = position("Reference Shot Camera")
    expect(position("Current Shot Camera").distance(referencePose), "the camera is displaced").toBeGreaterThan(2)
    expect(frameDifference(PRODUCT.object, "Reference Product"), "initial product displacement").toBeGreaterThan(0.10)

    await hand.place(PRODUCT, position(PRODUCT.guide))
    await hand.place(LIGHT, position(LIGHT.guide))
    expect(frameDifference(PRODUCT.object, "Reference Product"), "gear aligned with the wrong viewpoint").toBeGreaterThan(0.02)
    expect(visible("Ready to reshoot")).toBe(false)

    await hand.place(CAMERA, position(CAMERA.guide), () => {
      expect(frameDifference(PRODUCT.object, "Reference Product"), "the image follows the held camera").toBeLessThan(0.003)
    })
    expectPosition("Reference Shot Camera", referencePose)
    expectPosition("Current Shot Camera", referencePose)
    expect(frameDifference(PRODUCT.object, "Reference Product"), "restored product projection").toBeLessThan(0.001)
    expect(frameDifference(LIGHT.object, "Reference Light"), "restored light projection").toBeLessThan(0.001)
    expect(visible("Ready to reshoot")).toBe(true)
    await hand.pinch("Reset setup")
    expect(visible("Framing Comparison")).toBe(false)
    print("AC-005: The projection stayed different until the camera was restored, then both frames matched.")
  }
}
