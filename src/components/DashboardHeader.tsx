"use client";

import React, { useState } from "react";
import { Search, Loader2, Sparkles, AlertCircle } from "lucide-react";

interface DashboardHeaderProps {
  onStartAnalysis: (companyName: string) => void;
  isRunning: boolean;
  hasApiKeys: {
    gemini: boolean;
    tavily: boolean;
  };
  onReset?: () => void;
}

export default function DashboardHeader({ onStartAnalysis, isRunning, hasApiKeys, onReset }: DashboardHeaderProps) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isRunning) {
      onStartAnalysis(inputValue.trim());
    }
  };

  return (
    <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Brand Logo & Tagline */}
        <div 
          onClick={onReset}
          className={`flex items-center space-x-3 ${onReset ? "cursor-pointer hover:opacity-90 select-none transition-all" : ""}`}
        >
          <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-indigo-600/30">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Verdict<span className="text-indigo-400">AI</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Adversarial Multi-Agent Investment Intelligence
            </p>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex-1 max-w-md relative flex items-center">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Enter company name (e.g., Apple, Tesla, Pfizer)..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isRunning}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-3 pr-10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/30 transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isRunning || !inputValue.trim()}
              className="absolute right-1 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded p-1.5 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {isRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </button>
          </div>
        </form>

        {/* API Key Status Indicators */}
        <div className="flex items-center space-x-4 text-xs font-semibold text-slate-400">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-slate-800" />
            <span>API Status:</span>
          </div>
          
          {/* Gemini API Indicator */}
          <div className="flex items-center space-x-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${hasApiKeys.gemini ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`} />
            <span className={hasApiKeys.gemini ? "text-slate-300" : "text-slate-500"}>Gemini</span>
          </div>

          {/* Tavily API Indicator */}
          <div className="flex items-center space-x-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${hasApiKeys.tavily ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`} />
            <span className={hasApiKeys.tavily ? "text-slate-300" : "text-slate-500"}>Tavily</span>
          </div>

          {!hasApiKeys.tavily && (
            <div className="hidden lg:flex items-center space-x-1 text-amber-500/80 bg-amber-500/5 px-2 py-1 rounded border border-amber-500/10">
              <AlertCircle className="h-3 w-3" />
              <span>Using simulated web search fallback</span>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
