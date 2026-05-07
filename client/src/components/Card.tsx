import React from "react";

type Props = {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

export function Card({ title, subtitle, actions, children, className = "" }: Props) {
  return (
    <section
      className={`rounded-2xl border border-orange-200 bg-white shadow-[0_10px_30px_-20px_rgba(249,115,22,0.35)] backdrop-blur-sm transition hover:shadow-[0_14px_36px_-20px_rgba(249,115,22,0.45)] ${className}`}
    >
      {(title || subtitle || actions) && (
        <div className="flex items-start justify-between gap-4 border-b border-orange-100 px-5 py-4">
          <div className="min-w-0">
            {title ? <div className="text-sm font-semibold text-slate-900">{title}</div> : null}
            {subtitle ? <div className="mt-0.5 text-xs text-slate-600">{subtitle}</div> : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      )}
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}

