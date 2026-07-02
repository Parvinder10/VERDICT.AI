"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Download, FileText } from "lucide-react";
import { ReportData } from "../lib/state";

interface ReportViewerProps {
  report?: ReportData;
  companyName: string;
}

export default function ReportViewer({ report, companyName }: ReportViewerProps) {
  if (!report) {
    return (
      <div className="flex items-center justify-center p-8 bg-slate-900/30 border border-slate-900 rounded-lg text-slate-400 italic">
        Awaiting final report generation...
      </div>
    );
  }

  const handlePrint = () => {
    // Triggers native browser print dialog, which is styled via @media print in CSS
    window.print();
  };

  // Self-contained lightweight Markdown parser to avoid external library complexities
  const renderMarkdown = (md: string) => {
    const lines = md.split("\n");
    let inList = false;
    let listItems: React.ReactNode[] = [];
    let inTable = false;
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];

    const elements: React.ReactNode[] = [];

    const flushList = (key: string) => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`list-${key}`} className="list-disc pl-5 my-3 text-slate-300 text-xs space-y-1">
            {listItems}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    const flushTable = (key: string) => {
      if (tableHeaders.length > 0 || tableRows.length > 0) {
        elements.push(
          <div key={`table-wrapper-${key}`} className="w-full overflow-x-auto my-4 border border-slate-900 rounded-lg bg-slate-950/20">
            <table className="w-full text-left border-collapse text-xs">
              {tableHeaders.length > 0 && (
                <thead>
                  <tr className="border-b border-slate-900 bg-slate-950/60 font-bold text-slate-400">
                    {tableHeaders.map((h, i) => (
                      <th key={i} className="p-2.5">{h.trim()}</th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {tableRows.map((row, ri) => (
                  <tr key={ri} className="border-b border-slate-900/50 text-slate-300 last:border-b-0 hover:bg-slate-900/10">
                    {row.map((cell, ci) => (
                      <td key={ci} className="p-2.5">{cell.trim()}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableHeaders = [];
        tableRows = [];
        inTable = false;
      }
    };

    const parseInlineStyles = (text: string) => {
      // Very simple regex parsing for bold (**bold**)
      const parts = text.split(/(\*\*.*?\*\*)/g);
      return parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={idx} className="font-extrabold text-slate-50">{part.slice(2, -2)}</strong>;
        }
        return part;
      });
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      const lineKey = `${index}-${trimmed.slice(0, 10)}`;

      // 1. Handle Tables
      if (trimmed.startsWith("|")) {
        flushList(lineKey);
        inTable = true;
        
        // Split by pipe, ignore outer pipes
        const cells = trimmed.split("|").slice(1, -1);
        
        // Skip separator line |---|---|
        if (cells.every(c => c.trim().startsWith("-"))) {
          return;
        }

        if (tableHeaders.length === 0) {
          tableHeaders = cells;
        } else {
          tableRows.push(cells);
        }
        return;
      } else {
        if (inTable) {
          flushTable(lineKey);
        }
      }

      // 2. Handle Bullet Lists
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        inList = true;
        const content = trimmed.substring(2);
        listItems.push(<li key={`li-${lineKey}`}>{parseInlineStyles(content)}</li>);
        return;
      } else {
        if (inList) {
          flushList(lineKey);
        }
      }

      // 3. Handle Headers
      if (trimmed.startsWith("# ")) {
        elements.push(<h1 key={lineKey} className="text-xl font-black text-white mt-6 mb-3 border-b border-slate-900 pb-1">{parseInlineStyles(trimmed.substring(2))}</h1>);
        return;
      }
      if (trimmed.startsWith("## ")) {
        elements.push(<h2 key={lineKey} className="text-base font-bold text-indigo-400 mt-5 mb-2.5 uppercase tracking-wide">{parseInlineStyles(trimmed.substring(3))}</h2>);
        return;
      }
      if (trimmed.startsWith("### ")) {
        elements.push(<h3 key={lineKey} className="text-xs font-bold text-slate-300 mt-4 mb-2 uppercase tracking-wider">{parseInlineStyles(trimmed.substring(4))}</h3>);
        return;
      }

      // 4. Handle standard paragraphs
      if (trimmed === "") {
        return;
      }

      elements.push(<p key={lineKey} className="my-2.5 text-xs text-slate-300 leading-relaxed">{parseInlineStyles(trimmed)}</p>);
    });

    // Cleanup remaining items
    flushList("final");
    flushTable("final");

    return elements;
  };

  return (
    <Card className="border-slate-900 shadow-xl print-report">
      
      {/* Viewer Header */}
      <CardHeader className="py-4 border-b border-slate-900 flex flex-row items-center justify-between bg-slate-950/40 select-none print:hidden">
        <div className="flex items-center space-x-2">
          <FileText className="h-4 w-4 text-indigo-400" />
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Adversarial Investment Memorandum
          </CardTitle>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-md text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export Memo (PDF)</span>
        </button>
      </CardHeader>

      {/* Viewer Content */}
      <CardContent className="p-6 md:p-8 max-w-4xl mx-auto print:p-0">
        
        {/* Print Only Header branding */}
        <div className="hidden print:block border-b-2 border-indigo-600 pb-3 mb-6">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">VerdictAI</h1>
              <p className="text-[10px] text-slate-500 font-bold">Adversarial Multi-Agent Investment Intelligence</p>
            </div>
            <div className="text-right text-[10px] text-slate-500">
              <p>Security Audit: {companyName}</p>
              <p>Generated: {new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Render parsed markdown content */}
        <div className="prose prose-invert max-w-none print:text-black">
          {renderMarkdown(report.markdown)}
        </div>

        {/* Print Only Footer branding */}
        <div className="hidden print:block border-t border-slate-300 pt-3 mt-8 text-center text-[9px] text-slate-400">
          CONFIDENTIAL FOR INTERNAL COMMITTEE USE ONLY • POWERED BY VERDICTAI ADVERSARIAL ORCHESTRATOR
        </div>

      </CardContent>

      {/* CSS print overrides injection */}
      <style jsx global>{`
        @media print {
          /* Hide everything except the print-report container content */
          body {
            background-color: white !important;
            color: black !important;
          }
          header, 
          nav, 
          aside,
          button,
          .print\\:hidden,
          [class*="print:hidden"] {
            display: none !important;
          }
          .print-report {
            border: none !important;
            background: transparent !important;
            box-shadow: none !important;
          }
          .prose {
            color: black !important;
          }
          .prose h1, .prose h2, .prose h3, .prose strong {
            color: black !important;
          }
          .prose table {
            border-color: #cbd5e1 !important;
          }
          .prose th, .prose td {
            color: black !important;
            border-color: #cbd5e1 !important;
          }
          .prose bg-slate-950\\/20, .prose bg-slate-950\\/30 {
            background: #f1f5f9 !important;
            border-color: #cbd5e1 !important;
          }
        }
      `}</style>

    </Card>
  );
}
