"use client";

import React, { useState, useEffect } from "react";
import DashboardHeader from "@/components/DashboardHeader";
import WorkflowGraph from "@/components/WorkflowGraph";
import ResearchProgress from "@/components/ResearchProgress";
import CompanyOverview from "@/components/CompanyOverview";
import ExpertsGrid from "@/components/ExpertsGrid";
import CrossExamination from "@/components/CrossExamination";
import EvidenceValidation from "@/components/EvidenceValidation";
import FinalVerdict from "@/components/FinalVerdict";
import ReportViewer from "@/components/ReportViewer";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AgentLog, ResearchData, ClassificationData, ThesisItem, CrossExaminationData, ValidatedClaim, VerdictData, ReportData } from "@/lib/state";
import { Sparkles, ShieldAlert, Cpu, CheckCircle2, AlertTriangle, Eye, ShieldCheck, Scale, ArrowRight } from "lucide-react";

const INITIAL_PASS_REGISTRY = [
  {
    companyName: "Tesla",
    ticker: "TSLA",
    riskRate: 85,
    passConfidence: 85,
    triggerMetric: "Gross Margin: -37.6% YoY",
    primaryRisk: "Automotive gross margin erosion and high EV inventory cycles."
  },
  {
    companyName: "Boeing",
    ticker: "BA",
    riskRate: 92,
    passConfidence: 94,
    triggerMetric: "Q1 Cash Flow: -$4.3B",
    primaryRisk: "Production cap restrictions and structural manufacturing quality controls."
  },
  {
    companyName: "Intel",
    ticker: "INTC",
    riskRate: 78,
    passConfidence: 82,
    triggerMetric: "Data Center Share: -18.4%",
    primaryRisk: "Loss of manufacturing edge to TSMC and PC market share compression."
  }
];

export default function Home() {
  // Config state
  const [hasApiKeys, setHasApiKeys] = useState({ gemini: false, tavily: false });
  
  // Running state
  const [isRunning, setIsRunning] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // LangGraph streamed state
  const [targetCompany, setTargetCompany] = useState("");
  const [activeNode, setActiveNode] = useState<string | undefined>(undefined);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [cycleCount, setCycleCount] = useState(0);
  const [ticker, setTicker] = useState<string | undefined>(undefined);
  const [researchData, setResearchData] = useState<ResearchData | undefined>(undefined);
  const [classification, setClassification] = useState<ClassificationData | undefined>(undefined);
  const [selectedExperts, setSelectedExperts] = useState<string[] | undefined>(undefined);
  const [bullTheses, setBullTheses] = useState<ThesisItem[] | undefined>(undefined);
  const [bearTheses, setBearTheses] = useState<ThesisItem[] | undefined>(undefined);
  const [crossExamination, setCrossExamination] = useState<CrossExaminationData | undefined>(undefined);
  const [validatedEvidence, setValidatedEvidence] = useState<ValidatedClaim[] | undefined>(undefined);
  const [verdict, setVerdict] = useState<VerdictData | undefined>(undefined);
  const [report, setReport] = useState<ReportData | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [passRegistry, setPassRegistry] = useState(INITIAL_PASS_REGISTRY);
  const [updateQueue, setUpdateQueue] = useState<any[]>([]);

  const handleReset = () => {
    setTargetCompany("");
    setHasCompleted(false);
    setError(undefined);
    setActiveNode(undefined);
    setTicker(undefined);
    setResearchData(undefined);
    setClassification(undefined);
    setSelectedExperts(undefined);
    setBullTheses(undefined);
    setBearTheses(undefined);
    setCrossExamination(undefined);
    setValidatedEvidence(undefined);
    setVerdict(undefined);
    setReport(undefined);
    setActiveTab("overview");
    setUpdateQueue([]);
  };

  // Load API keys status on mount
  useEffect(() => {
    fetch("/api/config")
      .then(res => res.json())
      .then(data => setHasApiKeys(data))
      .catch(err => console.error("Error fetching config status:", err));
  }, []);

  // Client-side queue animation processor
  useEffect(() => {
    if (updateQueue.length === 0) return;

    const timer = setTimeout(() => {
      const next = updateQueue[0];
      setUpdateQueue(prev => prev.slice(1));

      if (next.type === "update") {
        const update = next.data;
        if (update.activeNode) setActiveNode(update.activeNode);
        if (update.logs) setLogs(update.logs);
        if (update.ticker) setTicker(update.ticker);
        if (update.researchData) setResearchData(update.researchData);
        if (update.classification) setClassification(update.classification);
        if (update.selectedExperts) setSelectedExperts(update.selectedExperts);
        if (update.bullTheses) setBullTheses(update.bullTheses);
        if (update.bearTheses) setBearTheses(update.bearTheses);
        if (update.crossExamination) setCrossExamination(update.crossExamination);
        if (update.validatedEvidence) setValidatedEvidence(update.validatedEvidence);
        if (update.verdict) setVerdict(update.verdict);
        if (update.report) setReport(update.report);
        if (update.cycleCount !== undefined) setCycleCount(update.cycleCount);
        if (update.error) {
          setError(update.error);
          setIsRunning(false);
          setUpdateQueue([]);
        }
      } else if (next.type === "complete") {
        setHasCompleted(true);
        setIsRunning(false);
        setActiveNode(undefined);
        setActiveTab("memo");

        const finalVerdict = next.verdict;
        const finalTicker = next.ticker;

        if (finalVerdict && finalVerdict.decision === "PASS") {
          setPassRegistry(prev => {
            const nameLower = targetCompany.toLowerCase();
            const alreadyExists = prev.some(c => c.companyName.toLowerCase() === nameLower || c.ticker === finalTicker);
            if (alreadyExists) return prev;
            
            return [
              {
                companyName: targetCompany,
                ticker: finalTicker || targetCompany.toUpperCase().slice(0, 4),
                riskRate: Math.max(70, Math.min(99, 100 - Math.round((finalVerdict.confidenceScore || 80) * 0.2))),
                passConfidence: finalVerdict.confidenceScore || 80,
                triggerMetric: finalVerdict.topRisks?.[0] || "Risk Factors Elevated",
                primaryRisk: finalVerdict.executiveSummary || ""
              },
              ...prev
            ];
          });
        }
      }
    }, 850); // Stagger updates by 850ms on the client side

    return () => clearTimeout(timer);
  }, [updateQueue, verdict, ticker, targetCompany]);

  const handleStartAnalysis = async (companyName: string) => {
    // Reset state for new run
    setIsRunning(true);
    setHasCompleted(false);
    setError(undefined);
    setTargetCompany(companyName);
    setActiveNode("research");
    setLogs([]);
    setCycleCount(0);
    setTicker(undefined);
    setResearchData(undefined);
    setClassification(undefined);
    setSelectedExperts(undefined);
    setBullTheses(undefined);
    setBearTheses(undefined);
    setCrossExamination(undefined);
    setValidatedEvidence(undefined);
    setVerdict(undefined);
    setReport(undefined);
    setActiveTab("overview");
    setUpdateQueue([]);

    let finalDecision: string | undefined = undefined;
    let finalConfidence = 0;
    let finalTicker = "";
    let finalRisk = "";
    let finalSummary = "";

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() || ""; // Keep the last partial line

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith("data: ")) {
              const dataText = trimmedLine.substring(6).trim();
              if (dataText === "{}" || dataText === "") continue;

              try {
                const update = JSON.parse(dataText);
                setUpdateQueue(prev => [...prev, { type: "update", data: update }]);
                
                if (update.ticker) finalTicker = update.ticker;
                if (update.verdict) {
                  finalDecision = update.verdict.decision;
                  finalConfidence = update.verdict.confidenceScore;
                  finalRisk = update.verdict.topRisks?.[0] || "Risk Factors Elevated";
                  finalSummary = update.verdict.executiveSummary;
                }
              } catch (e) {
                console.error("Error parsing stream line:", e);
              }
            } else if (trimmedLine.startsWith("event: complete")) {
              setUpdateQueue(prev => [
                ...prev, 
                { 
                  type: "complete", 
                  ticker: finalTicker,
                  verdict: finalDecision === "PASS" ? {
                    decision: "PASS",
                    confidenceScore: finalConfidence,
                    topRisks: [finalRisk],
                    executiveSummary: finalSummary
                  } : null
                }
              ]);
            }
          }
        }
      }
    } catch (err: any) {
      console.error("Stream run failed:", err);
      setError(err.message || "An unexpected error occurred during execution.");
      setIsRunning(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 min-h-screen">
      
      {/* Header with Search */}
      <DashboardHeader 
        onStartAnalysis={handleStartAnalysis} 
        isRunning={isRunning} 
        hasApiKeys={hasApiKeys} 
        onReset={handleReset}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 space-y-6">
        
        {/* Error Alert Panel */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 px-4 py-3 rounded-lg flex items-start space-x-2 text-xs font-semibold">
            <AlertTriangle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold uppercase block mb-0.5">Workflow Execution Aborted</span>
              {error}
            </div>
          </div>
        )}

        {/* Dynamic State: Landing vs Dashboard Dashboard */}
        {!targetCompany ? (
          
          /* Premium Landing Layout */
          <div className="max-w-4xl mx-auto py-12 space-y-12 animate-fadeIn">
            
            {/* Tagline Pitch */}
            <div className="text-center space-y-4">
              <div className="inline-flex items-center space-x-1.5 bg-indigo-500/10 px-3 py-1 rounded-full text-indigo-400 border border-indigo-500/20 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Next-Gen LangGraph Orchestration</span>
              </div>
              <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Adversarial Multi-Agent Investment Intelligence
              </h2>
              <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                VerdictAI simulates a corporate boardroom audit. Specialized AI agents research, classify, attack (bear), and defend (bull) the target investment. A final CIO Judge weighs only verified evidence to render a decisive INVEST or PASS verdict.
              </p>
            </div>

            {/* Workflow Pipeline Explainers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="glass-panel p-5 rounded-lg border border-slate-900 space-y-3">
                <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400 w-10 h-10 flex items-center justify-center border border-blue-500/20">
                  <Cpu className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">1. Dynamic Selection</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  The Router Agent inspects the target company's business model and dynamically commissions specialized expert roles tailored exactly to its sector.
                </p>
              </div>

              <div className="glass-panel p-5 rounded-lg border border-slate-900 space-y-3">
                <div className="bg-amber-500/10 p-2 rounded-lg text-amber-400 w-10 h-10 flex items-center justify-center border border-amber-500/20">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">2. Boardroom Debate</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Parallel Bull and Bear analyst agents compete to build the strongest possible theses. An auditor cross-examines them to extract contradictions.
                </p>
              </div>

              <div className="glass-panel p-5 rounded-lg border border-slate-900 space-y-3">
                <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400 w-10 h-10 flex items-center justify-center border border-emerald-500/20">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">3. Verified Verdict</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Every claim is scored for proof strength and source reliability. Low-integrity claims are discarded before the Judge rules a final verdict.
                </p>
              </div>

            </div>

            {/* Quick Demo Help */}
            <div className="bg-slate-950 border border-slate-900/60 p-4 rounded-lg flex items-center justify-between text-xs max-w-xl mx-auto">
              <span className="text-slate-400 font-semibold">Try searching for a global ticker:</span>
              <div className="flex gap-2">
                {["Apple", "Tesla", "Pfizer", "JPMorgan"].map((company) => (
                  <button
                    key={company}
                    onClick={() => handleStartAnalysis(company)}
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold px-2.5 py-1 rounded transition-colors cursor-pointer"
                  >
                    {company} →
                  </button>
                ))}
              </div>
            </div>

            {/* Adversarial Warning Registry (High-Risk PASS Decisions) */}
            <div className="space-y-4 pt-6 border-t border-slate-900/60 animate-fadeIn">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-rose-500 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                  Adversarial Warning Registry (High-Risk PASS Decisions)
                </h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Active database of companies audited by VerdictAI and marked as **PASS** due to excessive financial exposure rates or operational risk percentages.
              </p>
              
              <div className="w-full overflow-x-auto bg-slate-950/40 border border-slate-900 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 bg-slate-950/80 font-bold text-slate-400 select-none">
                      <th className="p-3">Company</th>
                      <th className="p-3 text-center">Risk Exposure Rate</th>
                      <th className="p-3 text-center">Pass Confidence</th>
                      <th className="p-3">Trigger Metric / Rate</th>
                      <th className="p-3">Primary Risk Factor</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passRegistry.map((item) => (
                      <tr key={item.ticker} className="border-b border-slate-900/60 hover:bg-slate-900/10 text-slate-300 transition-colors">
                        <td className="p-3 font-bold flex items-center space-x-2">
                          <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-white font-extrabold">{item.ticker}</span>
                          <span>{item.companyName}</span>
                        </td>
                        <td className="p-3 text-center font-extrabold text-rose-400">
                          <div className="flex items-center justify-center space-x-1.5">
                            <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                            <span>{item.riskRate}%</span>
                          </div>
                        </td>
                        <td className="p-3 text-center font-bold text-slate-200">
                          {item.passConfidence}%
                        </td>
                        <td className="p-3 font-semibold text-rose-300">
                          {item.triggerMetric}
                        </td>
                        <td className="p-3 text-slate-400 max-w-[280px] truncate-none whitespace-pre-wrap leading-relaxed">
                          {item.primaryRisk}
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleStartAnalysis(item.companyName)}
                            className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded transition-colors text-rose-300 hover:border-rose-900/50 cursor-pointer"
                          >
                            Re-Audit →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ) : (
          
          /* Active Run Dashboard */
          <div className="space-y-6 animate-fadeIn">
            
            {/* Top Row: Flow Graph and Terminal Output Logs */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
              <div className="xl:col-span-2">
                <WorkflowGraph 
                  activeNode={activeNode} 
                  hasCompleted={hasCompleted} 
                  cycleCount={cycleCount} 
                />
              </div>
              <div>
                <ResearchProgress 
                  logs={logs} 
                  activeNode={activeNode} 
                  isRunning={isRunning} 
                />
              </div>
            </div>

            {/* Main Tabs Dashboard */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              
              {/* Tab Navigation triggers */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900 pb-2">
                <TabsList>
                  <TabsTrigger value="overview">
                    <span className="flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" /> Overview</span>
                  </TabsTrigger>
                  <TabsTrigger value="theses" disabled={!bullTheses && !bearTheses}>
                    <span className="flex items-center gap-1.5"><Cpu className="h-3.5 w-3.5" /> Boardroom Debates</span>
                  </TabsTrigger>
                  <TabsTrigger value="audit" disabled={!validatedEvidence}>
                    <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Evidence Audit</span>
                  </TabsTrigger>
                  <TabsTrigger value="memo" disabled={!verdict}>
                    <span className="flex items-center gap-1.5"><Scale className="h-3.5 w-3.5" /> Final Verdict</span>
                  </TabsTrigger>
                  <TabsTrigger value="registry">
                    <span className="flex items-center gap-1.5 text-rose-400"><AlertTriangle className="h-3.5 w-3.5" /> Warning Registry</span>
                  </TabsTrigger>
                </TabsList>
                
                {/* Active Ticker status badge */}
                {ticker && (
                  <div className="text-xs font-bold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-lg">
                    Ticker: <span className="text-white font-black">{ticker}</span>
                  </div>
                )}
              </div>

              {/* Tab contents */}
              {/* Tab 1: Overview */}
              <TabsContent value="overview">
                <CompanyOverview 
                  research={researchData} 
                  classification={classification} 
                />
              </TabsContent>

              {/* Tab 2: Boardroom Debates */}
              <TabsContent value="theses">
                <ExpertsGrid 
                  bullTheses={bullTheses} 
                  bearTheses={bearTheses} 
                />
              </TabsContent>

              {/* Tab 3: Evidence Audit */}
              <TabsContent value="audit">
                <div className="space-y-6">
                  <CrossExamination cross={crossExamination} />
                  <EvidenceValidation evidence={validatedEvidence} />
                </div>
              </TabsContent>

              {/* Tab 4: Final Verdict & Markdown Memorandum */}
              <TabsContent value="memo">
                <div className="space-y-6">
                  <FinalVerdict verdict={verdict} companyName={targetCompany} />
                  {report && (
                    <ReportViewer report={report} companyName={targetCompany} />
                  )}
                </div>
              </TabsContent>

              {/* Tab 5: Adversarial Warning Registry */}
              <TabsContent value="registry">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-rose-500 animate-pulse" />
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                      Adversarial Warning Registry (High-Risk PASS Decisions)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Active database of audited companies blacklisted from investments due to high operational liabilities or unfavorable balance sheet metrics.
                  </p>
                  
                  <div className="w-full overflow-x-auto bg-slate-950/40 border border-slate-900 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-900 bg-slate-950/80 font-bold text-slate-400 select-none">
                          <th className="p-3">Company</th>
                          <th className="p-3 text-center">Risk Exposure Rate</th>
                          <th className="p-3 text-center">Pass Confidence</th>
                          <th className="p-3">Trigger Metric / Rate</th>
                          <th className="p-3">Primary Risk Factor</th>
                          <th className="p-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {passRegistry.map((item) => (
                          <tr key={item.ticker} className="border-b border-slate-900/60 hover:bg-slate-900/10 text-slate-300 transition-colors">
                            <td className="p-3 font-bold flex items-center space-x-2">
                              <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-white font-extrabold">{item.ticker}</span>
                              <span>{item.companyName}</span>
                            </td>
                            <td className="p-3 text-center font-extrabold text-rose-400">
                              <div className="flex items-center justify-center space-x-1.5">
                                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                                <span>{item.riskRate}%</span>
                              </div>
                            </td>
                            <td className="p-3 text-center font-bold text-slate-200">
                              {item.passConfidence}%
                            </td>
                            <td className="p-3 font-semibold text-rose-300">
                              {item.triggerMetric}
                            </td>
                            <td className="p-3 text-slate-400 max-w-[280px] truncate-none whitespace-pre-wrap leading-relaxed">
                              {item.primaryRisk}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => handleStartAnalysis(item.companyName)}
                                className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded transition-colors text-rose-300 hover:border-rose-900/50 cursor-pointer"
                              >
                                Re-Audit →
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </TabsContent>

            </Tabs>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-4 px-6 text-center text-xs text-slate-600 bg-slate-950/40 mt-12 select-none print:hidden">
        VerdictAI © {new Date().getFullYear()} • Enterprise Investment Intelligence Platform
      </footer>

    </div>
  );
}
