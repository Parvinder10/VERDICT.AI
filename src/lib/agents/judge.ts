import { VerdictAIState, VerdictData } from "../state";
import { getGeminiModel } from "../gemini";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Node: Judge Agent
 * Aggregates all research, cases, cross-examination, and validated evidence to render the final investment decision.
 */
export async function judgeNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  if (state.error) {
    return {};
  }

  const currentLogs = [...state.logs];
  currentLogs.push({
    node: "Judge",
    message: "Analyzing the courtroom briefs, cross-examinations, and validated evidence to render a final verdict...",
    timestamp: new Date().toLocaleTimeString()
  });

  const research = state.researchData;
  const classification = state.classification;
  const bull = state.bullTheses;
  const bear = state.bearTheses;
  const cross = state.crossExamination;
  const validated = state.validatedEvidence;

  if (!research || !classification || !validated) {
    return {
      error: "Judge failed: Missing research, classification, or validated evidence in state.",
      logs: [...currentLogs, {
        node: "Judge",
        message: "Aborted Judge Node: Required state data is missing.",
        timestamp: new Date().toLocaleTimeString()
      }]
    };
  }

  try {
    const model = getGeminiModel("gemini-2.5-pro", 0.1); // Pro model for final decision making

    const activeClaims = validated.filter(c => !c.isDiscarded);
    const discardedClaims = validated.filter(c => c.isDiscarded);

    const prompt = `You are a Senior Investment Committee Judge (Chief Investment Officer). Your role is to evaluate the complete research, expert arguments, and verified evidence to render a final decision: INVEST or PASS.

Company Profile:
${JSON.stringify(research.profile)}
Key Financials:
${JSON.stringify(research.financials)}
Macro Trends:
${JSON.stringify(research.macroTrends)}

Sector Classification:
${JSON.stringify(classification)}

Expert Bull Arguments:
${JSON.stringify(bull)}
Expert Bear Arguments:
${JSON.stringify(bear)}

Adversarial Cross-Examination Findings:
${JSON.stringify(cross)}

VALIDATED Claims (Approved for Evaluation):
${JSON.stringify(activeClaims)}

DISCARDED Claims (Do NOT consider these as they failed fact-checking):
${JSON.stringify(discardedClaims)}

Weigh all factors: valuation (P/E), growth potential, balance sheet health (debt/cash), competitive threats, regulatory risks, and macro tailwinds/headwinds. Be objective. Your decision must be based strictly on verified evidence.

Output ONLY a valid JSON object matching the following structure:
{
  "decision": "INVEST | PASS",
  "confidenceScore": 82, 
  "executiveSummary": "A concise 3-4 sentence summary explaining why this decision was reached.",
  "topOpportunities": [
    "Opportunity 1 (backed by validated evidence)",
    "Opportunity 2 (backed by validated evidence)",
    "Opportunity 3 (backed by validated evidence)"
  ],
  "topRisks": [
    "Critical Risk 1 (backed by validated evidence)",
    "Critical Risk 2 (backed by validated evidence)",
    "Critical Risk 3 (backed by validated evidence)"
  ],
  "reasoning": "Provide a detailed, rigorous multi-paragraph analytical breakdown of your judgment, explaining why the opportunities outweigh the risks (or vice versa), citing specific financial numbers, multiples, and market conditions."
}

Note: "confidenceScore" must be an integer between 0 and 100 representing the certainty of your decision.
Do not include markdown wrappers. Return ONLY the raw JSON.`;

    const response = await model.invoke([
      new SystemMessage("You are an investment judge who renders final decisions in raw JSON."),
      new HumanMessage(prompt)
    ]);

    const text = response.content.toString().trim();
    const jsonStr = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const verdict = JSON.parse(jsonStr) as VerdictData;

    currentLogs.push({
      node: "Judge",
      message: `JUDGMENT RENDERED: Verdict is ${verdict.decision} with a confidence score of ${verdict.confidenceScore}%.`,
      timestamp: new Date().toLocaleTimeString()
    });

    return {
      verdict: verdict,
      logs: currentLogs
    };
  } catch (error: any) {
    console.error("Error in judge node:", error);
    currentLogs.push({
      node: "Judge",
      message: `Error during judgment: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Judge node failed: ${error.message}`,
      logs: currentLogs
    };
  }
}
