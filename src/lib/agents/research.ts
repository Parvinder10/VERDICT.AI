import { VerdictAIState, ResearchData } from "../state";
import { searchTicker, getFinancials } from "../services/yahooFinance";
import { fetchNews, fetchSecFilingsInfo, fetchMacroTrends } from "../services/financials";
import { getGeminiModel } from "../gemini";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

/**
 * Node: Research Agent
 * Gathers profile, financials, competitors, news, and macro trends.
 */
export async function researchNode(state: VerdictAIState): Promise<Partial<VerdictAIState>> {
  const currentLogs = [...state.logs];
  const companyName = state.companyName;
  const cycleCount = state.cycleCount || 0;
  
  const logMessage = cycleCount > 0 
    ? `Starting research cycle #${cycleCount + 1} (Additional details requested by Cross Examiner)...`
    : `Initializing research for company: "${companyName}"...`;
    
  currentLogs.push({
    node: "Research",
    message: logMessage,
    timestamp: new Date().toLocaleTimeString()
  });

  try {
    // 1. Search for Ticker
    let ticker = state.ticker;
    let resolvedName = companyName;
    
    if (!ticker) {
      currentLogs.push({
        node: "Research",
        message: `Searching ticker symbol for "${companyName}" via Yahoo Finance...`,
        timestamp: new Date().toLocaleTimeString()
      });
      const searchResult = await searchTicker(companyName);
      if (searchResult) {
        ticker = searchResult.ticker;
        resolvedName = searchResult.name;
        currentLogs.push({
          node: "Research",
          message: `Resolved ticker: "${ticker}" (${resolvedName})`,
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        // Check if user entered a raw 1-5 letter ticker symbol directly
        const isTickerFormat = /^[A-Z]{1,5}$/.test(companyName.toUpperCase().trim());
        if (isTickerFormat) {
          ticker = companyName.toUpperCase().trim();
          currentLogs.push({
            node: "Research",
            message: `Yahoo Finance search returned no direct match. Using input "${ticker}" as symbol.`,
            timestamp: new Date().toLocaleTimeString()
          });
        } else {
          return {
            error: `Company "${companyName}" could not be found. Please verify the spelling or enter a valid stock ticker symbol (e.g. "AAPL", "BA").`,
            logs: [...currentLogs, {
              node: "Research",
              message: `Aborted: Company lookup failed for "${companyName}".`,
              timestamp: new Date().toLocaleTimeString()
            }]
          };
        }
      }
    }

    // 2. Fetch financials (Yahoo Finance)
    currentLogs.push({
      node: "Research",
      message: `Fetching balance sheet and income metrics for ticker "${ticker}"...`,
      timestamp: new Date().toLocaleTimeString()
    });
    const financeData = await getFinancials(ticker);
    if (!financeData) {
      return {
        error: `Could not retrieve financial data for ticker "${ticker}". Please verify the symbol is active on major exchanges.`,
        logs: [...currentLogs, {
          node: "Research",
          message: `Aborted: Financial data retrieval failed for "${ticker}".`,
          timestamp: new Date().toLocaleTimeString()
        }]
      };
    }

    // 3. Fetch News & SEC Filings & Macro trends
    currentLogs.push({
      node: "Research",
      message: `Collecting news, macro trends, and filings for ${resolvedName}...`,
      timestamp: new Date().toLocaleTimeString()
    });
    const [news, filings, macro] = await Promise.all([
      fetchNews(resolvedName, ticker),
      fetchSecFilingsInfo(resolvedName, ticker),
      fetchMacroTrends()
    ]);

    // 4. Refine with Gemini to ensure structure is 100% complete and valid
    currentLogs.push({
      node: "Research",
      message: `Refining collected data using Gemini and structured formatting...`,
      timestamp: new Date().toLocaleTimeString()
    });

    const model = getGeminiModel("gemini-2.5-flash", 0.1);
    
    const draftData = {
      profile: {
        name: resolvedName,
        ticker: ticker,
        description: financeData ? "" : "Estimate company profile",
        industry: financeData ? "" : "Estimate industry",
        sector: financeData ? "" : "Estimate sector",
        ceo: "N/A"
      },
      financials: financeData ? financeData.financials : {
        marketCap: "N/A",
        peRatio: "N/A",
        revenue: [],
        netIncome: [],
        operatingCashFlow: [],
        totalDebt: "N/A",
        cashBalance: "N/A"
      },
      competitors: [],
      products: [],
      news: news,
      macroTrends: macro
    };

    const prompt = `You are a financial research compiler. Synthesize the raw research findings into a structured JSON profile.
Raw news collected: ${JSON.stringify(news)}
Raw filings: ${JSON.stringify(filings)}
Raw financials: ${JSON.stringify(financeData)}
Macro trends: ${JSON.stringify(macro)}

Fill in any missing profile fields (CEO, employee count, website, products, core competitors with their market caps) based on your knowledge base. Ensure historical revenues, net incomes, and operating cash flows are populated for the last 3 years (2023, 2024, 2025) as JSON arrays.

Output ONLY a valid JSON object matching the following structure:
{
  "profile": {
    "name": "Company Name",
    "ticker": "TICKER",
    "description": "2-3 sentence overview of business",
    "industry": "Specific Industry",
    "sector": "Major Sector",
    "ceo": "CEO Name",
    "employees": 12345,
    "website": "https://company.com"
  },
  "financials": {
    "marketCap": "e.g., $1.2T or $45B",
    "peRatio": "e.g., 25.4 or N/A",
    "revenue": [{"year": "2023", "value": 100000000}, {"year": "2024", "value": 110000000}, {"year": "2025", "value": 125000000}],
    "netIncome": [{"year": "2023", "value": 10000000}, {"year": "2024", "value": 12000000}, {"year": "2025", "value": 15000000}],
    "operatingCashFlow": [{"year": "2023", "value": 15000000}, {"year": "2024", "value": 17000000}, {"year": "2025", "value": 20000000}],
    "totalDebt": "e.g., $15B",
    "cashBalance": "e.g., $22B",
    "debtToEquity": "e.g., 68.2% or N/A",
    "profitMargin": "e.g., 12.5%"
  },
  "competitors": [
    {"name": "Competitor 1", "marketCap": "$500B", "description": "Key competitor description"},
    {"name": "Competitor 2", "marketCap": "$300B", "description": "Key competitor description"}
  ],
  "products": ["Key Product 1", "Key Product 2"],
  "news": [
    {"title": "News title", "source": "Source name", "summary": "Short news summary", "date": "Date"}
  ],
  "macroTrends": [
    "Macro indicator detail 1",
    "Macro indicator detail 2"
  ]
}

Return ONLY the raw JSON. No markdown wrappers.`;

    const response = await model.invoke([
      new SystemMessage("You are a financial research compiler that outputs JSON only."),
      new HumanMessage(prompt)
    ]);

    const text = response.content.toString().trim();
    const jsonStr = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const researchData = JSON.parse(jsonStr) as ResearchData;

    currentLogs.push({
      node: "Research",
      message: `Research compilation completed successfully. Profile, financials, and competitors structured.`,
      timestamp: new Date().toLocaleTimeString()
    });

    return {
      ticker: ticker,
      researchData: researchData,
      logs: currentLogs,
      cycleCount: cycleCount
    };
  } catch (error: any) {
    console.error("Error in research node:", error);
    currentLogs.push({
      node: "Research",
      message: `Error during research node execution: ${error.message || error}`,
      timestamp: new Date().toLocaleTimeString()
    });
    return {
      error: `Research node failed: ${error.message}`,
      logs: currentLogs
    };
  }
}
