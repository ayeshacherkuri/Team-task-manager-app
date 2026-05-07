import { Link, NavLink } from "react-router-dom";

type Props = {
  open: boolean;
  onClose: () => void;
  isAdmin?: boolean;
};

function Item({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === "/app"}
      className={({ isActive }) =>
        `flex items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
          isActive ? "bg-orange-100 text-slate-900" : "text-slate-700 hover:bg-orange-50 hover:text-slate-900"
        }`
      }
    >
      <span>{label}</span>
      <span className="text-xs text-slate-500">→</span>
    </NavLink>
  );
}

export function Sidebar({ open, onClose, isAdmin }: Props) {
  return (
    <>
      {/* Mobile overlay */}
      <button
        type="button"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/40 transition lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-label="Close navigation"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-orange-200 bg-white backdrop-blur transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link to="/app" className="font-semibold tracking-tight text-slate-900">
            Workspace
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-slate-700 transition hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300/70 lg:hidden"
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        <nav className="px-4 sm:px-6">
          <div className="space-y-1">
            <Item to="/app" label="Dashboard" />
            {isAdmin ? <Item to="/app/admin" label="Admin" /> : null}
          </div>

          <div className="mt-6 rounded-2xl border border-orange-200 bg-orange-50 p-4">
            <div className="text-xs font-semibold text-slate-700">Tips</div>
            <div className="mt-1 text-xs text-slate-600">
              Keep projects small, ship tasks fast, and review priorities weekly.
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}

