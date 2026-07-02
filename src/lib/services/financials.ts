import { searchWeb } from "./tavily";

/**
 * Secondary Financial Service
 * Provides wrapper interfaces for Finnhub, Alpha Vantage, and SEC EDGAR.
 * Falls back to Tavily search queries if keys are missing.
 */

export interface MacroIndicator {
  name: string;
  value: string;
  description: string;
}

export async function fetchNews(companyName: string, ticker: string): Promise<any[]> {
  const newsApiKey = process.env.NEWS_API_KEY;
  const finnhubApiKey = process.env.FINNHUB_API_KEY;

  // Option 1: Use Finnhub if key is available
  if (finnhubApiKey && finnhubApiKey !== "YOUR_FINNHUB_API_KEY") {
    try {
      const today = new Date().toISOString().split("T")[0];
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const url = `https://finnhub.io/api/v1/company-news?symbol=${ticker}&from=${thirtyDaysAgo}&to=${today}&token=${finnhubApiKey}`;
      
      const response = await fetch(url, { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        return data.slice(0, 5).map((item: any) => ({
          title: item.headline,
          source: item.source,
          summary: item.summary,
          date: new Date(item.datetime * 1000).toLocaleDateString(),
          url: item.url
        }));
      }
    } catch (err) {
      console.error("Error fetching news from Finnhub:", err);
    }
  }

  // Option 2: Fallback to Tavily search for recent news
  const query = `${companyName} (${ticker}) recent news press releases events 2025 2026`;
  const searchResult = await searchWeb(query, "basic");
  
  return searchResult.results.map(res => ({
    title: res.title,
    source: new URL(res.url).hostname.replace("www.", ""),
    summary: res.content,
    date: new Date().toLocaleDateString(), // Mock current date
    url: res.url
  }));
}

export async function fetchSecFilingsInfo(companyName: string, ticker: string): Promise<string[]> {
  const query = `${companyName} ${ticker} SEC EDGAR 10-K 10-Q filing details 2024 2025 key takeaways`;
  const searchResult = await searchWeb(query, "basic");
  return searchResult.results.map(res => `${res.title}: ${res.content.slice(0, 150)}...`);
}

export async function fetchMacroTrends(): Promise<string[]> {
  const alphaVantageKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (alphaVantageKey && alphaVantageKey !== "YOUR_ALPHA_VANTAGE_API_KEY") {
    try {
      // Try to fetch treasury yield or inflation from Alpha Vantage
      const url = `https://www.alphavantage.co/query?function=TREASURY_YIELD&interval=monthly&apikey=${alphaVantageKey}`;
      const response = await fetch(url, { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        const latest = data?.data?.[0];
        if (latest) {
          return [
            `US 10-Year Treasury Yield is currently at ${latest.value}% (Source: Alpha Vantage).`,
            "Macro environment: Focus on high-interest-rate impacts on corporate borrowing.",
            "Inflation rates showing signs of stabilization but remain a concern for consumer spending."
          ];
        }
      }
    } catch (err) {
      console.error("Error fetching macro data from Alpha Vantage:", err);
    }
  }

  // Default Macro Trends via Web Search
  const query = "latest global macroeconomic indicators interest rates inflation market trends 2026";
  const searchResult = await searchWeb(query, "basic");
  return searchResult.results.slice(0, 3).map(res => res.content);
}
