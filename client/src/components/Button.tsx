import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
};

export function Button({ className = "", variant = "primary", ...props }: Props) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-orange-300/70 disabled:opacity-50 disabled:cursor-not-allowed";
  const styles =
    variant === "primary"
      ? "bg-orange-500 text-white hover:bg-orange-400 shadow-sm shadow-orange-400/30"
      : variant === "danger"
        ? "bg-rose-500 text-white hover:bg-rose-400 shadow-sm shadow-rose-500/20"
        : "bg-orange-100 text-slate-900 hover:bg-orange-200 border border-orange-200";

  return <button className={`${base} ${styles} ${className}`} {...props} />;
}

