import { useEffect, useState } from "react";
import { api } from "../lib/api";
import Layout from "../components/Layout";

export default function Admin() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");
  const [metrics, setMetrics] = useState({ loginSuccess: 0, loginFailed: 0, decoyTriggers: 0 });

  useEffect(() => {
    api
      .get("/admin/logs")
      .then((r) => setLogs(r.data.logs || []))
      .catch(() => setError("Unauthorized or no logs."));
    api
      .get("/admin/metrics")
      .then((r) => setMetrics(r.data))
      .catch(() => {});
  }, []);

  const attemptsPerHour = logs.reduce((acc, l) => {
    const h = new Date(l.timestamp).getHours();
    acc[h] = (acc[h] || 0) + 1;
    return acc;
  }, {});

  return (
    <Layout sidebar={false}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <a className="btn-primary" href="http://localhost:4000/api/admin/logs/export">Export CSV</a>
        </div>
        {error && <div className="text-red-400">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="card p-4">
            <div className="text-sm text-white/60">Successful Logins (24h)</div>
            <div className="text-2xl font-semibold">{metrics.loginSuccess}</div>
          </div>
          <div className="card p-4">
            <div className="text-sm text-white/60">Failed Logins (24h)</div>
            <div className="text-2xl font-semibold">{metrics.loginFailed}</div>
          </div>
          <div className="card p-4">
            <div className="text-sm text-white/60">Decoy Triggers (24h)</div>
            <div className="text-2xl font-semibold">{metrics.decoyTriggers}</div>
          </div>
        </div>

        <div className="card p-4 flex flex-wrap gap-2">
          <button onClick={() => api.post('/admin/block-ip', { ip: '0.0.0.0' })} className="btn-primary">Block IP</button>
          <button onClick={() => api.post('/admin/rotate-key')} className="btn-primary">Rotate Key</button>
          <button onClick={() => api.post('/admin/force-logout')} className="btn-primary">Force Logout</button>
        </div>

        <div className="card p-4">
          <div className="text-sm font-semibold mb-2">Login Attempts by Hour</div>
          <div className="grid grid-cols-12 gap-2 items-end h-24">
            {Array.from({ length: 12 }).map((_, idx) => {
              const hour = (idx * 2) % 24;
              const count = attemptsPerHour[hour] || 0;
              const height = Math.min(100, count * 10);
              return (
                <div key={hour} className="flex flex-col items-center gap-1">
                  <div className="w-4 bg-gradient-to-t from-[#00BFFF] to-[#9B5DE5] rounded-sm" style={{ height: `${height}%` }} />
                  <div className="text-[10px] text-white/60">{hour}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto card">
          <table className="min-w-full text-sm">
            <thead className="text-left">
              <tr>
                <th className="p-2">Time</th>
                <th className="p-2">Session</th>
                <th className="p-2">IP</th>
                <th className="p-2">Type</th>
                <th className="p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-t border-white/10">
                  <td className="p-2">{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="p-2">{l.sessionId}</td>
                  <td className="p-2">{l.ip || "-"}</td>
                  <td className="p-2"><span className="badge">{l.sessionType}</span></td>
                  <td className="p-2">{l.action}</td>
                </tr>
              ))}
              {logs.length === 0 && !error && (
                <tr>
                  <td className="p-2" colSpan={5}>No logs.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}