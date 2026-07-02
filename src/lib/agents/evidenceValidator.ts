import { VerdictAIState, ValidatedClaim } from "../state";
import { getGeminiModel } from "../gemini";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Node: Evidence Validation
 * Fact-checks and scores every claim made by the Bull and Bear expert panels.
 * Discards unsupported or low-quality claims.
 */
export async function evidenceValidatorNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  if (state.error) {
    return {};
  }

  const currentLogs = [...state.logs];
  currentLogs.push({
    node: "Evidence Validator",
    message: "Fact-checking and scoring all claims based on source and numerical evidence...",
    timestamp: new Date().toLocaleTimeString()
  });

  const bull = state.bullTheses;
  const bear = state.bearTheses;
  const crossExam = state.crossExamination;
  const research = state.researchData;

  if (!bull || !bear || !research) {
    return {
      error: "Evidence Validator failed: Missing bull theses, bear theses, or research data in state.",
      logs: [...currentLogs, {
        node: "Evidence Validator",
        message: "Aborted Evidence Validation: Required state data is missing.",
        timestamp: new Date().toLocaleTimeString()
      }]
    };
  }

  try {
    const model = getGeminiModel("gemini-2.5-flash", 0.1);

    // Merge all arguments for evaluation
    const allClaims = [
      ...bull.map(t => ({ side: "bull" as const, expert: t.expertName, thesis: t.claim, evidence: t.evidence, sources: t.sources })),
      ...bear.map(t => ({ side: "bear" as const, expert: t.expertName, thesis: t.claim, evidence: t.evidence, sources: t.sources }))
    ];

    const prompt = `You are a Senior Fact-Checker and Financial Forensic Auditor. Your job is to validate every claim made by the investment experts against the raw research database.

Raw Research Database:
${JSON.stringify(research)}

Cross-Examination Findings:
${JSON.stringify(crossExam)}

Expert Claims to Validate:
${JSON.stringify(allClaims)}

For each expert claim:
1. Assess the "evidenceStrength" ("Strong" | "Medium" | "Weak").
   * Strong: Backed by audited metrics, numbers, or official statements in raw data.
   * Medium: General industry data or logical deductions.
   * Weak: Anecdotal, speculative, or unsupported.
2. Assess "sourceReliability" ("High" | "Medium" | "Low").
   * High: SEC filings, official company reports, major reputable financial news (Reuters, Bloomberg).
   * Medium: General web sources, blogs, press releases.
   * Low: Speculative columns, unknown forums, or unsupported assertions.
3. Calculate a final "confidence" percentage (0.0 to 1.0).
4. Set "isDiscarded" to true if the claim is completely unsupported by the raw data, false otherwise.
5. Provide a short "reason" for your assessment.

Output ONLY a valid JSON array of objects matching the following structure:
[
  {
    "claim": "The claim text being evaluated",
    "expert": "Expert title",
    "side": "bull | bear",
    "evidenceStrength": "Strong | Medium | Weak",
    "sourceReliability": "High | Medium | Low",
    "confidence": 0.85,
    "isDiscarded": false,
    "reason": "Short explanation of validation score."
  }
]

Do not include markdown wrappers. Return ONLY the raw JSON.`;

    const response = await model.invoke([
      new SystemMessage("You are an evidence validation engine that outputs JSON only."),
      new HumanMessage(prompt)
    ]);

    const text = response.content.toString().trim();
    const jsonStr = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const validated = JSON.parse(jsonStr) as ValidatedClaim[];

    // Add unique IDs to the claims
    const validatedWithIds = validated.map((claim, idx) => ({
      ...claim,
      id: `claim-${idx}`
    }));

    const discardedCount = validatedWithIds.filter(c => c.isDiscarded).length;
    const activeCount = validatedWithIds.length - discardedCount;

    currentLogs.push({
      node: "Evidence Validator",
      message: `Evidence validation complete. Discarded ${discardedCount} unsupported claims. Approved ${activeCount} claims for Judge evaluation.`,
      timestamp: new Date().toLocaleTimeString()
    });

    return {
      validatedEvidence: validatedWithIds,
      logs: currentLogs
    };
  } catch (error: any) {
    console.error("Error in evidence validator node:", error);
    currentLogs.push({
      node: "Evidence Validator",
      message: `Error during evidence validation: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Evidence Validator failed: ${error.message}`,
      logs: currentLogs
    };
  }
}
