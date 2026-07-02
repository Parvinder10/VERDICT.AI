import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "indigo";
}

export function Badge({ className = "", variant = "default", ...props }: BadgeProps) {
  const baseStyle = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";
  
  const variants = {
    default: "bg-slate-100 text-slate-900 hover:bg-slate-100/80",
    secondary: "bg-slate-800 text-slate-100 hover:bg-slate-800/80 border border-slate-700/50",
    indigo: "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30",
    destructive: "bg-red-500/20 text-red-300 border border-red-500/30",
    success: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
    warning: "bg-amber-500/20 text-amber-300 border border-amber-500/30",
    outline: "text-slate-200 border border-slate-800"
  };

  return (
    <div
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
