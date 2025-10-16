import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import SessionAlertBanner from "../components/SessionAlertBanner";
import { api, saveAuth, resolveDefaultRoute } from "../lib/api";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [previewKind, setPreviewKind] = useState("secure");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/login", { email, password });
      const { token, sessionType } = data || {};
      if (!token || !sessionType) {
        setError("Unexpected response from server.");
        return;
      }
      saveAuth(token, sessionType);
      navigate(resolveDefaultRoute());
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout sidebar={false}>
      <div className="mx-auto max-w-md">
        <SessionAlertBanner
          kind={previewKind}
          text={
            previewKind === "decoy"
              ? "Suspicious session traits detected. You may be routed to a monitored decoy vault."
              : previewKind === "suspicious"
              ? "We detected signals that may require additional scrutiny."
              : "Your connection appears secure. Continue to sign in."
          }
        />
        <div className="card p-6">
          <div className="mb-4">
            <h2 className="text-xl font-semibold">Sign in</h2>
            <p className="text-sm text-white/60">Access your CyberShield vault</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#00BFFF]"
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#00BFFF]"
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>
            {error && (
              <div className="text-sm text-red-400">{error}</div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <div className="mt-6">
            <div className="text-xs uppercase tracking-wider text-white/50 mb-2">Session preview</div>
            <div className="flex gap-2">
              <button onClick={() => setPreviewKind("secure")} className={`px-3 py-1 rounded border ${previewKind === "secure" ? "border-[#00BFFF] text-[#00BFFF]" : "border-white/10 text-white/70"}`}>Secure</button>
              <button onClick={() => setPreviewKind("suspicious")} className={`px-3 py-1 rounded border ${previewKind === "suspicious" ? "border-yellow-500 text-yellow-400" : "border-white/10 text-white/70"}`}>Suspicious</button>
              <button onClick={() => setPreviewKind("decoy")} className={`px-3 py-1 rounded border ${previewKind === "decoy" ? "border-[#FF4C98] text-[#FF4C98]" : "border-white/10 text-white/70"}`}>Decoy</button>
            </div>
          </div>
        </div>
        <p className="text-center text-sm text-white/50 mt-4">
          Tip: Invalid credentials will intentionally issue a decoy session for demos.
        </p>
      </div>
    </Layout>
  );
}


