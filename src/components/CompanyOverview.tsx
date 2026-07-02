"use client";

import React from "react";
import { ResearchData, ClassificationData } from "../lib/state";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Globe, Users, TrendingUp, ShieldAlert, Layers } from "lucide-react";

interface CompanyOverviewProps {
  research?: ResearchData;
  classification?: ClassificationData;
}

export default function CompanyOverview({ research, classification }: CompanyOverviewProps) {
  if (!research) {
    return (
      <div className="flex items-center justify-center p-8 bg-slate-900/30 border border-slate-900 rounded-lg text-slate-400 italic">
        Awaiting research compiler results...
      </div>
    );
  }

  const { profile, financials, competitors, products } = research;

  // Custom CSS Bar Chart rendering helper
  const maxRevenue = Math.max(...financials.revenue.map(r => r.value), 1);
  
  const getGrowthBadgeColor = (growth: string) => {
    switch (growth) {
      case "Hyper-Growth": return "success";
      case "Moderate Growth": return "indigo";
      case "Mature": return "secondary";
      case "Declining": return "destructive";
      default: return "default";
    }
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case "Low": return "success";
      case "Medium": return "warning";
      case "High": return "destructive";
      default: return "default";
    }
  };

  const formatLargeNumber = (val: number): string => {
    if (val >= 1e9) {
      return `$${(val / 1e9).toFixed(1)}B`;
    }
    if (val >= 1e6) {
      return `$${(val / 1e6).toFixed(1)}M`;
    }
    return `$${val.toLocaleString()}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Col 1: Profile & Classification */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Core Profile Card */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-3">
                <div className="bg-slate-900 border border-slate-800 h-12 w-12 rounded-lg flex items-center justify-center text-white font-extrabold text-lg select-none">
                  {profile.ticker}
                </div>
                <div>
                  <CardTitle className="text-xl font-bold">{profile.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 mt-0.5">
                    {profile.sector} • {profile.industry}
                  </CardDescription>
                </div>
              </div>
              <div className="flex gap-2">
                {classification && (
                  <>
                    <Badge variant={getGrowthBadgeColor(classification.growthCategory)}>
                      {classification.growthCategory}
                    </Badge>
                    <Badge variant={getRiskBadgeColor(classification.riskCategory)}>
                      {classification.riskCategory} Risk
                    </Badge>
                  </>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              {profile.description}
            </p>
            
            {/* Quick Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-900 text-xs font-semibold text-slate-400">
              <div className="space-y-1">
                <span className="text-slate-500 font-medium">CEO</span>
                <p className="text-slate-200">{profile.ceo}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-500 font-medium flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Employees</span>
                <p className="text-slate-200">{profile.employees?.toLocaleString() || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-500 font-medium flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Website</span>
                <p className="text-slate-200 truncate">
                  {profile.website ? (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400 underline transition-all">
                      {profile.website.replace("https://", "").replace("www.", "")}
                    </a>
                  ) : "N/A"}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-500 font-medium">Reporting Currency</span>
                <p className="text-slate-200">USD</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Industry Classification Summary (from Classifier agent) */}
        {classification && (
          <Card>
            <CardHeader className="py-4 border-b border-slate-900">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-400" />
                Industry Classification Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-sm">
              <div className="space-y-1 bg-slate-950/40 p-3 rounded border border-slate-900">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Business Model</span>
                <p className="text-slate-200 font-medium">{classification.businessModel}</p>
              </div>
              <div className="space-y-1 bg-slate-950/40 p-3 rounded border border-slate-900">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5 text-indigo-400" /> Growth Profile</span>
                <p className="text-slate-200 font-medium">{classification.growthCategory}</p>
              </div>
              <div className="space-y-1 bg-slate-950/40 p-3 rounded border border-slate-900">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider flex items-center gap-1"><ShieldAlert className="h-3.5 w-3.5 text-rose-400" /> Risk Category</span>
                <p className="text-slate-200 font-medium">{classification.riskCategory} Volatility</p>
              </div>
            </CardContent>
          </Card>
        )}

      </div>

      {/* Col 2: Key Financial Snapshot */}
      <div>
        <Card className="h-full flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Key Valuation Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 flex-1">
            
            {/* Financial Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-lg">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Market Cap</span>
                <p className="text-base font-bold text-white mt-1">{financials.marketCap}</p>
              </div>
              <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-lg">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">P/E Ratio</span>
                <p className="text-base font-bold text-white mt-1">{financials.peRatio}</p>
              </div>
              <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-lg">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Cash Balance</span>
                <p className="text-base font-bold text-emerald-400 mt-1">{financials.cashBalance}</p>
              </div>
              <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-lg">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Total Debt</span>
                <p className="text-base font-bold text-rose-400 mt-1">{financials.totalDebt}</p>
              </div>
              <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-lg">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Debt to Equity</span>
                <p className="text-base font-bold text-white mt-1">{financials.debtToEquity || "N/A"}</p>
              </div>
              <div className="bg-slate-950/60 border border-slate-900 p-3 rounded-lg">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Profit Margin</span>
                <p className="text-base font-bold text-white mt-1">{financials.profitMargin || "N/A"}</p>
              </div>
            </div>

            {/* Custom SVG Bar Chart (Revenue 3-Year Trend) */}
            <div className="border-t border-slate-900 pt-4">
              <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block mb-3">
                3-Year Revenue & Net Income Trend
              </span>
              
              <div className="space-y-4">
                {financials.revenue.map((rev, index) => {
                  const inc = financials.netIncome[index] || { value: 0 };
                  const revPercentage = (rev.value / maxRevenue) * 100;
                  const incPercentage = (Math.max(inc.value, 0) / maxRevenue) * 100;

                  return (
                    <div key={rev.year} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-400">{rev.year}</span>
                        <span className="text-slate-200">
                          {formatLargeNumber(rev.value)} <span className="text-[10px] text-emerald-500 font-medium">({formatLargeNumber(inc.value)})</span>
                        </span>
                      </div>
                      
                      {/* Revenue Bar (indigo) */}
                      <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden relative">
                        <div 
                          className="h-full bg-indigo-500 rounded-full" 
                          style={{ width: `${revPercentage}%` }}
                        />
                      </div>
                      
                      {/* Income Bar (emerald) */}
                      <div className="h-1 w-full bg-slate-950 rounded-full overflow-hidden relative">
                        <div 
                          className="h-full bg-emerald-500 rounded-full" 
                          style={{ width: `${incPercentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-end gap-3 text-[9px] font-bold uppercase tracking-wider text-slate-500 mt-3">
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 bg-indigo-500 rounded-full" /> Revenue</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" /> Net Income</span>
              </div>
            </div>

          </CardContent>
        </Card>
      </div>

      {/* Col 3: Products and Competitors */}
      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Products Card */}
        <Card>
          <CardHeader className="py-4 border-b border-slate-900">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Key Products & Services
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex flex-wrap gap-2">
              {products.length === 0 ? (
                <span className="text-xs text-slate-500 italic">No products listed</span>
              ) : (
                products.map((product) => (
                  <span
                    key={product}
                    className="text-xs font-semibold px-3 py-1 bg-slate-900 border border-slate-800 text-slate-200 rounded-lg hover:border-slate-700 transition-colors"
                  >
                    {product}
                  </span>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Competitors Card */}
        <Card>
          <CardHeader className="py-4 border-b border-slate-900">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Primary Market Competitors
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-3">
              {competitors.length === 0 ? (
                <span className="text-xs text-slate-500 italic">No competitors listed</span>
              ) : (
                competitors.map((comp) => (
                  <div key={comp.name} className="flex justify-between items-start text-xs border-b border-slate-900/50 pb-2 last:border-b-0 last:pb-0">
                    <div>
                      <h4 className="font-bold text-slate-200">{comp.name}</h4>
                      <p className="text-slate-400 text-[10px] mt-0.5">{comp.description || "Direct competitor in industry segment."}</p>
                    </div>
                    {comp.marketCap && (
                      <span className="font-semibold text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        {comp.marketCap} MCAP
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

      </div>

    </div>
  );
}
