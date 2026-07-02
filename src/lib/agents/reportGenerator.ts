import { VerdictAIState, ReportData } from "../state";
import { getGeminiModel } from "../gemini";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Node: Report Generator
 * Compiles a comprehensive, publication-quality financial investment report (Investment Memo).
 */
export async function reportGeneratorNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  if (state.error) {
    const errorMarkdown = `# ⚠️ Audit Execution Aborted

VerdictAI's multi-agent investment research graph was aborted due to an execution error:

> **Error Details**:  
> ${state.error}

### 💡 Troubleshooting Suggestions
1. **Google Gemini Rate Limits (429)**: If your API key is on the free-tier, Google limits calls to **15 requests per minute** or **5 requests per minute** depending on when the key was created. Try waiting a minute and run the analysis again.
2. **Quota / Billing Exhausted**: If you recently reached your limit, check your Google AI Studio billing/plan setup.
3. **Yahoo Finance Connection**: If Yahoo Finance fails to retrieve stock profiles or quotes, try entering the exact stock ticker (e.g. \`TSLA\` instead of \`Tesla\`) to bypass symbol lookups.
`;
    return {
      report: {
        markdown: errorMarkdown
      }
    };
  }

  const currentLogs = [...state.logs];
  currentLogs.push({
    node: "Report Generator",
    message: "Generating publication-quality investment memo and report...",
    timestamp: new Date().toLocaleTimeString()
  });

  const research = state.researchData;
  const classification = state.classification;
  const verdict = state.verdict;
  const validated = state.validatedEvidence;

  if (!research || !classification || !verdict || !validated) {
    return {
      error: "Report Generator failed: Missing required state data for report compiled.",
      logs: [...currentLogs, {
        node: "Report Generator",
        message: "Aborted Report Generator: Required state data is missing.",
        timestamp: new Date().toLocaleTimeString()
      }]
    };
  }

  try {
    const model = getGeminiModel("gemini-2.5-flash", 0.2);

    const prompt = `You are a Senior Investment Report Editor. Your job is to compile a professional, thorough, and highly detailed Investment Memo in clean Markdown.

Use all the data collected and produced in the workflow:
- Company Profile & Financials: ${JSON.stringify(research)}
- Sector Classification: ${JSON.stringify(classification)}
- Judge Verdict & Decisions: ${JSON.stringify(verdict)}
- Fact-Checked Evidence (Validated/Discarded Claims): ${JSON.stringify(validated)}

Construct a beautiful markdown report with the following mandatory sections:
1. Header: Company Name, Ticker, Verdict (INVEST or PASS in clean text badge style), Date, Analyst (VerdictAI Adversarial Engine).
2. Executive Summary: The final verdict, confidence, and core decision logic.
3. Investment Memo: Detailed analysis of the business model, products, and competitive landscape.
4. Financial Assessment & Key Drivers: Ratios, cash flows, and 3-year performance review.
5. Risk Assessment: Critical challenges, red flags identified by the Bear Panel, and macroeconomic headwinds.
6. Evidence Table:
   Draw a Markdown table showing:
   | Claim | Expert | Side | Strength | Status | Details |
   (Show both validated and discarded claims, highlighting why discarded claims failed fact-checking).
7. Decision Timeline & Suggested Monitoring Points: Specific indicators the investment team must monitor quarterly (e.g., regulatory approvals, debt ratios, margin metrics).

Write a highly detailed, professional, and dense financial report. Do not use conversational filler. Make it look like a Bloomberg or McKinsey intelligence report.
Return ONLY the raw Markdown. Do not wrap in markdown code blocks.`;

    const response = await model.invoke([
      new SystemMessage("You are a financial report compiler that outputs raw Markdown."),
      new HumanMessage(prompt)
    ]);

    const markdown = response.content.toString().trim();

    currentLogs.push({
      node: "Report Generator",
      message: "Report compilation complete. VerdictAI analysis run finished.",
      timestamp: new Date().toLocaleTimeString()
    });

    return {
      report: {
        markdown: markdown
      },
      logs: currentLogs
    };
  } catch (error: any) {
    console.error("Error in report generator node:", error);
    currentLogs.push({
      node: "Report Generator",
      message: `Error during report compilation: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Report Generator failed: ${error.message}`,
      logs: currentLogs
    };
  }
}
