import { VerdictAIState, ClassificationData } from "../state";
import { getGeminiModel } from "../gemini";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Node: Industry Classifier
 * Evaluates the research data and classifies the company's business model, industry, risk category, and growth segment.
 */
export async function classifierNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  if (state.error) {
    return {};
  }

  const currentLogs = [...state.logs];
  currentLogs.push({
    node: "Classifier",
    message: "Running industry and sector classification on company profile...",
    timestamp: new Date().toLocaleTimeString()
  });

  const research = state.researchData;
  if (!research) {
    return {
      error: "Classifier failed: No research data available in state.",
      logs: [...currentLogs, {
        node: "Classifier",
        message: "Aborted classification: Research data is missing.",
        timestamp: new Date().toLocaleTimeString()
      }]
    };
  }

  try {
    const model = getGeminiModel("gemini-2.5-flash", 0.1);
    const profile = research.profile;
    const products = research.products;

    const prompt = `You are a Senior Industry Analyst. Classify the company based on its profile details and products.
Company: "${profile.name}" (${profile.ticker})
Description: "${profile.description}"
Sector: "${profile.sector}"
Industry: "${profile.industry}"
Key Products: ${JSON.stringify(products)}

Analyze their operations and determine:
1. Industry (highly specific, e.g., Electric Vehicles, Biotechnology, Investment Banking)
2. Sector (major classification, e.g., Consumer Cyclical, Healthcare, Financial Services)
3. Business Model (e.g., SaaS, Direct-to-Consumer, Manufacturing, B2B Enterprise, Licensing)
4. Risk Category (Must be one of: "High", "Medium", "Low")
5. Growth Category (Must be one of: "Hyper-Growth", "Moderate Growth", "Mature", "Declining")

Output ONLY a valid JSON object matching the following structure:
{
  "industry": "Specific Industry Class",
  "sector": "Major Sector Name",
  "businessModel": "Description of business/revenue model",
  "riskCategory": "High | Medium | Low",
  "growthCategory": "Hyper-Growth | Moderate Growth | Mature | Declining"
}

Do not include markdown blocks. Return ONLY the JSON.`;

    const response = await model.invoke([
      new SystemMessage("You are a financial classifier that outputs JSON only."),
      new HumanMessage(prompt)
    ]);

    const text = response.content.toString().trim();
    const jsonStr = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const classification = JSON.parse(jsonStr) as ClassificationData;

    currentLogs.push({
      node: "Classifier",
      message: `Company classified as: ${classification.sector} -> ${classification.industry} (${classification.growthCategory} / ${classification.riskCategory} Risk)`,
      timestamp: new Date().toLocaleTimeString()
    });

    return {
      classification: classification,
      logs: currentLogs
    };
  } catch (error: any) {
    console.error("Error in classification node:", error);
    currentLogs.push({
      node: "Classifier",
      message: `Error during classification node execution: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Classification node failed: ${error.message}`,
      logs: currentLogs
    };
  }
}
