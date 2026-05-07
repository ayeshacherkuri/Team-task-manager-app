import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Card } from "../components/Card";
import { ProjectModal } from "../components/ProjectModal";
import { TaskTable, type TaskRow } from "../components/TaskTable";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { EmptyState } from "../components/EmptyState";
import { KanbanBoard } from "../components/KanbanBoard";
import { api } from "../lib/api";
import { useToast } from "../lib/toast";

type Team = { id: string; name: string };
type Task = {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
  dueDate: string | null;
};

export function DashboardPage() {
  const toast = useToast();
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const selectedTeam = useMemo(() => teams.find((t) => t.id === selectedTeamId) || null, [teams, selectedTeamId]);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTeamName, setNewTeamName] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projectBusy, setProjectBusy] = useState(false);
  const [projectError, setProjectError] = useState<string | null>(null);
  const [view, setView] = useState<"table" | "kanban">("table");

  async function refreshTeams() {
    const res = await api.listTeams();
    const mapped = res.teams.map((t) => ({ id: t.id, name: t.name }));
    setTeams(mapped);
    if (!selectedTeamId && mapped[0]) setSelectedTeamId(mapped[0].id);
  }

  async function refreshTasks(teamId: string) {
    const res = await api.listTasks(teamId);
    setTasks(res.tasks as Task[]);
  }

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        await refreshTeams();
      } catch (e: any) {
        if (mounted) setError(e?.message || "Failed to load teams");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedTeamId) return;
    refreshTasks(selectedTeamId).catch(() => {});
  }, [selectedTeamId]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-orange-200 bg-white p-6">
        <LoadingSpinner label="Loading dashboard…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-2xl font-semibold text-slate-900">Dashboard</div>
          <div className="text-sm text-slate-600">Projects, tasks, and priorities at a glance.</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            className="rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-orange-300/70"
            value={selectedTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
          >
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <Button variant="ghost" onClick={() => setProjectModalOpen(true)}>
            New project
          </Button>
          <Button
            variant="ghost"
            onClick={() => setView((v) => (v === "table" ? "kanban" : "table"))}
            disabled={!selectedTeamId}
          >
            {view === "table" ? "Kanban" : "Table"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              refreshTasks(selectedTeamId).catch(() => {});
            }}
            disabled={!selectedTeamId}
          >
            Refresh
          </Button>
        </div>
      </div>

      {error ? <div className="rounded-2xl bg-rose-500/15 text-rose-200 px-4 py-3 text-sm">{error}</div> : null}

      {teams.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Create your first project to start tracking tasks."
          actionLabel="Create project"
          onAction={() => setProjectModalOpen(true)}
        />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          title="Create project"
          subtitle="Organize work by project (members can be added later)."
          className="lg:col-span-1"
          actions={
            <Button variant="ghost" onClick={() => setProjectModalOpen(true)}>
              Open modal
            </Button>
          }
        >
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newTeamName.trim()) return;
              setError(null);
              try {
                const res = await api.createTeam({ name: newTeamName.trim() });
                setNewTeamName("");
                await refreshTeams();
                setSelectedTeamId(res.team.id);
                toast.push({ variant: "success", title: "Project created" });
              } catch (err: any) {
                setError(err?.message || "Failed to create project");
                toast.push({ variant: "error", title: "Project creation failed", message: err?.message });
              }
            }}
          >
            <Input label="Project title" value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} />
            <Button type="submit" className="w-full">
              Create
            </Button>
          </form>
        </Card>

        <Card
          title="Tasks"
          subtitle={selectedTeam ? `Project: ${selectedTeam.name}` : "No project selected"}
          className="lg:col-span-2"
        >
          <form
            className="grid gap-3 sm:grid-cols-2 mb-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!selectedTeamId) return;
              setError(null);
              try {
                await api.createTask({
                  teamId: selectedTeamId,
                  title: newTitle.trim(),
                  description: newDescription.trim(),
                });
                setNewTitle("");
                setNewDescription("");
                await refreshTasks(selectedTeamId);
                toast.push({ variant: "success", title: "Task added" });
              } catch (err: any) {
                setError(err?.message || "Failed to create task");
                toast.push({ variant: "error", title: "Task creation failed", message: err?.message });
              }
            }}
          >
            <Input label="Task title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required />
            <Input
              label="Description (optional)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full" disabled={!selectedTeamId}>
                Add task
              </Button>
            </div>
          </form>

          {view === "table" ? (
            <TaskTable
              tasks={tasks as unknown as TaskRow[]}
              onChangeStatus={async (taskId, status) => {
                try {
                  await api.updateTask(taskId, { status });
                  await refreshTasks(selectedTeamId);
                  toast.push({ variant: "success", title: "Task updated", message: `Status: ${status}` });
                } catch (e: any) {
                  toast.push({ variant: "error", title: "Update failed", message: e?.message });
                }
              }}
              onDelete={async (taskId) => {
                try {
                  await api.deleteTask(taskId);
                  await refreshTasks(selectedTeamId);
                  toast.push({ variant: "info", title: "Task deleted" });
                } catch (e: any) {
                  toast.push({ variant: "error", title: "Delete failed", message: e?.message });
                }
              }}
            />
          ) : (
            <KanbanBoard
              tasks={tasks as unknown as TaskRow[]}
              onMove={async (taskId, status) => {
                try {
                  await api.updateTask(taskId, { status });
                  await refreshTasks(selectedTeamId);
                  toast.push({ variant: "success", title: "Task updated", message: `Moved to ${status}` });
                } catch (e: any) {
                  toast.push({ variant: "error", title: "Move failed", message: e?.message });
                }
              }}
              onDelete={async (taskId) => {
                try {
                  await api.deleteTask(taskId);
                  await refreshTasks(selectedTeamId);
                  toast.push({ variant: "info", title: "Task deleted" });
                } catch (e: any) {
                  toast.push({ variant: "error", title: "Delete failed", message: e?.message });
                }
              }}
            />
          )}
        </Card>
      </div>

      <ProjectModal
        open={projectModalOpen}
        title="Create project"
        confirmLabel="Create project"
        busy={projectBusy}
        error={projectError}
        onClose={() => {
          setProjectModalOpen(false);
          setProjectError(null);
        }}
        onConfirm={async ({ name }) => {
          setProjectBusy(true);
          setProjectError(null);
          try {
            const res = await api.createTeam({ name });
            await refreshTeams();
            setSelectedTeamId(res.team.id);
            setProjectModalOpen(false);
            toast.push({ variant: "success", title: "Project created" });
          } catch (e: any) {
            setProjectError(e?.message || "Failed to create project");
          } finally {
            setProjectBusy(false);
          }
        }}
      />
    </div>
  );
}

