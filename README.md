# Shooting Setup Restore

A SPECS Lens for solo creators who come back to a tabletop shoot after the setup has moved. It saves where the product, light, and shooting camera stood, shows a guide at each saved spot, and compares the current frame with the saved reference.

This is a prototype that runs in the Lens Studio preview with **virtual equipment**. It does not track physical objects and has not been tested on SPECS glasses. See [Limits](#limits).

## Demo

[![The camera moves into its guide and the current frame comes to match the saved reference](devpost/demo/camera-restore-preview.gif)](devpost/demo/shooting-setup-restore.mp4)

In this clip the product and light are already in place, and moving the camera back to its guide restores the viewpoint. [Watch the full 41-second demo (MP4)](devpost/demo/shooting-setup-restore.mp4).

## What it does

- **Saves a layout.** Arrange the three items, check the virtual camera view, and save. The Lens stores one custom layout and can recall it after a preview reload.
- **Guides each item back.** Outlines stay fixed to the tabletop as you look around. While you drag an item, the Lens shows its distance to the guide, plus a dotted path when it is 7 cm or more away.
- **Confirms placement.** Within 2 cm the outline turns green, and releasing snaps the item into place.
- **Compares the shot.** **Reference** and **Current** frames sit side by side. **Ready to reshoot** appears once all three items are back.

## Run it

You need [Lens Studio](https://ar.snap.com/lens-studio) and [Git LFS](https://git-lfs.com), which downloads the bundled Lens Studio packages. The project was built and tested with **Lens Studio 5.25.1**.

```sh
git lfs install
git clone https://github.com/Ethan-IS/ShootingSetupRestore.git
```

If you cloned before installing Git LFS, run `git lfs pull` inside the repository.

Open [`ShootingSetupRestore.esproj`](ShootingSetupRestore.esproj) in Lens Studio. In the Preview panel, select **SPECS 27** and **Interactive Preview**.

| Preview control | Action |
|---|---|
| Click | Pinch |
| Click and drag | Pinch and move an item |
| **W** **A** **S** **D** | Move around |
| **Q** / **E** | Move down / up |
| Right-drag, or hold **Shift** | Look around |

### Try the sample

1. Choose **Try sample**. The gear starts out of place, with a guide at each reference position.
2. Move sideways with **A** or **D** and watch the guides stay on the tabletop.
3. Drag each item to its guide, in any order, and release when the guide turns green. If you leave the camera for last, **Reference** and **Current** still differ after the product and light are in place.
4. When all three are back, the frames match and **Ready to reshoot** appears. Choose **Reset setup** to return to the start screen.

### Save your own setup

1. Choose **Set reference** and drag the gear where you want it.
2. Choose **Save reference**, then **Move gear** to displace all three items.
3. Drag each item back to its guide.

**Restore saved** then appears on the start screen and reopens that layout. Saving again replaces it.

## Limits

- The product, light, camera, and table are virtual. Using this on a real set would need alignment with the physical table and object tracking, which are not implemented.
- Only tabletop positions are saved. Height and orientation are preset, and lighting is simplified.
- The 2 cm release range is a setting for the virtual items, not a measure of real-world accuracy.
- Testing used simulated hand input in the preview. Comfort, hand tracking on glasses, and how closely a real photo would match remain untested.

## Tests

Six [LEAF](https://github.com/specs-devs/core-frameworks) scenarios in [`Assets/Tests`](Assets/Tests) cover the acceptance criteria. All six passed on December 3, 2026, in Lens Studio 5.25.1 with SPECS 27 Interactive Preview. To repeat them, run AC-001 through AC-006 from the LEAF panel.

| ID | Checks |
|---|---|
| AC-001 | Guides stay fixed to the tabletop when the viewer moves |
| AC-002 | Distance feedback and the 2 cm release range |
| AC-003 | Completion requires all three items |
| AC-004 | Reset and repeat, in a different order |
| AC-005 | The current frame follows the camera and matches once restored |
| AC-006 | A custom layout can be saved and restored |

[Full results and preview captures](devpost/verification.md) · [Design brief](devpost/design-brief.md)

## Project layout

| Path | Contents |
|---|---|
| [`Assets/Scripts`](Assets/Scripts) | Lens code in TypeScript. Start with [`ShootingSetupRestore.ts`](Assets/Scripts/ShootingSetupRestore.ts). |
| [`Assets/Tests`](Assets/Tests) | LEAF scenarios |
| [`Packages`](Packages), [`Plugins`](Plugins) | Bundled Lens Studio packages and the LEAF plugin |
| [`devpost`](devpost) | Design brief, test evidence, demo, and submission draft |

## Credits

Planned with Devpost Learn and built with CLAD, Lens Studio MCP, Interaction Kit, and UI Kit.

The bundled packages, plugin, and template assets come from SPECS Inc. and Lens Studio, and keep their own terms. SPECS Inc. publishes the packages under the MIT License in [core-frameworks](https://github.com/specs-devs/core-frameworks/blob/main/LICENSE.md), [icons](https://github.com/specs-devs/icons/blob/main/LICENSE.md), [packages](https://github.com/specs-devs/packages/blob/main/LICENSE.md), and [samples](https://github.com/specs-devs/samples/blob/main/LICENSE.md). Those files also carry the third-party notices.

<details>
<summary>MIT License notice for the bundled SPECS packages</summary>

Copyright (c) 2026 SPECS Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

</details>

This project's original code is available under the [MIT License](LICENSE), Copyright (c) 2026 Ethan Parker. That license does not cover the bundled packages, plugin, or template assets.
