import { VerdictAIState, CrossExaminationData } from "../state";
import { getGeminiModel } from "../gemini";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Node: Cross Examiner
 * Audits the findings of the Bull and Bear experts. Detects contradictions, gaps, and unsupported claims.
 * Triggers a research loop if vital data is missing.
 */
export async function crossExaminerNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  if (state.error) {
    return {};
  }

  const currentLogs = [...state.logs];
  currentLogs.push({
    node: "Cross Examiner",
    message: "Initiating cross-examination of Bull and Bear expert arguments...",
    timestamp: new Date().toLocaleTimeString()
  });

  const bull = state.bullTheses;
  const bear = state.bearTheses;
  const research = state.researchData;
  const cycleCount = state.cycleCount || 0;

  if (!bull || !bear || !research) {
    return {
      error: "Cross Examiner failed: Missing bull theses, bear theses, or research data in state.",
      logs: [...currentLogs, {
        node: "Cross Examiner",
        message: "Aborted Cross Examination: Required state data is missing.",
        timestamp: new Date().toLocaleTimeString()
      }]
    };
  }

  try {
    const model = getGeminiModel("gemini-2.5-pro", 0.1); // Pro model for deep reasoning

    const prompt = `You are a Senior Cross-Examination Auditor. Your role is to critically compare the investment cases built by the Bull Experts and Bear Experts, checking for contradictions, lack of empirical evidence, and key questions left unanswered.

Company: "${research.profile.name}"
Current Research Cycle Count: ${cycleCount}

BULL Expert Theses:
${JSON.stringify(bull)}

BEAR Expert Theses:
${JSON.stringify(bear)}

Perform an adversarial audit:
1. Identify direct contradictions (e.g., Bull claims revenue is accelerating while Bear claims market share is eroding, or conflicting numbers).
2. Spot unsupported claims (claims made by experts without concrete data or sources).
3. Call out weak evidence (using anecdotal statements instead of financial stats).
4. Identify missing information (crucial numbers or news that would resolve the conflict).
5. Decide if a secondary research loop is required (e.g., we need to fetch specific details on a competitor or a legal issue).
   * Note: Only set "needsMoreResearch" to true if there is a glaring, crucial piece of information missing and cycleCount < 1. If cycleCount >= 1, we must proceed without looping to avoid infinite execution.

Output ONLY a valid JSON object matching the following structure:
{
  "contradictions": [
    {
      "bullClaim": "Quote or summary of Bull claim",
      "bearClaim": "Quote or summary of Bear claim",
      "conflict": "Describe the logical contradiction",
      "resolutionHint": "What information is needed to resolve this?"
    }
  ],
  "unsupportedClaims": [
    {
      "claim": "The unsupported statement",
      "expert": "Title of expert who made it",
      "side": "bull | bear"
    }
  ],
  "weakEvidence": [
    {
      "claim": "Statement made",
      "evidence": "Why this evidence is weak or vague",
      "expert": "Expert title"
    }
  ],
  "missingInfo": [
    "Glaring detail 1 (e.g., Q4 regulatory approval timeline)",
    "Glaring detail 2 (e.g., exact debt structure)"
  ],
  "needsMoreResearch": true | false,
  "explanation": "1-2 sentence audit summary explaining the cross-examination findings."
}

Do not include markdown wrappers. Return ONLY the raw JSON.`;

    const response = await model.invoke([
      new SystemMessage("You are an adversarial financial auditor that outputs JSON only."),
      new HumanMessage(prompt)
    ]);

    const text = response.content.toString().trim();
    const jsonStr = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const crossExam = JSON.parse(jsonStr) as CrossExaminationData;

    // Enforce cycle limit (max 1 loop back, meaning max 2 cycles total: cycle 0 and cycle 1)
    if (crossExam.needsMoreResearch && cycleCount >= 1) {
      crossExam.needsMoreResearch = false;
      currentLogs.push({
        node: "Cross Examiner",
        message: "Auditor requested another research cycle, but the cycle limit (max 2) was reached. Proceeding to validation.",
        timestamp: new Date().toLocaleTimeString()
      });
    }

    if (crossExam.needsMoreResearch) {
      currentLogs.push({
        node: "Cross Examiner",
        message: `AUDIT ALERT: Gaps found in data. Initiating research loop-back. Missing Info: ${crossExam.missingInfo.join(", ")}`,
        timestamp: new Date().toLocaleTimeString()
      });
      return {
        crossExamination: crossExam,
        cycleCount: cycleCount + 1, // Increment cycle count for loop back
        logs: currentLogs
      };
    } else {
      const contradictionCount = crossExam.contradictions?.length || 0;
      const unsupportedCount = crossExam.unsupportedClaims?.length || 0;
      currentLogs.push({
        node: "Cross Examiner",
        message: `Cross-examination complete. Detected ${contradictionCount} contradictions and ${unsupportedCount} unsupported claims. Proceeding to validation.`,
        timestamp: new Date().toLocaleTimeString()
      });
      return {
        crossExamination: crossExam,
        logs: currentLogs
      };
    }
  } catch (error: any) {
    console.error("Error in cross examiner node:", error);
    currentLogs.push({
      node: "Cross Examiner",
      message: `Error during cross-examination: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Cross Examiner failed: ${error.message}`,
      logs: currentLogs
    };
  }
}
