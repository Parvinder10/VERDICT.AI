import { VerdictAIState, ThesisItem } from "../state";
import { getGeminiModel } from "../gemini";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Node: Bull Analysis Agent
 * Spawns the dynamically chosen experts sequentially to compile the bull case.
 */
export async function bullAnalysisNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  if (state.error) {
    return {};
  }

  const currentLogs = [...state.logs];
  const experts = state.selectedExperts || [];
  const research = state.researchData;
  const classification = state.classification;

  if (experts.length === 0 || !research || !classification) {
    return {
      error: "Bull Analysis failed: Missing experts, classification, or research data.",
      logs: [...currentLogs, {
        node: "Bull Analysis",
        message: "Aborted Bull Analysis: Required state data is missing.",
        timestamp: new Date().toLocaleTimeString()
      }]
    };
  }

  currentLogs.push({
    node: "Bull Analysis",
    message: `Deploying active expert panel (${experts.length} agents) to compile the BULL case sequentially...`,
    timestamp: new Date().toLocaleTimeString()
  });

  try {
    const bullTheses: ThesisItem[] = [];

    // Execute experts sequentially with a small stagger to avoid rate limits
    for (let i = 0; i < experts.length; i++) {
      const expert = experts[i];
      
      if (i > 0) {
        // Stagger API calls by 500ms
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      currentLogs.push({
        node: "Bull Analysis",
        message: `[Expert ${i + 1}/${experts.length}] Analyzing growth thesis for "${expert}"...`,
        timestamp: new Date().toLocaleTimeString()
      });

      const model = getGeminiModel("gemini-2.5-flash", 0.3); // Flash for speed in concurrent calls

      const prompt = `You are a Senior Investment Research Analyst acting as a: "${expert}".
Your task is to review the research data for:
Company: "${research.profile.name}" (${research.profile.ticker})
Industry: "${classification.industry}" | Sector: "${classification.sector}" | Business Model: "${classification.businessModel}"

Research Data:
${JSON.stringify(research)}

From your specific professional perspective as a "${expert}", build the absolute strongest, most compelling investment thesis (the BULL case) for this company. You must back up every claim with concrete evidence and specify the sources you used from the research.

Output ONLY a valid JSON object matching the following structure:
{
  "expertName": "${expert}",
  "claim": "Write a 2-3 sentence overarching investment thesis from your perspective.",
  "reasons": [
    "Compelling reason 1 backed by numbers/facts",
    "Compelling reason 2 backed by numbers/facts",
    "Compelling reason 3 backed by numbers/facts"
  ],
  "evidence": [
    "Specific data point or metric confirming reason 1",
    "Specific data point or metric confirming reason 2",
    "Specific data point or metric confirming reason 3"
  ],
  "confidence": 0.85, 
  "sources": ["News article headline", "Yahoo Finance metrics", "SEC EDGAR filing"]
}

The confidence must be a decimal between 0.0 and 1.0. Do not include markdown code block wrapper. Return ONLY the JSON.`;

      const response = await model.invoke([
        new SystemMessage(`You are a ${expert} who constructs investment arguments in raw JSON.`),
        new HumanMessage(prompt)
      ]);

      const text = response.content.toString().trim();
      const jsonStr = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
      
      const parsed = JSON.parse(jsonStr);
      
      bullTheses.push({
        expertName: expert,
        claim: parsed.claim,
        evidence: parsed.reasons.map((r: string, idx: number) => `- ${r} (Evidence: ${parsed.evidence[idx] || "See research"})`).join("\n"),
        confidence: parsed.confidence || 0.5,
        sources: parsed.sources || ["General Research"]
      });
    }

    currentLogs.push({
      node: "Bull Analysis",
      message: `Bull case completed. Compiled evaluations from all ${experts.length} expert agents.`,
      timestamp: new Date().toLocaleTimeString()
    });

    return {
      bullTheses: bullTheses,
      logs: currentLogs
    };
  } catch (error: any) {
    console.error("Error in bull analysis node:", error);
    currentLogs.push({
      node: "Bull Analysis",
      message: `Error during bull analysis node execution: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Bull Analysis node failed: ${error.message}`,
      logs: currentLogs
    };
  }
}

/**
 * Node: Bear Analysis Agent
 * Spawns the dynamically chosen experts sequentially to compile the bear case (risks and red flags).
 */
export async function bearAnalysisNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  if (state.error) {
    return {};
  }

  const currentLogs = [...state.logs];
  const experts = state.selectedExperts || [];
  const research = state.researchData;
  const classification = state.classification;

  if (experts.length === 0 || !research || !classification) {
    return {
      error: "Bear Analysis failed: Missing experts, classification, or research data.",
      logs: [...currentLogs, {
        node: "Bear Analysis",
        message: "Aborted Bear Analysis: Required state data is missing.",
        timestamp: new Date().toLocaleTimeString()
      }]
    };
  }

  currentLogs.push({
    node: "Bear Analysis",
    message: `Deploying active expert panel (${experts.length} agents) to compile the BEAR case sequentially...`,
    timestamp: new Date().toLocaleTimeString()
  });

  try {
    const bearTheses: ThesisItem[] = [];

    // Execute experts sequentially with a small stagger to avoid rate limits
    for (let i = 0; i < experts.length; i++) {
      const expert = experts[i];
      
      // Stagger bear calls slightly behind bull calls
      await new Promise(resolve => setTimeout(resolve, 800));

      currentLogs.push({
        node: "Bear Analysis",
        message: `[Expert ${i + 1}/${experts.length}] Analyzing liability risk for "${expert}"...`,
        timestamp: new Date().toLocaleTimeString()
      });

      const model = getGeminiModel("gemini-2.5-flash", 0.3); // Flash for speed in concurrent calls

      const prompt = `You are a Senior Short-Seller and Risk Officer acting as a: "${expert}".
Your task is to review the research data for:
Company: "${research.profile.name}" (${research.profile.ticker})
Industry: "${classification.industry}" | Sector: "${classification.sector}" | Business Model: "${classification.businessModel}"

Research Data:
${JSON.stringify(research)}

From your specific professional perspective as a "${expert}", identify all major risks, competitive threats, and structural weaknesses (the BEAR case) for this company. Write the strongest thesis for passing on the investment. Back up every risk with concrete evidence and specify the sources.

Output ONLY a valid JSON object matching the following structure:
{
  "expertName": "${expert}",
  "claim": "Write a 2-3 sentence overarching risk/pass thesis from your perspective.",
  "reasons": [
    "Compelling risk/red flag 1 backed by numbers/facts",
    "Compelling risk/red flag 2 backed by numbers/facts",
    "Compelling risk/red flag 3 backed by numbers/facts"
  ],
  "evidence": [
    "Specific data point or metric confirming risk 1",
    "Specific data point or metric confirming risk 2",
    "Specific data point or metric confirming risk 3"
  ],
  "confidence": 0.85, 
  "sources": ["News article headline", "Yahoo Finance metrics", "SEC EDGAR filing"]
}

The confidence must be a decimal between 0.0 and 1.0. Do not include markdown code block wrapper. Return ONLY the JSON.`;

      const response = await model.invoke([
        new SystemMessage(`You are a ${expert} who constructs investment risk cases in raw JSON.`),
        new HumanMessage(prompt)
      ]);

      const text = response.content.toString().trim();
      const jsonStr = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
      
      const parsed = JSON.parse(jsonStr);
      
      bearTheses.push({
        expertName: expert,
        claim: parsed.claim,
        evidence: parsed.reasons.map((r: string, idx: number) => `- ${r} (Evidence: ${parsed.evidence[idx] || "See research"})`).join("\n"),
        confidence: parsed.confidence || 0.5,
        sources: parsed.sources || ["General Research"]
      });
    }

    currentLogs.push({
      node: "Bear Analysis",
      message: `Bear case completed. Compiled evaluations from all ${experts.length} expert agents.`,
      timestamp: new Date().toLocaleTimeString()
    });

    return {
      bearTheses: bearTheses,
      logs: currentLogs
    };
  } catch (error: any) {
    console.error("Error in bear analysis node:", error);
    currentLogs.push({
      node: "Bear Analysis",
      message: `Error during bear analysis node execution: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Bear Analysis node failed: ${error.message}`,
      logs: currentLogs
    };
  }
}
