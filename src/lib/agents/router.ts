import { VerdictAIState } from "../state";
import { getGeminiModel } from "../gemini";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Node: Router Agent
 * Dynamically selects 3-5 specialized expert domains suited to analyze the company based on industry and sector.
 */
export async function routerNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  if (state.error) {
    return {};
  }

  const currentLogs = [...state.logs];
  currentLogs.push({
    node: "Router",
    message: "Analyzing industry classification to dynamically select domain experts...",
    timestamp: new Date().toLocaleTimeString()
  });

  const classification = state.classification;
  const research = state.researchData;
  
  if (!classification || !research) {
    return {
      error: "Router failed: Missing classification or research data in state.",
      logs: [...currentLogs, {
        node: "Router",
        message: "Aborted routing: Classification data is missing.",
        timestamp: new Date().toLocaleTimeString()
      }]
    };
  }

  try {
    const model = getGeminiModel("gemini-2.5-flash", 0.1);
    
    const prompt = `You are an Investment Committee Coordinator. Your job is to select the perfect panel of 3 to 5 specialized expert research roles to analyze the investment case for:
Company: "${research.profile.name}"
Industry: "${classification.industry}"
Sector: "${classification.sector}"
Business Model: "${classification.businessModel}"

Define 3 to 5 highly specific expert titles that are critical for evaluating this company's business.
For example:
- If Tesla: ["Financial Analyst", "AI & Software Systems Expert", "Automotive Manufacturing Expert", "Global Supply Chain Analyst"]
- If Pfizer: ["Clinical Trials & R&D Specialist", "IP & Patent Expert", "Pharmaceutical Regulatory Analyst", "Healthcare Valuation Analyst"]
- If JPMorgan: ["Macroeconomic Strategy Analyst", "Credit Risk & Compliance Specialist", "Investment Banking & Capital Markets Expert", "Retail Banking Technology Specialist"]

Output ONLY a valid JSON object with a single array field named "selectedExperts" containing the list of expert names.
Example output format:
{
  "selectedExperts": ["Specialist Title A", "Specialist Title B", "Specialist Title C", "Specialist Title D"]
}

Do not include markdown wrappers. Return ONLY the raw JSON.`;

    const response = await model.invoke([
      new SystemMessage("You are an investment panel routing agent that outputs JSON only."),
      new HumanMessage(prompt)
    ]);

    const text = response.content.toString().trim();
    const jsonStr = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const data = JSON.parse(jsonStr) as { selectedExperts: string[] };

    // Clean and validate expert names (limit to max 5, min 3)
    let experts = data.selectedExperts || [];
    if (experts.length > 5) {
      experts = experts.slice(0, 5);
    } else if (experts.length < 3) {
      // Add general financial expert if too few
      if (!experts.includes("Financial Strategy Expert")) {
        experts.push("Financial Strategy Expert");
      }
      if (experts.length < 3) {
        experts.push("Industry Competitive Dynamics Specialist");
      }
    }

    currentLogs.push({
      node: "Router",
      message: `Selected active expert panel: ${experts.join(", ")}`,
      timestamp: new Date().toLocaleTimeString()
    });

    return {
      selectedExperts: experts,
      logs: currentLogs
    };
  } catch (error: any) {
    console.error("Error in router node:", error);
    currentLogs.push({
      node: "Router",
      message: `Error during routing node execution: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Router node failed: ${error.message}`,
      logs: currentLogs
    };
  }
}
