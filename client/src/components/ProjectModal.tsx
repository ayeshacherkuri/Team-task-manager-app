import { useEffect, useMemo, useState } from "react";
import { Button } from "./Button";
import { Input } from "./Input";

type Props = {
  open: boolean;
  title?: string;
  initialName?: string;
  initialDescription?: string;
  confirmLabel?: string;
  busy?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: (values: { name: string; description: string }) => void | Promise<void>;
};

export function ProjectModal({
  open,
  title = "New project",
  initialName = "",
  initialDescription = "",
  confirmLabel = "Create",
  busy,
  error,
  onClose,
  onConfirm,
}: Props) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);

  const canSubmit = useMemo(() => name.trim().length >= 2, [name]);

  useEffect(() => {
    if (!open) return;
    setName(initialName);
    setDescription(initialDescription);
  }, [open, initialName, initialDescription]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close modal"
      />

      <div className="absolute inset-0 grid place-items-center p-4">
        <div className="w-full max-w-lg rounded-3xl border border-orange-200 bg-white shadow-2xl">
          <div className="flex items-start justify-between gap-4 border-b border-orange-100 px-5 py-4">
            <div className="min-w-0">
              <div className="text-base font-semibold text-slate-900">{title}</div>
              <div className="mt-0.5 text-xs text-slate-600">Title, description, members later.</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-slate-700 transition hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300/70"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <form
            className="space-y-4 px-5 py-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!canSubmit) return;
              await onConfirm({ name: name.trim(), description: description.trim() });
            }}
          >
            <Input label="Title" value={name} onChange={(e) => setName(e.target.value)} placeholder="Project Phoenix" />

            <label className="block text-left">
              <div className="mb-1 text-sm text-slate-700">Description</div>
              <textarea
                className="min-h-24 w-full resize-none rounded-2xl border border-orange-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-orange-300/70"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What’s this project about?"
              />
            </label>

            {error ? <div className="rounded-2xl bg-rose-500/15 px-3 py-2 text-sm text-rose-200">{error}</div> : null}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={!canSubmit || !!busy}>
                {busy ? "Saving..." : confirmLabel}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

