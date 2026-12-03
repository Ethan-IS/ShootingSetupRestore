# Shooting Setup Restore

A SPECS Lens for solo creators who come back to a tabletop shoot after the setup has moved. Save the positions of the product, light, and shooting camera. The Lens shows where each piece belongs and compares the current frame with the saved reference.

## Demo

[![The camera moves into its guide and the live frame matches the saved reference](devpost/demo/camera-restore-preview.gif)](devpost/demo/shooting-setup-restore.mp4)

The product and light are already in place in this clip. Moving the camera back to its guide restores the viewpoint. [Watch or download the full 41-second English demo](devpost/demo/shooting-setup-restore.mp4)

## Try the Lens

The project was verified in **Lens Studio 5.25.1** using **SPECS 27 Interactive Preview**. Install Git LFS to download the packaged Lens assets.

```sh
git lfs install
git clone https://github.com/Ethan-IS/ShootingSetupRestore.git
cd ShootingSetupRestore
git lfs pull
```

1. Open [ShootingSetupRestore.esproj](ShootingSetupRestore.esproj). In the Preview panel, select **SPECS 27** and **Interactive Preview**.
2. Choose **Try sample** to start with a preset reference and displaced gear. Move sideways with **A** or **D** and watch the guides stay on the tabletop.
3. Click to pinch and drag the product and light to their guides. Release when each guide turns green. Compare **Reference** and **Current** while the camera is still out of place.
4. Restore the camera. The frames match and **Ready to reshoot** appears. Choose **Reset setup** to repeat.

To save your own arrangement, choose **Set reference**, move the virtual gear, then choose **Save reference** and **Move gear**. **Restore saved** recalls that arrangement from the entry screen after a preview reload.

## Build and verification

The Lens was planned with Devpost Learn and built with CLAD, Lens Studio MCP, Interaction Kit, and UI Kit. All six acceptance checks passed in LEAF, covering world-fixed guides, placement feedback, three-item completion, reset, camera framing, and saved-reference recall. [Design brief](devpost/design-brief.md) · [Test results and preview captures](devpost/verification.md)

The review uses virtual equipment, simulated hand input, preset orientations, and a simplified lighting model. The 2 cm release range controls when a virtual item snaps to its guide.
