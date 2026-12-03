import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {ProductReleaseTolerance} from "./ProductReleaseTolerance"
import {RemainingTargetFeedback} from "./RemainingTargetFeedback"
import {ResetAndRepeat} from "./ResetAndRepeat"
import {RestoredCameraFraming} from "./RestoredCameraFraming"
import {WorldFixedGuides} from "./WorldFixedGuides"
import {CapturedReference} from "./CapturedReference"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "AC-001", typename: WorldFixedGuides.getTypeName()},
    {id: "AC-002", typename: ProductReleaseTolerance.getTypeName()},
    {id: "AC-003", typename: RemainingTargetFeedback.getTypeName()},
    {id: "AC-004", typename: ResetAndRepeat.getTypeName()},
    {id: "AC-005", typename: RestoredCameraFraming.getTypeName()},
    {id: "AC-006", typename: CapturedReference.getTypeName()},
  ]
}
