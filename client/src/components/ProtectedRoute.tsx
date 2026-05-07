import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";

export function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: Array<"admin" | "member"> }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="text-slate-300 p-6">Loading…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) {
    return <div className="p-6 text-slate-300">Forbidden: insufficient permissions.</div>;
  }
  return <>{children}</>;
}

