import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { useAuth } from "../lib/auth";
import { useToast } from "../lib/toast";

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [teamName, setTeamName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminInviteCode, setAdminInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="min-h-full grid place-items-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-orange-200 bg-white p-6 shadow-xl">
        <div className="mb-6">
          <div className="text-2xl font-semibold text-slate-900">Create your workspace</div>
          <div className="text-sm text-slate-600">Register and your first team will be created automatically.</div>
        </div>

        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setBusy(true);
            try {
              await register({
                name,
                email,
                password,
                teamName: teamName || undefined,
                adminInviteCode: adminInviteCode || undefined,
              });
              toast.push({ variant: "success", title: "Account created", message: "Welcome to your workspace." });
              navigate("/app", { replace: true });
            } catch (err: any) {
              setError(err?.message || "Registration failed");
              toast.push({ variant: "error", title: "Signup failed", message: err?.message || "Please try again." });
            } finally {
              setBusy(false);
            }
          }}
        >
          <Input label="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input
            label="Team name (optional)"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Acme Team"
          />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hint="Min 6 characters"
            required
          />
          <Input
            label="Admin invite code (optional)"
            value={adminInviteCode}
            onChange={(e) => setAdminInviteCode(e.target.value)}
            placeholder="Ask your admin for a code"
          />

          {error ? <div className="rounded-xl bg-rose-500/15 text-rose-200 px-3 py-2 text-sm">{error}</div> : null}

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Creating..." : "Create account"}
          </Button>
        </form>

        <div className="mt-4 text-sm text-slate-600">
          Already have an account?{" "}
          <Link className="text-orange-600 hover:text-orange-500" to="/login">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

