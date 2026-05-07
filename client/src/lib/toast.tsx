import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

type ToastVariant = "success" | "error" | "info";

export type Toast = {
  id: string;
  title: string;
  message?: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  push: (t: Omit<Toast, "id">) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

function cls(variant: ToastVariant) {
  if (variant === "success") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-100";
  if (variant === "error") return "border-rose-500/30 bg-rose-500/10 text-rose-100";
  return "border-white/10 bg-white/5 text-slate-100";
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const toast: Toast = { id, ...t };
      setToasts((prev) => [toast, ...prev].slice(0, 4));
      window.setTimeout(() => remove(id), 3500);
    },
    [remove]
  );

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-[60] flex w-[min(420px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-2xl border px-4 py-3 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.7)] backdrop-blur ${cls(
              t.variant
            )}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.title}</div>
                {t.message ? <div className="mt-0.5 text-xs opacity-90">{t.message}</div> : null}
              </div>
              <button
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-black/10 text-sm transition hover:bg-black/20"
                onClick={() => remove(t.id)}
                aria-label="Dismiss"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

