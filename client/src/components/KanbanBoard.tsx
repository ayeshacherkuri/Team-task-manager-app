import { Button } from "./Button";
import type { TaskRow } from "./TaskTable";

type Props = {
  tasks: TaskRow[];
  onMove: (taskId: string, status: TaskRow["status"]) => void | Promise<void>;
  onDelete: (taskId: string) => void | Promise<void>;
};

const columns: Array<{ key: TaskRow["status"]; title: string }> = [
  { key: "todo", title: "Todo" },
  { key: "in_progress", title: "In progress" },
  { key: "done", title: "Done" },
];

function colStyle(status: TaskRow["status"]) {
  if (status === "done") return "from-emerald-500/10 to-transparent border-emerald-500/20";
  if (status === "in_progress") return "from-orange-500/10 to-transparent border-orange-500/20";
  return "from-slate-500/10 to-transparent border-slate-500/20";
}

export function KanbanBoard({ tasks, onMove, onDelete }: Props) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {columns.map((c) => {
        const items = tasks.filter((t) => t.status === c.key);
        return (
          <section
            key={c.key}
            className={`rounded-2xl border bg-gradient-to-b p-4 ${colStyle(c.key)} border-orange-200 bg-white`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-900">{c.title}</div>
              <div className="text-xs text-slate-500">{items.length}</div>
            </div>

            <div className="space-y-3">
              {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-orange-200 bg-orange-50 px-3 py-6 text-center text-xs text-slate-500">
                  Drop tasks here (use status menu)
                </div>
              ) : (
                items.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-orange-200 bg-white p-4 transition hover:bg-orange-50 hover:shadow-[0_12px_30px_-18px_rgba(249,115,22,0.35)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">{t.title}</div>
                        {t.description ? (
                          <div className="mt-1 text-xs text-slate-600 line-clamp-3">
                            {t.description}
                          </div>
                        ) : null}
                      </div>
                      <Button variant="danger" onClick={() => onDelete(t.id)}>
                        Delete
                      </Button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <select
                        className="rounded-xl border border-orange-200 bg-white px-2 py-2 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-orange-300/70"
                        value={t.status}
                        onChange={(e) => onMove(t.id, e.target.value as TaskRow["status"])}
                      >
                        <option value="todo">todo</option>
                        <option value="in_progress">in_progress</option>
                        <option value="done">done</option>
                      </select>
                      <div className="text-xs text-slate-500">
                        {t.dueDate ? `Due ${new Date(t.dueDate).toLocaleDateString()}` : "No due date"}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

