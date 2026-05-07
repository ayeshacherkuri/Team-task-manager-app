import { Link } from "react-router-dom";
import { Button } from "./Button";
import { useTheme } from "../lib/theme";

type Props = {
  onOpenSidebar: () => void;
  userName?: string;
  onLogout: () => void;
};

export function Navbar({ onOpenSidebar, userName, onLogout }: Props) {
  const { theme, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-20 border-b border-orange-200 bg-white/90 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-slate-700 transition hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300/70 lg:hidden"
            aria-label="Open navigation"
          >
            <span className="text-lg leading-none">☰</span>
          </button>
          <Link to="/app" className="font-semibold tracking-tight text-slate-900">
            Team Task Manager
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {userName ? (
            <div className="hidden text-sm text-slate-600 sm:block">
              Signed in as {userName}
            </div>
          ) : null}
          <Button variant="ghost" onClick={toggle}>
            {theme === "dark" ? "Light" : "Dark"}
          </Button>
          <Button variant="ghost" onClick={onLogout}>
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}

