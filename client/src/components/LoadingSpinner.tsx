type Props = {
  label?: string;
  size?: "sm" | "md" | "lg";
};

export function LoadingSpinner({ label = "Loading…", size = "md" }: Props) {
  const dim = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";
  return (
    <div className="inline-flex items-center gap-2 text-slate-700">
      <span
        className={`inline-block ${dim} animate-spin rounded-full border-2 border-orange-200 border-t-orange-500`}
        aria-hidden="true"
      />
      <span className="text-sm">{label}</span>
    </div>
  );
}

