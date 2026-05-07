import { Button } from "./Button";

export type TaskRow = {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
  dueDate: string | null;
};

type Props = {
  tasks: TaskRow[];
  onChangeStatus: (taskId: string, status: TaskRow["status"]) => void | Promise<void>;
  onDelete: (taskId: string) => void | Promise<void>;
};

function statusPill(status: TaskRow["status"]) {
  if (status === "done") return "bg-emerald-100 text-emerald-700 border-emerald-300";
  if (status === "in_progress") return "bg-orange-100 text-orange-700 border-orange-300";
  return "bg-slate-100 text-slate-700 border-slate-300";
}

function priorityPill(priority: TaskRow["priority"]) {
  if (priority === "high") return "bg-rose-100 text-rose-700 border-rose-300";
  if (priority === "medium") return "bg-orange-100 text-orange-700 border-orange-300";
  return "bg-sky-100 text-sky-700 border-sky-300";
}

export function TaskTable({ tasks, onChangeStatus, onDelete }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-orange-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-orange-50 text-xs text-slate-700">
          <tr>
            <th className="px-4 py-3 font-medium">Task</th>
            <th className="hidden px-4 py-3 font-medium md:table-cell">Status</th>
            <th className="hidden px-4 py-3 font-medium md:table-cell">Priority</th>
            <th className="hidden px-4 py-3 font-medium lg:table-cell">Due</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-slate-600">
                No tasks yet.
              </td>
            </tr>
          ) : (
            tasks.map((t) => (
              <tr key={t.id} className="group border-t border-orange-100 bg-white hover:bg-orange-50 transition">
                <td className="px-4 py-4">
                  <div className="font-medium text-slate-900">{t.title}</div>
                  {t.description ? <div className="mt-1 text-xs text-slate-600 line-clamp-2">{t.description}</div> : null}
                  <div className="mt-2 flex flex-wrap gap-2 md:hidden">
                    <span className={`inline-flex items-center rounded-full border px-2 py-1 text-[11px] ${statusPill(t.status)}`}>
                      {t.status}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-1 text-[11px] ${priorityPill(t.priority)}`}
                    >
                      {t.priority}
                    </span>
                  </div>
                </td>
                <td className="hidden px-4 py-4 md:table-cell">
                  <span className={`inline-flex items-center rounded-full border px-2 py-1 text-xs ${statusPill(t.status)}`}>
                    {t.status}
                  </span>
                </td>
                <td className="hidden px-4 py-4 md:table-cell">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-1 text-xs ${priorityPill(t.priority)}`}
                  >
                    {t.priority}
                  </span>
                </td>
                <td className="hidden px-4 py-4 text-slate-700 lg:table-cell">
                  {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <select
                      className="rounded-xl border border-orange-200 bg-white px-2 py-2 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-orange-300/70"
                      value={t.status}
                      onChange={(e) => onChangeStatus(t.id, e.target.value as TaskRow["status"])}
                    >
                      <option value="todo">todo</option>
                      <option value="in_progress">in_progress</option>
                      <option value="done">done</option>
                    </select>
                    <Button variant="danger" onClick={() => onDelete(t.id)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

