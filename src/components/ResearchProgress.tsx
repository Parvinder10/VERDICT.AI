"use client";

import React, { useEffect, useRef } from "react";
import { Terminal, Cpu } from "lucide-react";
import { AgentLog } from "../lib/state";

interface ResearchProgressProps {
  logs: AgentLog[];
  activeNode?: string;
  isRunning: boolean;
}

export default function ResearchProgress({ logs, activeNode, isRunning }: ResearchProgressProps) {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll terminal to bottom as new logs arrive
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Helper to color code agent log prefixes
  const getLogColors = (node: string) => {
    switch (node.toLowerCase()) {
      case "system":
        return "text-slate-500 font-semibold";
      case "research":
        return "text-blue-400 font-semibold";
      case "classifier":
        return "text-purple-400 font-semibold";
      case "router":
        return "text-cyan-400 font-semibold";
      case "bull analysis":
        return "text-emerald-400 font-semibold";
      case "bear analysis":
        return "text-rose-400 font-semibold";
      case "cross examiner":
        return "text-amber-500 font-semibold";
      case "evidence validator":
        return "text-indigo-400 font-semibold";
      case "judge":
        return "text-yellow-500 font-semibold";
      case "report generator":
        return "text-pink-400 font-semibold";
      default:
        return "text-slate-300 font-semibold";
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-900 rounded-lg shadow-lg overflow-hidden">
      
      {/* Terminal Header */}
      <div className="flex items-center justify-between bg-slate-900/60 px-4 py-2 border-b border-slate-900 select-none">
        <div className="flex items-center space-x-2">
          <Terminal className="h-4 w-4 text-indigo-400" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-300">
            Adversarial Core Trace Output
          </span>
        </div>
        {isRunning && (
          <div className="flex items-center space-x-1.5">
            <Cpu className="h-3 w-3 text-indigo-400 animate-spin" />
            <span className="text-[10px] text-indigo-400 animate-pulse font-bold">
              Agent Thread Active ({activeNode})
            </span>
          </div>
        )}
      </div>

      {/* Terminal Content */}
      <div className="flex-1 p-4 font-mono text-xs overflow-y-auto max-h-[300px] min-h-[160px] bg-black/40 space-y-2.5">
        {logs.length === 0 ? (
          <div className="text-slate-600 italic flex items-center justify-center h-full">
            Ready. Enter a company name to start adversarial investment audit.
          </div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="flex items-start space-x-2 line-clamp-none whitespace-pre-wrap leading-relaxed">
              <span className="text-slate-600 select-none flex-shrink-0">
                [{log.timestamp}]
              </span>
              <span className={`${getLogColors(log.node)} select-none flex-shrink-0`}>
                [{log.node.toUpperCase()}]
              </span>
              <span className="text-slate-300 flex-1">
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>

    </div>
  );
}
