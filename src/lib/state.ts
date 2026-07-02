import { Annotation } from "@langchain/langgraph";

export interface ResearchData {
  profile: {
    name: string;
    ticker: string;
    description: string;
    industry: string;
    sector: string;
    ceo: string;
    employees?: number;
    website?: string;
  };
  financials: {
    marketCap: string;
    peRatio: string;
    revenue: { year: string; value: number }[];
    netIncome: { year: string; value: number }[];
    operatingCashFlow: { year: string; value: number }[];
    totalDebt: string;
    cashBalance: string;
    debtToEquity?: string;
    profitMargin?: string;
  };
  competitors: { name: string; marketCap?: string; description?: string }[];
  products: string[];
  news: { title: string; source: string; summary: string; date: string; url?: string }[];
  macroTrends: string[];
}

export interface ClassificationData {
  industry: string;
  sector: string;
  businessModel: string;
  riskCategory: "High" | "Medium" | "Low";
  growthCategory: "Hyper-Growth" | "Moderate Growth" | "Mature" | "Declining";
}

export interface ThesisItem {
  expertName: string;
  claim: string;
  evidence: string;
  confidence: number;
  sources: string[];
}

export interface CrossExaminationData {
  contradictions: {
    bullClaim: string;
    bearClaim: string;
    conflict: string;
    resolutionHint: string;
  }[];
  unsupportedClaims: { claim: string; expert: string; side: "bull" | "bear" }[];
  weakEvidence: { claim: string; evidence: string; expert: string }[];
  missingInfo: string[];
  needsMoreResearch: boolean;
  explanation: string;
}

export interface ValidatedClaim {
  id: string;
  claim: string;
  expert: string;
  side: "bull" | "bear";
  evidenceStrength: "Strong" | "Medium" | "Weak";
  sourceReliability: "High" | "Medium" | "Low";
  confidence: number;
  isDiscarded: boolean;
  reason: string;
}

export interface VerdictData {
  decision: "INVEST" | "PASS";
  confidenceScore: number;
  executiveSummary: string;
  topOpportunities: string[];
  topRisks: string[];
  reasoning: string;
}

export interface ReportData {
  markdown: string;
  html?: string;
}

export interface AgentLog {
  node: string;
  message: string;
  timestamp: string;
}

// Client-facing Interface with optional parameters
export interface VerdictAIState {
  companyName: string;
  ticker?: string;
  researchData?: ResearchData;
  classification?: ClassificationData;
  selectedExperts?: string[];
  bullTheses?: ThesisItem[];
  bearTheses?: ThesisItem[];
  crossExamination?: CrossExaminationData;
  validatedEvidence?: ValidatedClaim[];
  verdict?: VerdictData;
  report?: ReportData;
  logs: AgentLog[];
  cycleCount: number;
  activeNode?: string;
  error?: string;
}

// LangGraph state annotation schema (defines channels for nodes)
export const VerdictAIAnnotation = Annotation.Root({
  companyName: Annotation<string>(),
  ticker: Annotation<string | undefined>(),
  researchData: Annotation<ResearchData | undefined>(),
  classification: Annotation<ClassificationData | undefined>(),
  selectedExperts: Annotation<string[] | undefined>(),
  bullTheses: Annotation<ThesisItem[] | undefined>(),
  bearTheses: Annotation<ThesisItem[] | undefined>(),
  crossExamination: Annotation<CrossExaminationData | undefined>(),
  validatedEvidence: Annotation<ValidatedClaim[] | undefined>(),
  verdict: Annotation<VerdictData | undefined>(),
  report: Annotation<ReportData | undefined>(),
  
  logs: Annotation<AgentLog[]>({
    reducer: (left, right) => left.concat(right),
    default: () => [],
  }),
  cycleCount: Annotation<number>({
    reducer: (left, right) => right,
    default: () => 0,
  }),
  
  activeNode: Annotation<string | undefined>(),
  error: Annotation<string | undefined>({
    reducer: (left, right) => {
      if (left && right) {
        if (left.includes(right)) return left;
        if (right.includes(left)) return right;
        return `${left}\n${right}`;
      }
      return right || left;
    },
    default: () => undefined,
  }),
});
