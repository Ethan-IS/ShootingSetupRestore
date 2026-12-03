import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {CAMERA, expectPosition, expectRotation, LIGHT, position, PRODUCT, RestorePreviewInteractor, rotation, textOn, visible} from "./RestorePreviewInteractor"

@component
export class ResetAndRepeat extends Scenario {
  async run(): Promise<void> {
    const hand = new RestorePreviewInteractor()
    const initials = [PRODUCT, LIGHT, CAMERA].map((gear) => ({
      gear, start: position(gear.object), orientation: rotation(gear.object), target: position(gear.guide),
    }))
    const expectReset = () => {
      for (const {gear, start, orientation} of initials) {
        expectPosition(gear.object, start)
        expectRotation(gear.object, orientation)
        expect(visible(gear.guide)).toBe(false)
      }
      expect(visible("Start restore")).toBe(true)
      expect(visible("Reset setup")).toBe(false)
      expect(visible("Restore Progress")).toBe(false)
      expect(visible("Ready to reshoot")).toBe(false)
    }

    await hand.pinch("Start restore")
    await hand.place(PRODUCT, position(PRODUCT.guide))
    expect(textOn("Remaining Targets")).toBe("2 targets remaining")
    await hand.pinch("Reset setup")
    expectReset()

    await sleep(470)
    await hand.pinch("Start restore")
    for (const {gear, target} of initials) await hand.place(gear, target)
    expect(visible("Ready to reshoot")).toBe(true)
    await hand.pinch("Reset setup")
    expectReset()

    await sleep(470)
    await hand.pinch("Start restore")
    expect(textOn("Remaining Targets")).toBe("3 targets remaining")
    await hand.place(LIGHT, position(LIGHT.guide))
    expect(visible("Product Pending Outline")).toBe(true)
    await hand.place(CAMERA, position(CAMERA.guide))
    expect(textOn("Remaining Targets")).toBe("1 target remaining")
    await hand.place(PRODUCT, position(PRODUCT.guide))
    for (const {gear, target} of initials) expectPosition(gear.object, target)
    expect(visible("Ready to reshoot")).toBe(true)
    expect(visible("Reset setup")).toBe(true)
    print("AC-004: Midway and completed resets restored the three items. A light-first run completed afterward.")
  }
}
