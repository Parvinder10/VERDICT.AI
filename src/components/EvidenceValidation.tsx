"use client";

import React, { useState } from "react";
import { ValidatedClaim } from "../lib/state";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { Filter, ShieldAlert, ShieldCheck } from "lucide-react";

interface EvidenceValidationProps {
  evidence?: ValidatedClaim[];
}

export default function EvidenceValidation({ evidence = [] }: EvidenceValidationProps) {
  const [filterMode, setFilterMode] = useState<"all" | "approved" | "discarded">("all");

  if (evidence.length === 0) {
    return (
      <div className="flex items-center justify-center p-8 bg-slate-900/30 border border-slate-900 rounded-lg text-slate-400 italic">
        Awaiting evidence validation fact-checks...
      </div>
    );
  }

  // Filter evidence based on tab selected
  const filteredClaims = evidence.filter((claim) => {
    if (filterMode === "approved") return !claim.isDiscarded;
    if (filterMode === "discarded") return claim.isDiscarded;
    return true;
  });

  const getStrengthBadge = (strength: string) => {
    switch (strength) {
      case "Strong": return <Badge variant="success">Strong Proof</Badge>;
      case "Medium": return <Badge variant="indigo">Medium Proof</Badge>;
      case "Weak": return <Badge variant="warning">Weak Proof</Badge>;
      default: return <Badge variant="outline">{strength}</Badge>;
    }
  };

  const getReliabilityBadge = (reliability: string) => {
    switch (reliability) {
      case "High": return <Badge variant="indigo">High Source</Badge>;
      case "Medium": return <Badge variant="secondary">Medium Source</Badge>;
      case "Low": return <Badge variant="destructive">Low Source</Badge>;
      default: return <Badge variant="outline">{reliability}</Badge>;
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      
      {/* Table Header / Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-900 pb-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Fact-Checked Evidence Database
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit logs for all investment claims against public disclosures and statements.
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex items-center space-x-2 text-xs">
          <Filter className="h-3.5 w-3.5 text-slate-500" />
          <div className="flex bg-slate-950 p-0.5 rounded border border-slate-900 font-bold">
            <button
              onClick={() => setFilterMode("all")}
              className={`px-2.5 py-1 rounded cursor-pointer ${filterMode === "all" ? "bg-slate-900 text-slate-100" : "text-slate-500 hover:text-slate-300"}`}
            >
              All ({evidence.length})
            </button>
            <button
              onClick={() => setFilterMode("approved")}
              className={`px-2.5 py-1 rounded cursor-pointer ${filterMode === "approved" ? "bg-slate-900 text-slate-100" : "text-slate-500 hover:text-slate-300"}`}
            >
              Approved ({evidence.filter(c => !c.isDiscarded).length})
            </button>
            <button
              onClick={() => setFilterMode("discarded")}
              className={`px-2.5 py-1 rounded cursor-pointer ${filterMode === "discarded" ? "bg-slate-900 text-slate-100" : "text-slate-500 hover:text-slate-300"}`}
            >
              Discarded ({evidence.filter(c => c.isDiscarded).length})
            </button>
          </div>
        </div>
      </div>

      {/* Structured Table */}
      <div className="w-full overflow-x-auto bg-slate-950/20 border border-slate-900 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-900 bg-slate-950/60 font-bold text-slate-400 select-none">
              <th className="p-3">Claim</th>
              <th className="p-3">Expert</th>
              <th className="p-3 text-center">Bias</th>
              <th className="p-3">Proof Strength</th>
              <th className="p-3">Source Reliability</th>
              <th className="p-3 text-center">Score</th>
              <th className="p-3">Status</th>
              <th className="p-3">Fact-Check Audit notes</th>
            </tr>
          </thead>
          <tbody>
            {filteredClaims.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-500 italic bg-slate-900/10">
                  No claims found matching filter.
                </td>
              </tr>
            ) : (
              filteredClaims.map((claim) => (
                <tr
                  key={claim.id}
                  className={`border-b border-slate-900/60 hover:bg-slate-900/20 transition-colors ${
                    claim.isDiscarded ? "bg-red-500/[0.02] text-slate-500" : "text-slate-300"
                  }`}
                >
                  {/* Claim Text */}
                  <td className="p-3 font-medium max-w-[200px]">
                    <div className={claim.isDiscarded ? "line-through opacity-50" : ""}>
                      {claim.claim}
                    </div>
                  </td>

                  {/* Expert Name */}
                  <td className="p-3 font-semibold text-[10px] uppercase text-slate-400 select-none">
                    {claim.expert}
                  </td>

                  {/* Bias Side */}
                  <td className="p-3 text-center select-none font-bold uppercase tracking-wider">
                    {claim.side === "bull" ? (
                      <span className="text-emerald-500">BULL</span>
                    ) : (
                      <span className="text-rose-500">BEAR</span>
                    )}
                  </td>

                  {/* Proof Strength */}
                  <td className="p-3 select-none">{getStrengthBadge(claim.evidenceStrength)}</td>

                  {/* Source Reliability */}
                  <td className="p-3 select-none">{getReliabilityBadge(claim.sourceReliability)}</td>

                  {/* Confidence Score */}
                  <td className="p-3 text-center font-bold">
                    {(claim.confidence * 100).toFixed(0)}%
                  </td>

                  {/* Status Badge */}
                  <td className="p-3 select-none">
                    {claim.isDiscarded ? (
                      <span className="text-red-400 flex items-center gap-1 font-bold">
                        <ShieldAlert className="h-3.5 w-3.5" /> DISCARDED
                      </span>
                    ) : (
                      <span className="text-emerald-400 flex items-center gap-1 font-bold">
                        <ShieldCheck className="h-3.5 w-3.5" /> APPROVED
                      </span>
                    )}
                  </td>

                  {/* Audit Note */}
                  <td className="p-3 text-slate-400 text-[11px] leading-relaxed max-w-[220px]">
                    {claim.reason}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
