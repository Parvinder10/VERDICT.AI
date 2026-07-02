import { StateGraph, START, END } from "@langchain/langgraph";
import { VerdictAIState, VerdictAIAnnotation } from "./state";
import { researchNode } from "./agents/research";
import { classifierNode } from "./agents/classifier";
import { routerNode } from "./agents/router";
import { bullAnalysisNode, bearAnalysisNode } from "./agents/experts";
import { crossExaminerNode } from "./agents/crossExaminer";
import { evidenceValidatorNode } from "./agents/evidenceValidator";
import { judgeNode } from "./agents/judge";
import { reportGeneratorNode } from "./agents/reportGenerator";

// Create Graph using the VerdictAIAnnotation schema
const workflow = new StateGraph(VerdictAIAnnotation)
  // Add nodes
  .addNode("research", researchNode)
  .addNode("classify", classifierNode)
  .addNode("router", routerNode)
  .addNode("bull_analysis", bullAnalysisNode)
  .addNode("bear_analysis", bearAnalysisNode)
  .addNode("cross_examine", crossExaminerNode)
  .addNode("validate_evidence", evidenceValidatorNode)
  .addNode("judge", judgeNode)
  .addNode("generate_report", reportGeneratorNode);

// Add standard edges
workflow.addEdge(START, "research");
workflow.addEdge("research", "classify");
workflow.addEdge("classify", "router");

// Parallel branching: Router feeds both Bull and Bear analysis nodes
workflow.addEdge("router", "bull_analysis");
workflow.addEdge("router", "bear_analysis");

// Merging parallel paths back into Cross Examination
workflow.addEdge("bull_analysis", "cross_examine");
workflow.addEdge("bear_analysis", "cross_examine");

// Conditional routing from Cross Examination:
// Loop back to Research if gaps are found (needsMoreResearch: true),
// otherwise advance to Evidence Validation.
workflow.addConditionalEdges(
  "cross_examine",
  (state: VerdictAIState) => {
    if (state.crossExamination?.needsMoreResearch) {
      return "research";
    }
    return "validate_evidence";
  },
  {
    research: "research",
    validate_evidence: "validate_evidence"
  }
);

workflow.addEdge("validate_evidence", "judge");
workflow.addEdge("judge", "generate_report");
workflow.addEdge("generate_report", END);

// Compile the runnable graph
export const appGraph = workflow.compile();
