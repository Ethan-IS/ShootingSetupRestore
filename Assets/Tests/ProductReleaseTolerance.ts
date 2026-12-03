import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {expectPosition, expectRotation, LIGHT, position, PRODUCT, RestorePreviewInteractor, rotation, textOn, visible} from "./RestorePreviewInteractor"

@component
export class ProductReleaseTolerance extends Scenario {
  async run(): Promise<void> {
    const hand = new RestorePreviewInteractor()
    const orientation = rotation(PRODUCT.object)
    const guide = position(PRODUCT.guide)
    await hand.pinch("Start restore")

    const outside = guide.add(new vec3(-9, 0, 0))
    await hand.place(PRODUCT, outside, () => expect(visible("Placement Direction")).toBe(true))
    expectPosition(PRODUCT.object, outside)
    expect(visible("Product Pending Outline")).toBe(true)
    expect(visible("Ready to reshoot")).toBe(false)
    expect(visible("Placement Direction")).toBe(false)
    expect(textOn("Remaining Targets")).toBe("3 targets remaining")
    expectRotation(PRODUCT.object, orientation)

    const otherGuide = position(LIGHT.guide)
    await hand.place(PRODUCT, otherGuide)
    expectPosition(PRODUCT.object, otherGuide)
    expect(visible("Product Matched Outline")).toBe(false)

    const previousSnapDistance = guide.add(new vec3(-4.9, 0, 0))
    await hand.place(PRODUCT, previousSnapDistance, () => {
      expect(textOn("Placement Hint")).toBe("Product · 4.9 cm to guide")
      expect(visible("Product Snap Outline")).toBe(false)
      expect(visible("Placement Direction")).toBe(false)
    })
    expectPosition(PRODUCT.object, previousSnapDistance)
    expect(textOn("Placement Hint")).toBe("Product · 4.9 cm to guide")

    const nearOutside = guide.add(new vec3(-1.5, 0, 1.5))
    await hand.place(PRODUCT, nearOutside, () => {
      expect(textOn("Placement Hint")).toBe("Product · 2.1 cm to guide")
      expect(visible("Product Snap Outline")).toBe(false)
    })
    expectPosition(PRODUCT.object, nearOutside)
    expect(visible("Product Matched Outline")).toBe(false)

    const roundedOutside = guide.add(new vec3(-2.03, 0, 0))
    await hand.place(PRODUCT, roundedOutside, () => {
      expect(textOn("Placement Hint")).toBe("Product · just over 2.0 cm to guide")
      expect(visible("Product Snap Outline")).toBe(false)
    })
    expectPosition(PRODUCT.object, roundedOutside)
    expect(visible("Product Matched Outline")).toBe(false)

    const nearInside = guide.add(new vec3(-1.9, 0, 0))
    const heldPosition = await hand.place(PRODUCT, nearInside, () => {
      expect(textOn("Placement Hint")).toBe("Release to align Product")
      expect(visible("Product Snap Outline")).toBe(true)
      expect(visible("Product Matched Outline")).toBe(false)
    })
    expect(heldPosition.distance(nearInside), "held 1.9 cm from the guide before release").toBeLessThan(0.02)
    expectPosition(PRODUCT.object, guide)
    expectRotation(PRODUCT.object, orientation)
    expect(visible("Product Snap Outline")).toBe(false)
    expect(visible("Ready to reshoot")).toBe(false)
    print("AC-002: the wrong guide, 4.9 cm, a diagonal 2.1 cm, and 2.03 cm remained pending. At 1.9 cm the release cue appeared, and release snapped the product to its exact target without rotation.")
  }
}
