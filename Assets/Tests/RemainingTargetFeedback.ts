import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {CAMERA, expectPosition, expectRotation, LIGHT, position, PRODUCT, RestorePreviewInteractor, rotation, textOn, visible} from "./RestorePreviewInteractor"

@component
export class RemainingTargetFeedback extends Scenario {
  async run(): Promise<void> {
    const hand = new RestorePreviewInteractor()
    const lampOrientation = rotation(LIGHT.object)
    await hand.pinch("Start restore")
    await hand.place(PRODUCT, position(PRODUCT.guide))

    expect(visible("Product Confirmation")).toBe(true)
    expect(visible("Product Pending Outline")).toBe(false)
    expect(visible("Product Matched Outline")).toBe(true)
    expect(visible("Light Pending Outline")).toBe(true)
    expect(textOn("Remaining Targets")).toBe("2 targets remaining")
    expect(visible("Ready to reshoot")).toBe(false)
    await sleep(1600)
    expect(visible("Product Confirmation")).toBe(false)

    const lightTarget = position(LIGHT.guide)
    await hand.place(LIGHT, lightTarget)
    expectPosition(LIGHT.object, lightTarget)
    expectRotation(LIGHT.object, lampOrientation)
    expect(visible("Light Confirmation")).toBe(true)
    expect(visible("Camera Pending Outline")).toBe(true)
    expect(textOn("Remaining Targets")).toBe("1 target remaining")
    expect(visible("Ready to reshoot")).toBe(false)

    await hand.place(CAMERA, position(CAMERA.guide))
    expect(visible("Restore Progress")).toBe(false)
    expect(visible("Ready to reshoot")).toBe(true)
    expect(textOn("Ready to reshoot")).toBe("Ready to reshoot")
    expect(visible("Reset setup")).toBe(true)
    print("AC-003: The camera remained pending after the product and light matched. Ready appeared after the camera matched.")
  }
}
