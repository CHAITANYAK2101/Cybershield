import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { isAuthenticated, resolveDefaultRoute } from "../lib/api";

export default function Landing() {
  const navigate = useNavigate();
  return (
    <Layout sidebar={false}>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 bg-orb" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 bg-orb" />
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="text-center space-y-5 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3">
              <span className="inline-block h-3.5 w-3.5 rounded-full bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.7)]" />
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">CyberShield</h1>
            </div>
            <p className="text-white/80 leading-relaxed">AI‑powered Deceptive Web Security Vault. Encrypt real data with AES‑256 and seamlessly divert attackers to a monitored decoy vault.</p>
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => navigate(isAuthenticated() ? resolveDefaultRoute() : "/login")} className="btn-primary">Get Started</button>
              <a href="#features" className="px-4 py-2 rounded-xl border border-white/10">Explore Features</a>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { t: 'AES‑256 Encryption', d: 'At‑rest encryption with server‑side decrypt on demand.' },
            { t: 'Deceptive Decoy Vault', d: 'Realistic honeydata and tokens to study attacker behavior.' },
            { t: 'Anomaly Detection', d: 'Rule‑based engine with ML hook for session risk scoring.' },
            { t: 'Granular Logging', d: 'Every action recorded with IP, session type, and details.' },
            { t: 'Admin Analytics', d: 'Charts for logins, decoy triggers, and IP intel.' },
            { t: 'Developer‑Friendly', d: 'REST API, JWT auth, and Prisma ORM.' },
          ].map((f) => (
            <div key={f.t} className="card p-5">
              <div className="text-lg font-semibold mb-1">{f.t}</div>
              <div className="text-white/70 text-sm">{f.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="card p-6">
          <div className="text-lg font-semibold mb-4">How it works</div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <li className="card p-4">1. User signs in. Session is scored by rules/ML.</li>
            <li className="card p-4">2. JWT issued with session_type: real or decoy.</li>
            <li className="card p-4">3. Real users go to encrypted Vault. Attackers go to Decoy.</li>
            <li className="card p-4">4. Admin monitors logs, triggers alerts, and takes actions.</li>
          </ol>
        </div>
      </section>

      {/* Screens/CTA */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="card h-56 flex items-center justify-center text-white/50">Real Vault preview</div>
          <div className="card h-56 flex items-center justify-center text-white/50">Admin Dashboard preview</div>
        </div>
        <div className="text-center mt-8">
          <button onClick={() => navigate(isAuthenticated() ? resolveDefaultRoute() : "/login")} className="btn-primary">Create your secure vault</button>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl px-4 py-10 text-center text-white/50 text-sm">
        Built for demos. Swap SQLite → PostgreSQL, plug ML, and deploy.
      </footer>
    </Layout>
  );
}


