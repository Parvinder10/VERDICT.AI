# VERDICT.AI — Adversarial Multi-Agent Investment Intelligence Platform

[![Live Demo](https://img.shields.io/badge/Live_Demo-verdict--ai--kappa--one.vercel.app-black.svg?logo=vercel)](https://verdict-ai-kappa-one.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black.svg?logo=next.js)](https://nextjs.org/)
[![LangGraph.js](https://img.shields.io/badge/LangGraph.js-Multi--Agent-10b981.svg)](https://langchain-ai.github.io/langgraphjs/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

> **Author:** Parvinder Kaur (`Parvinder10`) · **Live App:** [verdict-ai-kappa-one.vercel.app](https://verdict-ai-kappa-one.vercel.app)

---

## 🔍 1. Overview — What It Does

VerdictAI is an enterprise-grade investment research platform that conducts thorough, objective, and adversarial security audits on any public company. 

Rather than relying on a single chat input/output, the system mimics an investment committee boardroom:
* **Live Ingestion**: Searches real-time stock profiles, key multiples (P/E), balance sheet values (cash, debt), and news articles.
* **Adversarial Analysis**: Spuns up competing specialized Bull and Bear analysts to independently compile the strongest buy theses and identify structural vulnerabilities.
* **Fact-Checking**: Runs an evidence validation agent that scores claims for strength and reliability, discarding speculative assertions before judgment.
* **Objective Judgment**: A Judge Agent (acting as Chief Investment Officer) weighs only validated evidence to render a final **INVEST** or **PASS** ruling, with confidence rates and detailed rationale.

---

## 🚀 2. How to Run It — Setup & Run Steps

### Prerequisites
* Ensure you have [Node.js (v18.0.0+)](https://nodejs.org/) installed.

### Setup Instructions
1. Open the project root folder in your terminal and install dependencies:
   ```bash
   npm.cmd install
   ```
2. Configure your environment keys by copying the template:
   ```bash
   copy .env.example .env.local
   ```
3. Populate `.env.local` with your keys:
   * `GEMINI_API_KEY`: Google Gemini Key. (If left blank/missing, VerdictAI will automatically switch to its built-in local simulation engine, letting you test any company with live financial scraping out-of-the-box!)
   * `TAVILY_API_KEY`: Tavily Search Key (optional; simulates searches if missing).

### Running the App
* **Development Mode** (with hot-reload):
  ```bash
  npm.cmd run dev
  ```
  Open [http://localhost:3000](http://localhost:3000) in your browser.
* **Production Build**:
  ```bash
  npm.cmd run build
  ```

---

## 🛠️ 3. How It Works — Approach & Architecture

VerdictAI leverages **LangGraph.js** to choreograph a stateful agent workflow. The architecture is defined by the following state channels:

```mermaid
graph TD
    User([User Search]) --> Research[Research Agent]
    Research --> Classify[Industry Classifier]
    Classify --> Router[Router Agent]
    
    subgraph Parallel Panel Execution
        Router -->|Spin up Expert A, B, C| Bull[Bull Expert Analysis]
        Router -->|Spin up Expert A, B, C| Bear[Bear Expert Analysis]
    end
    
    Bull --> Cross[Cross-Examiner Auditor]
    Bear --> Cross
    
    Cross -->|Needs More Info / Cycle < 2| Research
    Cross -->|Audit Complete| Validate[Evidence Validation Agent]
    
    Validate --> Judge[Judge Agent CIO]
    Judge --> Report[Report Generator]
    Report --> Exporter([Export PDF / Dashboard])
```

### Agent Responsibilities
1. **Research Agent (`research.ts`)**: Resolves the ticker via keyless Yahoo Finance API, pulls actual balance sheet values, and retrieves news articles from Tavily.
2. **Classifier Agent (`classifier.ts`)**: Determines specific sectors, growth stages, and volatility indices.
3. **Router Agent (`router.ts`)**: Dynamically drafts 3 to 5 domain-expert titles (e.g. *Clinical Trial Specialist* for biotech) tailored exactly to the company.
4. **Bull/Bear Experts (`experts.ts`)**: Concurrently run LLM analysts to build growth theses (Bull) and list structural red flags (Bear) side-by-side.
5. **Cross-Examiner Auditor (`crossExaminer.ts`)**: Cross-examines briefs to find contradictions. If key figures are missing, it triggers a loop-back edge returning to the Research Node.
6. **Evidence Validator (`evidenceValidator.ts`)**: Fact-checks and scores claims (Strong/Medium/Weak, High/Medium/Low). Discards unverified assertions.
7. **Judge Agent (`judge.ts`)**: Chief Investment Officer. Synthesizes validated claims to rule **INVEST** or **PASS**.
8. **Report Agent (`reportGenerator.ts`)**: Generates a dense, professional markdown memorandum.

---

## ⚖️ 4. Key Decisions & Trade-offs

* **Custom SVG Canvas Grid vs. React Flow**: We designed a zero-dependency SVG workflow graph with pulsing outer rings and bezier lines. This bypasses the SSR challenges and heavy asset payloads of React Flow, resulting in 500ms page load speeds.
* **Intelligent Local LLM Simulation Fallback**: API keys can be restrictive or missing. If `GEMINI_API_KEY` is not set, the platform intercepts LLM calls, parses the live financials scraped from Yahoo Finance, and dynamically synthesizes the agent outputs. This gives a fully operational, live-updating SaaS experience with zero setup.
* **Slowing Down Stream updates (UX Decision)**: Local mock node streams complete instantly, making logs and visual nodes flash too fast. We introduced an intentional 1.5s operational delay per node in the SSE stream, allowing users to watch the graph pulse and read trace logs as they update.
* **What was left out**: We excluded database-level user authentication (e.g., Supabase/Clerk) and real-time stock-ticker websockets to focus exclusively on AI orchestrating, fact-checking explainability, and clean UI design.

---

## 📈 5. Example Runs

### Run 1: Tesla (TSLA)
* **Verdict**: **PASS** (Confidence: **85%**)
* **Risk Exposure Rate**: **85%**
* **Trigger Metric**: `Gross Margin: -37.6% YoY`
* **Judge Executive Summary**: 
  * "We render a PASS verdict on Tesla with an 85% confidence score. While Tesla's manufacturing volume and AI autonomy lead the industry, escalating EV margin erosion, rising global inventories, and a steep valuation multiple (P/E > 60x) represent excessive risks that outweigh the growth potential."
* **Top Risks**:
  * Automotive gross margin compression from global EV price-cutting cycles.
  * Slowing global consumer EV demand causing vehicle inventory accumulations.

### Run 2: Nvidia (NVDA)
* **Verdict**: **INVEST** (Confidence: **78%**)
* **Risk Exposure Rate**: **76%**
* **Trigger Metric**: `Capital expenditures coverage > 3.0x`
* **Judge Executive Summary**: 
  * "We render an INVEST verdict on NVIDIA with a 78% confidence score. Supported by a dominant market position in AI accelerators, robust operating cash flow, and healthy net cash margins, the company represents a highly resilient growth vehicle that justifies a long-term position."
* **Top Opportunities**:
  * Extreme dominance in data-center hardware with a 92% market share.
  * Strong balance sheet enabling self-funded R&D expansions.

---

## 🔮 6. What We Would Improve with More Time

1. **RAG 10-K Ingestion**: Implement vector database (Pinecone/Chroma) integrations to let the Evidence Validator read full 200+ page SEC 10-K PDFs and match claims with absolute precision.
2. **Interactive Node Override**: Let users click on the Router Node to edit the expert list, or intercept the Auditor's questions to manually enter missing details.
3. **Multi-Ticker Comparative Judge**: Allow comparative analysis on two peer companies side-by-side (e.g., Apple vs Samsung) to let a Judge agent recommend portfolio allocations.
