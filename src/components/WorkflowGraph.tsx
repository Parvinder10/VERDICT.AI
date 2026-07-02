"use client";

import React, { useState } from "react";
import { 
  Database, Tag, Route, ChevronUp, ChevronDown, 
  HelpCircle, ShieldCheck, Scale, FileText, RefreshCw,
  Info
} from "lucide-react";

interface WorkflowGraphProps {
  activeNode?: string;
  hasCompleted: boolean;
  cycleCount: number;
}

interface GraphNode {
  id: string;
  label: string;
  description: string;
  role: string;
  x: number;
  y: number;
  icon: React.ReactNode;
}

export default function WorkflowGraph({ activeNode = "", hasCompleted, cycleCount }: WorkflowGraphProps) {
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);

  // Redefined node positions and rich metadata descriptions
  const nodes: GraphNode[] = [
    { 
      id: "research", 
      label: "Research Agent", 
      role: "Data Harvester",
      description: "Harvests live financials, balance sheets, competitors, news feeds, and SEC filings directly from keyless Yahoo Finance and Tavily.", 
      x: 60, y: 70, 
      icon: <Database className="h-4.5 w-4.5" /> 
    },
    { 
      id: "classify", 
      label: "Classifier Agent", 
      role: "Industry Analyst",
      description: "Evaluates business profiles and products to classify the sector, business model, volatility risk metrics, and growth segment.", 
      x: 180, y: 70, 
      icon: <Tag className="h-4.5 w-4.5" /> 
    },
    { 
      id: "router", 
      label: "Router Agent", 
      role: "Panel Coordinator",
      description: "Dynamically commissions 3 to 5 highly tailored domain experts based on the company classification, spinning up specific specialist personas.", 
      x: 300, y: 70, 
      icon: <Route className="h-4.5 w-4.5" /> 
    },
    { 
      id: "bull_analysis", 
      label: "Bull Experts", 
      role: "Growth Thesis Panel",
      description: "Dynamically selected specialists concurrently compile the strongest long-term investment case, backed by audited margins and tailwinds.", 
      x: 420, y: 25, 
      icon: <ChevronUp className="h-4.5 w-4.5" /> 
    },
    { 
      id: "bear_analysis", 
      label: "Bear Experts", 
      role: "Short-Seller Panel",
      description: "Concurrently identifies red flags, competitive margin pressures, operational liabilities, regulatory bundles, and cash drains.", 
      x: 420, y: 115, 
      icon: <ChevronDown className="h-4.5 w-4.5" /> 
    },
    { 
      id: "cross_examine", 
      label: "Auditor Agent", 
      role: "Cross-Examiner",
      description: "Adversarially cross-examines the Bull and Bear briefs to spot contradictions. Triggers a Research loop-back if vital metrics are missing.", 
      x: 540, y: 70, 
      icon: <HelpCircle className="h-4.5 w-4.5" /> 
    },
    { 
      id: "validate_evidence", 
      label: "Validator Agent", 
      role: "Evidence Fact-Checker",
      description: "Grades claims against the raw database for evidence strength and source reliability, discarding speculative or unproven assertions.", 
      x: 660, y: 70, 
      icon: <ShieldCheck className="h-4.5 w-4.5" /> 
    },
    { 
      id: "judge", 
      label: "Judge Agent", 
      role: "Chief Investment Officer",
      description: "Weighs only validated evidence, balances growth opportunities against liabilities, and rules the ultimate INVEST or PASS verdict.", 
      x: 780, y: 70, 
      icon: <Scale className="h-4.5 w-4.5" /> 
    },
    { 
      id: "generate_report", 
      label: "Report Agent", 
      role: "Memorandum Compiler",
      description: "Aggregates the entire agent state history to format a dense, publication-quality Investment Memorandum in clean Markdown.", 
      x: 900, y: 70, 
      icon: <FileText className="h-4.5 w-4.5" /> 
    }
  ];

  // Helper to determine node status
  const getNodeStatus = (nodeId: string): "active" | "completed" | "pending" => {
    if (hasCompleted) return "completed";
    if (activeNode === nodeId) return "active";

    const order = [
      "research",
      "classify",
      "router",
      "bull_analysis",
      "cross_examine",
      "validate_evidence",
      "judge",
      "generate_report"
    ];

    const activeIndex = order.indexOf(activeNode === "bear_analysis" ? "bull_analysis" : activeNode);
    let targetIndex = order.indexOf(nodeId === "bear_analysis" ? "bull_analysis" : nodeId);

    if (activeIndex > targetIndex) {
      return "completed";
    }
    return "pending";
  };

  return (
    <div className="w-full bg-slate-950/70 border border-slate-900 rounded-lg p-6 shadow-xl flex flex-col space-y-4">
      
      {/* Header Panel */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
            LangGraph Agent Thread Pipeline
          </h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Hover over nodes to inspect specialized agent responsibilities.
          </p>
        </div>
        {cycleCount > 0 && (
          <div className="flex items-center space-x-1.5 text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded text-[10px] font-bold border border-indigo-500/20 animate-pulse">
            <RefreshCw className="h-3 w-3 animate-spin" />
            <span>Audit Cycle: #{cycleCount + 1}</span>
          </div>
        )}
      </div>

      {/* SVG Canvas Grid wrapper */}
      <div className="w-full overflow-x-auto relative bg-slate-950/20 border border-slate-900/60 rounded-lg p-4">
        <div className="min-w-[950px] relative">
          <svg viewBox="0 0 960 150" className="w-full h-auto">
            
            {/* Defs for gradients, glowing filters, and grid patterns */}
            <defs>
              {/* High-Tech Grid Pattern */}
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(51, 65, 85, 0.15)" strokeWidth="0.5" />
              </pattern>

              {/* Glowing Neon Bloom Filter */}
              <filter id="neon-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Grid Background */}
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Connecting Bezier Paths */}
            {/* Research -> Classify */}
            <path d="M 60,70 Q 120,70 180,70" fill="none" stroke={getNodeStatus("classify") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("classify") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("research") === "active" ? "animate-dash" : ""} />
            
            {/* Classify -> Router */}
            <path d="M 180,70 Q 240,70 300,70" fill="none" stroke={getNodeStatus("router") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("router") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("classify") === "active" ? "animate-dash" : ""} />
            
            {/* Router -> Bull (y: 25) */}
            <path d="M 300,70 C 340,70 360,25 420,25" fill="none" stroke={getNodeStatus("bull_analysis") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("bull_analysis") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("router") === "active" ? "animate-dash" : ""} />
            
            {/* Router -> Bear (y: 115) */}
            <path d="M 300,70 C 340,70 360,115 420,115" fill="none" stroke={getNodeStatus("bear_analysis") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("bear_analysis") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("router") === "active" ? "animate-dash" : ""} />
            
            {/* Bull -> Cross (y: 70) */}
            <path d="M 420,25 C 480,25 500,70 540,70" fill="none" stroke={getNodeStatus("cross_examine") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("cross_examine") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("bull_analysis") === "active" ? "animate-dash" : ""} />
            
            {/* Bear -> Cross (y: 70) */}
            <path d="M 420,115 C 480,115 500,70 540,70" fill="none" stroke={getNodeStatus("cross_examine") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("cross_examine") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("bear_analysis") === "active" ? "animate-dash" : ""} />
            
            {/* Cross -> Validate */}
            <path d="M 540,70 Q 600,70 660,70" fill="none" stroke={getNodeStatus("validate_evidence") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("validate_evidence") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("cross_examine") === "active" ? "animate-dash" : ""} />
            
            {/* Validate -> Judge */}
            <path d="M 660,70 Q 720,70 780,70" fill="none" stroke={getNodeStatus("judge") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("judge") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("validate_evidence") === "active" ? "animate-dash" : ""} />
            
            {/* Judge -> Report */}
            <path d="M 780,70 Q 840,70 900,70" fill="none" stroke={getNodeStatus("generate_report") !== "pending" ? "#6366f1" : "#1e293b"} strokeWidth={getNodeStatus("generate_report") !== "pending" ? "2.5" : "1.5"} className={getNodeStatus("judge") === "active" ? "animate-dash" : ""} />

            {/* Loopback Path (Cross -> Research) */}
            {cycleCount > 0 && (
              <path
                d="M 540,70 C 540,140 500,145 420,145 L 180,145 C 100,145 60,140 60,70"
                fill="none"
                stroke="#6366f1"
                strokeWidth="1.5"
                strokeDasharray="4, 4"
                className={activeNode === "research" ? "animate-dash" : ""}
                opacity="0.8"
              />
            )}

            {/* Render Nodes */}
            {nodes.map((node) => {
              const status = getNodeStatus(node.id);
              let color = "bg-slate-900 text-slate-500 border-slate-800";
              let svgStroke = "#1e293b";
              let glow = false;
              let statusLabel = "Awaiting";

              if (status === "active") {
                color = "bg-indigo-600/30 text-indigo-400 border-indigo-500";
                svgStroke = "#6366f1";
                glow = true;
                statusLabel = "Active";
              } else if (status === "completed") {
                color = "bg-emerald-500/10 text-emerald-400 border-emerald-500/40";
                svgStroke = "#10b981";
                statusLabel = "Complete";
              }

              return (
                <g 
                  key={node.id} 
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredNode(node)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {/* Expanding outer wave ring for active node */}
                  {status === "active" && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="24"
                      className="ring-active"
                    />
                  )}

                  {/* Visual Node circle */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="24"
                    fill="#040815"
                    stroke={svgStroke}
                    strokeWidth={status === "active" ? "3" : "2"}
                    filter={glow ? "url(#neon-glow)" : undefined}
                    className={`transition-all duration-300 ${status === "active" ? "glow-active" : "hover:stroke-indigo-500/50"}`}
                  />
                  
                  {/* Node icon inside SVG foreignObject */}
                  <foreignObject x={node.x - 12} y={node.y - 12} width="24" height="24">
                    <div className={`w-full h-full flex items-center justify-center rounded-full ${color.split(" ")[1]} transition-colors duration-300`}>
                      {node.icon}
                    </div>
                  </foreignObject>

                  {/* Node Label */}
                  <text
                    x={node.x}
                    y={node.y + 36}
                    textAnchor="middle"
                    className={`text-[9px] font-bold tracking-wide uppercase select-none transition-colors duration-300 ${
                      status === "active"
                        ? "fill-indigo-400 font-black"
                        : status === "completed"
                        ? "fill-emerald-400"
                        : "fill-slate-500"
                    }`}
                  >
                    {node.label.split(" ")[0]}
                  </text>

                  {/* Status badge underneath */}
                  <text
                    x={node.x}
                    y={node.y + 44}
                    textAnchor="middle"
                    className={`text-[7px] font-black uppercase tracking-wider select-none ${
                      status === "active"
                        ? "fill-indigo-400 animate-pulse"
                        : status === "completed"
                        ? "fill-emerald-500/80"
                        : "fill-slate-600"
                    }`}
                  >
                    {statusLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Interactive Tooltip Card at the bottom of the graph */}
      <div className={`glass-panel rounded-lg p-3 border border-slate-900 transition-all duration-300 flex items-start space-x-2 text-xs min-h-[64px] ${
        hoveredNode ? "bg-indigo-950/15 border-indigo-500/20" : "bg-slate-900/10"
      }`}>
        <Info className={`h-4.5 w-4.5 flex-shrink-0 mt-0.5 transition-colors ${
          hoveredNode ? "text-indigo-400" : "text-slate-500"
        }`} />
        <div>
          {hoveredNode ? (
            <>
              <h4 className="font-extrabold text-slate-200">
                {hoveredNode.label} <span className="text-[10px] text-indigo-400 font-bold ml-1.5">[{hoveredNode.role}]</span>
              </h4>
              <p className="text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                {hoveredNode.description}
              </p>
            </>
          ) : (
            <>
              <h4 className="font-bold text-slate-400">Pipeline Inspector</h4>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Hover over individual node rings to view specific details about that agent's functional role, input context, and adversarial outputs.
              </p>
            </>
          )}
        </div>
      </div>

    </div>
  );
}
