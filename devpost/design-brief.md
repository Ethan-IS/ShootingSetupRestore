---
status: approved
approved_at: 2026-12-03
revision: 4
revised_at: 2026-12-03
---

# Design brief — Shooting Setup Restore

## The one spatial moment

A solo creator composes a tabletop product shot and saves the setup. Later, the product, light, and shooting camera have been moved. The creator looks at the table, uses guides at the saved positions, and checks the current shot against the reference.

## Why it belongs on glasses

- Each outline sits where a piece of equipment belongs. When the creator changes viewpoint, the outlines stay with the table.
- The creator keeps looking at the workspace while handling the objects. Each guide tells them what remains to move.

## Product or overlay

- **Type** — Overlay for a physical tabletop workflow, demonstrated using a virtual tabletop.
- **Physical reference** — A production version would align a reference layout with the physical table and determine the current object positions. That capability would require separate validation.
- **Preview stand-in** — A virtual table with a product, light, and movable shooting camera. The reference view uses the saved positions. The current view uses live positions and changes when the shooting camera is moved. Each item's orientation is preset.

## Where things live

- The creator looks down toward a 75 × 60 cm table. The product and light sit in the rear working area, roughly 90–110 cm from the starting view. The camera sits in a separate lane at the front of the table, roughly 75–85 cm from the viewer.
- Give each item a recognizable silhouette and a labeled footprint. The camera guide also indicates the lens direction. The two shot displays, camera lane, and toolbar occupy distinct vertical bands from the starting view.
- Place the `Reference` and `Current` frames just above the rear part of the table. This lets the creator glance at the composition without covering the objects or their guides.
- Place the two starting actions and the status and reset controls just in front of the table edge.

## Hands and input

- Choose `Set reference` to compose a shot with the live view. Pinch `Save reference` to save the actual arrangement of the three items. `Move gear` shifts them for a repeatable preview demonstration. From the start screen, `Restore saved` resumes the captured setup and `Try sample` opens the supplied example.
- Grab, drag, and release one item at a time using Interaction Kit controls supported by Interactive Preview.
- While dragging, show the remaining distance to the prop's own guide. At 2 cm or closer, show the green alignment outline and `Release to align` (revision 2 default). On release in this range the virtual prop moves to the exact reference position. A release outside the range leaves the prop pending and retains the distance cue. Use `just over 2.0 cm` when rounding to one decimal place would otherwise make an out-of-range distance look in range.
- At 7 cm or farther a dotted path on the tabletop links the held item to its target. It disappears on release and as the item nears the target.
- The item keeps its preset orientation during a drag. `Reset setup` returns the Lens to the start screen and keeps the saved reference.

## When things show

- Show the live shot during composition. After capture, show the reference and current frames side by side. Once gear has moved, show its saved guides, briefly confirm each match, and soften matched guides.
- Show `Ready to reshoot` after the product, light, and camera have all matched. Keep reset available during placement and completion.
- Keep the action within the central part of the workspace. The first version uses no off-screen alerts (default).

## Done criteria

1. **AC-001** — Open Interactive Preview and pinch `Try sample`. All three guides appear at the reference positions. When the viewer moves sideways, the guides remain attached to the same spots on the table.
2. **AC-002** — While holding the product, verify the live distance cue outside the 2 cm window and the release cue inside it. A drop at the light guide, at 4.9 cm, at about 2.1 cm diagonally, or at 2.03 cm from the product guide stays pending. The 2.03 cm case shows `just over 2.0 cm`. Release at 1.9 cm and verify the product snaps to its own reference position without rotating.
3. **AC-003** — Align the product and light. The camera guide remains prominent, and `Ready to reshoot` appears only after the camera is aligned.
4. **AC-004** — Pinch `Reset setup` partway through and again after completion. The three items return to their starting positions. Repeat the complete flow with a different placement order.
5. **AC-005** — The reference camera stays fixed while the live camera moves with its prop. Matching the product and light alone leaves a different projection. Once the camera is also aligned, their projections in both frames match.
6. **AC-006** — Edit the product and camera placements before saving. Move the gear, restore to the edited positions, and reach completion. Reset and start again with the same saved setup. Reload the preview and confirm the saved reference is still available.

## Out of scope

- Live camera recognition, real photo capture, physical object tracking, changing the virtual equipment orientations, and measuring illumination.

## Risks and open questions

- Preview can verify the guide placement and alignment logic. Ease of use with real glasses and performance in different lighting remain untested.
- The composition is tested with preset orientations, lens settings, and simplified illumination. Physical tracking and repeat-photo exposure need their own measurements.

## Revision notes

Revision 2, 2026-12-03. The initial 5 cm snap range is now 2 cm for the roughly 10 cm-wide props. This is a prototype interaction setting. Distance and release cues explain the threshold, and reset is available throughout placement. Front-edge controls leave the guides unobstructed.

Revision 3, 2026-12-03. A fixed virtual camera shows the result of the placement workflow. The world-space guides help recover the two positions and the frame comparison shows when the simulated composition has returned to the reference.

Revision 4, 2026-12-03. The creator saves a self-authored reference. The shooting camera moves within a front workspace, drives the current composition, and is checked alongside the product and light.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
