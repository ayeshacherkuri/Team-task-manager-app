import React from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
};

export function Input({ label, hint, className = "", ...props }: Props) {
  return (
    <label className="block text-left">
      <div className="mb-1 text-sm text-slate-700">{label}</div>
      <input
        className={`w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-orange-300/70 ${className}`}
        {...props}
      />
      {hint ? <div className="mt-1 text-xs text-slate-500">{hint}</div> : null}
    </label>
  );
}

