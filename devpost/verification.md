# Shooting Setup Restore verification

Revision 4 was verified on 2026-12-03 in Lens Studio 5.25.1 using SPECS 27 Interactive Preview and LEAF 4.0.1. The saved project is [ShootingSetupRestore.esproj](../ShootingSetupRestore.esproj) and the behavior is defined in the [design brief](design-brief.md).

## Acceptance checks

| Criterion | LEAF | Preview evidence |
|---|---|---|
| AC-001 · Guides stay with the tabletop | Passed [WorldFixedGuides](../Assets/Tests/WorldFixedGuides.ts) | All three guides kept their world positions during a 12 cm shift of the viewer. [Side view](evidence/revision-4/04-anchored.png) |
| AC-002 · Distance feedback and release | Passed [ProductReleaseTolerance](../Assets/Tests/ProductReleaseTolerance.ts) | The wrong target, 4.9 cm and 2.03 cm stayed pending. The dotted path appeared when the product was 8.1 cm away. At 1.9 cm the product snapped to the guide and kept its orientation. [Placement path](evidence/revision-4/05-direction.png) |
| AC-003 · Completion requires all three placements | Passed [RemainingTargetFeedback](../Assets/Tests/RemainingTargetFeedback.ts) | Placing the product and light left the camera pending and the live image shifted. The camera placement completed the setup. [Camera pending](evidence/revision-4/06-camera-pending.png) |
| AC-004 · Reset and repeat | Passed [ResetAndRepeat](../Assets/Tests/ResetAndRepeat.ts) | A reset during placement and a reset after completion returned the equipment to the start state. A second run completed with the light placed first. |
| AC-005 · The current image follows the camera | Passed [RestoredCameraFraming](../Assets/Tests/RestoredCameraFraming.ts) | The live camera moved during a drag. The saved camera stayed fixed. Both lenses reached the same scene coordinates when the camera was placed, and the prop projections agreed within 0.001 of normalized frame coordinates. [Restored shot](evidence/revision-4/07-restored.png) |
| AC-006 · Save and reuse a custom layout | Passed [CapturedReference](../Assets/Tests/CapturedReference.ts) | The product and camera were moved before saving. The new positions survived gear displacement, reset, and a visible preview reload. [Compose](evidence/revision-4/02-compose.png) · [Saved reference](evidence/revision-4/03-reference.png) |

## Changes after visual review

- Separated the action rows for setup and restore. Moved the save and move actions into separate positions and filtered duplicate releases during transitions.
- Moved the progress text below the camera guide. Saved and sample actions stay within the starting view.
- Widened the virtual camera field of view and added a tabletop path for longer moves.
- Reduced the camera grab volume to the visible camera body. A side view gave access to the product behind the camera. The final demo includes the Lens Studio compose and saved frames and a continuous recording of the restore.

The exported English demo runs for 41 seconds at 1920 × 1080. TypeScript compilation and project save succeeded. All six LEAF checks passed together on the final version.

## Reproduce in Lens Studio

Open the project with SPECS 27 Interactive Preview. Use **Set reference** to compose a layout, then **Save reference** to compare the live frame with the saved frame. **Move gear** starts the restore. Align the product, light, and camera, then compare the two frames. On the entry screen, **Restore saved** reuses the captured setup and **Try sample** launches the preset scenario. Run AC-001 through AC-006 from the LEAF panel.

The demo uses virtual gear, fixed equipment orientations, and a simplified light model. The 2 cm release range is a virtual placement setting. Physical object tracking, hardware comfort, and the fidelity of a repeat photo remain unverified.
