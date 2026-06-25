import type { ReactNode } from "react";

type PlaceholderPageProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PlaceholderPage({
  title,
  description,
  children,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-sky-900">
          {title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-sky-700/90">
          {description}
        </p>
      </div>
      <div className="rounded-xl border border-dashed border-sky-200 bg-white/70 p-8 text-center text-sm text-sky-600/80">
        {children ?? "Content coming soon."}
      </div>
    </div>
  );
}
