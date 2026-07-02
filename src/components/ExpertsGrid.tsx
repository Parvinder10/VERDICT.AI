"use client";

import React from "react";
import { ThesisItem } from "../lib/state";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { ShieldAlert, ShieldCheck, Flame, BookOpen } from "lucide-react";

interface ExpertsGridProps {
  bullTheses?: ThesisItem[];
  bearTheses?: ThesisItem[];
}

export default function ExpertsGrid({ bullTheses = [], bearTheses = [] }: ExpertsGridProps) {
  
  if (bullTheses.length === 0 && bearTheses.length === 0) {
    return (
      <div className="flex items-center justify-center p-8 bg-slate-900/30 border border-slate-900 rounded-lg text-slate-400 italic">
        Awaiting expert thesis evaluations...
      </div>
    );
  }

  // Get unique expert names
  const allExperts = Array.from(
    new Set([
      ...bullTheses.map(t => t.expertName),
      ...bearTheses.map(t => t.expertName)
    ])
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="border-b border-slate-900 pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Adversarial Expert Panel Briefs
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Specialized AI models defending (Bull) and attacking (Bear) the investment case independently.
        </p>
      </div>

      {allExperts.map((expert) => {
        const bullCase = bullTheses.find(t => t.expertName === expert);
        const bearCase = bearTheses.find(t => t.expertName === expert);

        return (
          <div key={expert} className="space-y-4">
            
            {/* Expert Header Badge */}
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50" />
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                {expert}
              </h4>
            </div>

            {/* Split Grid: Bull (Left) vs Bear (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Bull Case */}
              <Card className="border-emerald-950 bg-emerald-950/5">
                <CardHeader className="pb-2 border-b border-emerald-950/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <ShieldCheck className="h-4 w-4" />
                      Investment Thesis
                    </span>
                    {bullCase && (
                      <Badge variant="success">
                        {(bullCase.confidence * 100).toFixed(0)}% Confidence
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  {bullCase ? (
                    <>
                      {/* Overarching Thesis Statement */}
                      <p className="text-xs italic text-slate-300 bg-slate-950/30 p-2.5 rounded border border-slate-900">
                        "{bullCase.claim}"
                      </p>
                      
                      {/* Detailed Reasons */}
                      <div className="space-y-2 text-xs text-slate-300">
                        <span className="text-slate-500 uppercase tracking-wide font-bold block mb-1">Supporting Arguments:</span>
                        {bullCase.evidence.split("\n").map((line, idx) => (
                          <div key={idx} className="pl-3 border-l border-emerald-500/20 py-0.5">
                            {line}
                          </div>
                        ))}
                      </div>

                      {/* Sources */}
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 border-t border-slate-900/50 pt-2.5">
                        <BookOpen className="h-3 w-3" />
                        <span>Sources: {bullCase.sources.join(", ")}</span>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No thesis provided.</p>
                  )}
                </CardContent>
              </Card>

              {/* Bear Case */}
              <Card className="border-rose-950 bg-rose-950/5">
                <CardHeader className="pb-2 border-b border-rose-950/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <ShieldAlert className="h-4 w-4" />
                      Risk & Vulnerabilities
                    </span>
                    {bearCase && (
                      <Badge variant="destructive">
                        {(bearCase.confidence * 100).toFixed(0)}% Confidence
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  {bearCase ? (
                    <>
                      {/* Overarching Risk Statement */}
                      <p className="text-xs italic text-slate-300 bg-slate-950/30 p-2.5 rounded border border-slate-900">
                        "{bearCase.claim}"
                      </p>
                      
                      {/* Detailed Reasons */}
                      <div className="space-y-2 text-xs text-slate-300">
                        <span className="text-slate-500 uppercase tracking-wide font-bold block mb-1">Risk Factors:</span>
                        {bearCase.evidence.split("\n").map((line, idx) => (
                          <div key={idx} className="pl-3 border-l border-rose-500/20 py-0.5">
                            {line}
                          </div>
                        ))}
                      </div>

                      {/* Sources */}
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 border-t border-slate-900/50 pt-2.5">
                        <BookOpen className="h-3 w-3" />
                        <span>Sources: {bearCase.sources.join(", ")}</span>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No risk thesis provided.</p>
                  )}
                </CardContent>
              </Card>

            </div>

          </div>
        );
      })}

    </div>
  );
}
