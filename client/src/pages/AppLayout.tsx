import { Outlet, useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { Navbar } from "../components/Navbar";
import { Sidebar } from "../components/Sidebar";
import { useAuth } from "../lib/auth";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAdmin = useMemo(() => user?.role === "admin", [user?.role]);

  return (
    <div className="min-h-full bg-orange-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} isAdmin={isAdmin} />

      <div className="lg:pl-72">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          userName={user?.name}
          onLogout={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        />

        <main className="px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

