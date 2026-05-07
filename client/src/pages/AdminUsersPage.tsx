import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Button } from "../components/Button";

type UserRow = { id: string; name: string; email: string; role: "admin" | "member"; createdAt: string };

export function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setBusy(true);
    setError(null);
    try {
      const res = await api.adminListUsers();
      setUsers(res.users as UserRow[]);
    } catch (e: any) {
      setError(e?.message || "Failed to load users");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-2xl font-semibold">Admin</div>
          <div className="text-sm text-slate-300">User management (read-only)</div>
        </div>
        <Button variant="ghost" onClick={load} disabled={busy}>
          {busy ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {error ? <div className="rounded-xl bg-rose-500/15 text-rose-200 px-3 py-2 text-sm">{error}</div> : null}

      <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-left bg-white/5">
            <tr>
              <th className="px-4 py-3 font-medium text-slate-200">Name</th>
              <th className="px-4 py-3 font-medium text-slate-200">Email</th>
              <th className="px-4 py-3 font-medium text-slate-200">Role</th>
              <th className="px-4 py-3 font-medium text-slate-200">Created</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-slate-300">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-t border-white/5">
                  <td className="px-4 py-3 text-slate-100">{u.name}</td>
                  <td className="px-4 py-3 text-slate-300">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-white/5 px-2 py-1 text-xs text-slate-200">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{new Date(u.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

