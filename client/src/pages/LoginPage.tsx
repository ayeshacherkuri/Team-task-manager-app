import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { useAuth } from "../lib/auth";
import { useToast } from "../lib/toast";

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || "/app";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="min-h-full grid place-items-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-orange-200 bg-white p-6 shadow-xl">
        <div className="mb-6">
          <div className="text-2xl font-semibold text-slate-900">Team Task Manager</div>
          <div className="text-sm text-slate-600">Log in to manage your team’s tasks.</div>
        </div>

        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setBusy(true);
            try {
              await login(email, password);
              toast.push({ variant: "success", title: "Welcome back", message: "You’re signed in." });
              navigate(from, { replace: true });
            } catch (err: any) {
              setError(err?.message || "Login failed");
              toast.push({ variant: "error", title: "Login failed", message: err?.message || "Please try again." });
            } finally {
              setBusy(false);
            }
          }}
        >
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error ? <div className="rounded-xl bg-rose-500/15 text-rose-200 px-3 py-2 text-sm">{error}</div> : null}

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="mt-4 text-sm text-slate-600">
          New here?{" "}
          <Link className="text-orange-600 hover:text-orange-500" to="/register">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}

