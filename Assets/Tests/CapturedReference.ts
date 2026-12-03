import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {readReference, REFERENCE_STORAGE_KEY} from "../Scripts/RestoreReference"
import {CAMERA, expectPosition, LIGHT, position, PRODUCT, RestorePreviewInteractor, textOn, visible} from "./RestorePreviewInteractor"

@component
export class CapturedReference extends Scenario {
  async run(): Promise<void> {
    const hand = new RestorePreviewInteractor()
    const store = global.persistentStorageSystem?.store
    const previous = store?.getString(REFERENCE_STORAGE_KEY)
    try {
      await hand.pinch("Set reference")
      expect(visible("Save reference")).toBe(true)
      expect(visible("Move gear")).toBe(false)
      expect(visible("Reference Shot")).toBe(false)
      expect(visible("Current Shot")).toBe(true)

      const productPosition = new vec3(-7.4, -32, -105)
      const cameraPosition = new vec3(-4.2, -32, -77.3)
      await hand.place(PRODUCT, productPosition)
      await hand.place(CAMERA, cameraPosition)
      expectPosition(PRODUCT.object, productPosition)
      expectPosition(CAMERA.object, cameraPosition)

      await hand.pinch("Save reference")
      expect(visible("Move gear")).toBe(true)
      expect(visible("Reference Shot")).toBe(true)
      expect(textOn("Remaining Targets")).toBe("Reference saved")
      expectPosition(PRODUCT.guide, productPosition)
      expectPosition(CAMERA.guide, cameraPosition)
      const record = readReference()
      expect(record !== null, "reference can be read back from Lens storage").toBe(true)
      expect(Math.abs((record?.Camera.x ?? 0) - cameraPosition.x)).toBeLessThan(0.02)

      await sleep(470)
      await hand.pinch("Move gear")
      expect(position(PRODUCT.object).distance(productPosition)).toBeGreaterThan(2)
      expect(position(CAMERA.object).distance(cameraPosition)).toBeGreaterThan(2)
      expectPosition(PRODUCT.guide, productPosition)
      expectPosition(CAMERA.guide, cameraPosition)
      for (const gear of [CAMERA, PRODUCT, LIGHT]) await hand.place(gear, position(gear.guide))
      expect(visible("Ready to reshoot")).toBe(true)

      await hand.pinch("Reset setup")
      expect(visible("Restore saved")).toBe(true)
      await sleep(470)
      await hand.pinch("Restore saved")
      expect(textOn("Remaining Targets")).toBe("3 targets remaining")
      expectPosition(PRODUCT.guide, productPosition)
      expectPosition(CAMERA.guide, cameraPosition)
      print("AC-006: The edited layout was saved, restored after gear was shifted, and loaded again after reset.")
    } finally {
      if (previous) store?.putString(REFERENCE_STORAGE_KEY, previous)
      else store?.remove(REFERENCE_STORAGE_KEY)
    }
  }
}
