import * as React from "react";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  indicatorClassName?: string;
}

export function Progress({ className = "", value = 0, indicatorClassName = "", ...props }: ProgressProps) {
  // Clamp value between 0 and 100
  const clampedValue = Math.min(Math.max(value, 0), 100);

  return (
    <div
      className={`relative h-2 w-full overflow-hidden rounded-full bg-slate-800 ${className}`}
      {...props}
    >
      <div
        className={`h-full w-full flex-1 bg-indigo-500 transition-all duration-300 ${indicatorClassName}`}
        style={{ transform: `translateX(-${100 - clampedValue}%)` }}
      />
    </div>
  );
}
