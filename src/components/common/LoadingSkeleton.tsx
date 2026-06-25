"use client";

export function LoadingSkeleton({ className = "", rows = 1 }: { className?: string; rows?: number }) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-4 w-full animate-pulse rounded bg-slate-200/70" />
      ))}
    </div>
  );
}

export default LoadingSkeleton;
