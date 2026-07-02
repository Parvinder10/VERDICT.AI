"use client";

import React from "react";
import { VerdictData } from "../lib/state";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { ShieldCheck, ShieldAlert, ArrowUpRight, ArrowDownRight, Scale } from "lucide-react";

interface FinalVerdictProps {
  verdict?: VerdictData;
  companyName: string;
}

export default function FinalVerdict({ verdict, companyName }: FinalVerdictProps) {
  if (!verdict) {
    return (
      <div className="flex items-center justify-center p-8 bg-slate-900/30 border border-slate-900 rounded-lg text-slate-400 italic">
        Awaiting final Judge decision...
      </div>
    );
  }

  const { decision, confidenceScore, executiveSummary, topOpportunities = [], topRisks = [], reasoning } = verdict;
  const isInvest = decision === "INVEST";

  // Circular gauge config
  const radius = 35;
  const circumference = 2 * Math.PI * radius; // ~219.9
  const strokeDashoffset = circumference - (confidenceScore / 100) * circumference;

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Decisive Banner Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-stretch">
        
        {/* Banner Card */}
        <div className={`md:col-span-3 rounded-lg border p-6 flex flex-col justify-between shadow-lg ${
          isInvest 
            ? "border-emerald-500/20 bg-gradient-to-r from-emerald-950/20 to-slate-950 text-slate-100" 
            : "border-rose-500/20 bg-gradient-to-r from-rose-950/20 to-slate-950 text-slate-100"
        }`}>
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className={`p-2 rounded-lg text-white ${isInvest ? "bg-emerald-600 shadow-emerald-600/30" : "bg-rose-600 shadow-rose-600/30"} shadow-md`}>
                <Scale className="h-5 w-5" />
              </div>
              <span className="text-xs uppercase tracking-wider font-extrabold text-slate-400">
                Official Investment Decision
              </span>
            </div>
            
            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
                VERDICT: 
                <span className={isInvest ? "text-emerald-400" : "text-rose-400"}>
                  {decision}
                </span>
              </h2>
              <p className="text-sm font-semibold text-slate-200">
                Target: {companyName}
              </p>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed border-t border-slate-900/60 pt-3">
              {executiveSummary}
            </p>
          </div>
        </div>

        {/* Circular Gauge Card */}
        <Card className="flex flex-col items-center justify-center p-6 text-center">
          <span className="text-[10px] uppercase font-extrabold text-slate-500 tracking-wider mb-2">
            Verdict Confidence
          </span>
          <div className="relative h-24 w-24">
            {/* SVG circle */}
            <svg viewBox="0 0 100 100" className="h-full w-full transform -rotate-90">
              {/* Background */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="8"
                fill="transparent"
              />
              {/* Active stroke */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                className={`transition-all duration-1000 ease-out ${isInvest ? "stroke-emerald-500" : "stroke-rose-500"}`}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            {/* Centered text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-black text-white">{confidenceScore}%</span>
              <span className="text-[9px] uppercase font-bold text-slate-500">Score</span>
            </div>
          </div>
          <Badge className="mt-3.5" variant={isInvest ? "success" : "destructive"}>
            {isInvest ? "Strong Buy Signals" : "High Risk Indicators"}
          </Badge>
        </Card>

      </div>

      {/* Split Details: Opportunities & Risks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Key Drivers / Opportunities */}
        <Card className="border-slate-900">
          <CardHeader className="py-4 border-b border-slate-900">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <ArrowUpRight className="h-4.5 w-4.5" />
              Validated Growth Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ul className="space-y-3 text-xs text-slate-300">
              {topOpportunities.map((opp, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                  <span>{opp}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Major Risks */}
        <Card className="border-slate-900">
          <CardHeader className="py-4 border-b border-slate-900">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
              <ArrowDownRight className="h-4.5 w-4.5" />
              Validated Vulnerabilities & Risks
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ul className="space-y-3 text-xs text-slate-300">
              {topRisks.map((risk, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

      </div>

      {/* Detailed Judgement Reasoning */}
      <Card>
        <CardHeader className="py-4 border-b border-slate-900">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Scale className="h-4 w-4 text-indigo-400" />
            Decision Rationale & Analytical Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="text-slate-300 text-xs leading-relaxed space-y-4 whitespace-pre-wrap">
            {reasoning}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
