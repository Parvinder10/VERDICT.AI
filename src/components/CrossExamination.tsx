"use client";

import React from "react";
import { CrossExaminationData } from "../lib/state";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { AlertCircle, HelpCircle, FileQuestion, ArrowRightLeft } from "lucide-react";

interface CrossExaminationProps {
  cross?: CrossExaminationData;
}

export default function CrossExamination({ cross }: CrossExaminationProps) {
  if (!cross) {
    return (
      <div className="flex items-center justify-center p-8 bg-slate-900/30 border border-slate-900 rounded-lg text-slate-400 italic">
        Awaiting cross-examination audit...
      </div>
    );
  }

  const { contradictions = [], unsupportedClaims = [], weakEvidence = [], missingInfo = [], explanation } = cross;

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Overview Explanation */}
      <Card className="border-amber-500/20 bg-amber-500/5">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                Auditor Audit Summary
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {explanation || "Comparing Bull and Bear theses to identify logical contradictions, data consistency, and evidentiary support."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contradictions section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Contradictions List (Col 1 & 2) */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <ArrowRightLeft className="h-4 w-4 text-amber-500" />
            Logical Contradictions Identified ({contradictions.length})
          </h3>

          {contradictions.length === 0 ? (
            <Card className="p-4 text-center text-xs text-slate-500 italic">
              No logical contradictions detected between Bull and Bear analysts.
            </Card>
          ) : (
            contradictions.map((conflict, idx) => (
              <Card key={idx} className="border-slate-800/60">
                <CardHeader className="py-3 bg-slate-950/40 border-b border-slate-900 flex flex-row items-center justify-between">
                  <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">
                    Conflict #{idx + 1}
                  </span>
                  <Badge variant="warning">Resolution Pending</Badge>
                </CardHeader>
                <CardContent className="pt-4 space-y-3 text-xs">
                  
                  {/* Bull Claim */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 border-b border-slate-900/50 pb-2">
                    <span className="text-slate-500 font-bold uppercase tracking-wider">Bull Claim:</span>
                    <p className="sm:col-span-3 text-slate-300">"{conflict.bullClaim}"</p>
                  </div>

                  {/* Bear Claim */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 border-b border-slate-900/50 pb-2">
                    <span className="text-slate-500 font-bold uppercase tracking-wider">Bear Claim:</span>
                    <p className="sm:col-span-3 text-slate-300">"{conflict.bearClaim}"</p>
                  </div>

                  {/* Explanation of Conflict */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <span className="text-amber-500/80 font-bold uppercase tracking-wider">Contradiction:</span>
                    <p className="sm:col-span-3 text-slate-200 font-medium">{conflict.conflict}</p>
                  </div>
                  
                  {/* Resolution Tip */}
                  <div className="bg-slate-950/50 p-2 rounded border border-slate-900 text-slate-400 mt-2">
                    <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-0.5">Audit Resolution:</span>
                    {conflict.resolutionHint}
                  </div>

                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Missing Info & Unsupported Claims (Col 3) */}
        <div className="space-y-6">
          
          {/* Missing Info List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileQuestion className="h-4 w-4 text-amber-500" />
              Evidentiary Gaps ({missingInfo.length})
            </h3>
            <Card>
              <CardContent className="p-4">
                {missingInfo.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No major evidentiary gaps detected.</p>
                ) : (
                  <ul className="space-y-2.5 text-xs text-slate-300">
                    {missingInfo.map((info, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                        <span>{info}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Unsupported & Weak Evidence Claims */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-amber-500" />
              Audited Warnings ({unsupportedClaims.length + weakEvidence.length})
            </h3>
            <Card>
              <CardContent className="p-4 space-y-3 text-xs max-h-[220px] overflow-y-auto">
                {unsupportedClaims.length === 0 && weakEvidence.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">All arguments satisfy initial proof checks.</p>
                ) : (
                  <>
                    {/* Unsupported */}
                    {unsupportedClaims.map((claim, idx) => (
                      <div key={`u-${idx}`} className="border-l-2 border-red-500 pl-2.5 py-0.5 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Unverified Claim</span>
                          <span className="text-[9px] text-slate-500 uppercase">({claim.expert})</span>
                        </div>
                        <p className="text-slate-300">"{claim.claim}"</p>
                      </div>
                    ))}

                    {/* Weak Evidence */}
                    {weakEvidence.map((weak, idx) => (
                      <div key={`w-${idx}`} className="border-l-2 border-amber-500 pl-2.5 py-0.5 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Weak Evidence</span>
                          <span className="text-[9px] text-slate-500 uppercase">({weak.expert})</span>
                        </div>
                        <p className="text-slate-300">"{weak.claim}"</p>
                        <p className="text-[10px] text-slate-500 italic">Audit: {weak.evidence}</p>
                      </div>
                    ))}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

        </div>

      </div>

    </div>
  );
}
