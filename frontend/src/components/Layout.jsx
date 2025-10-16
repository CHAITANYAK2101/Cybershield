import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getRole, isAuthenticated, clearAuth, resolveDefaultRoute } from "../lib/api";

export default function Layout({ children, sidebar = true }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const authed = isAuthenticated();
  return (
    <div className="min-h-screen bg-black text-[#e0e0e0]">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="inline-block h-3 w-3 rounded-full bg-[#00BFFF]" />
            CyberShield
          </Link>
          <button className="md:hidden rounded-lg border border-white/10 px-2 py-1 text-sm" onClick={() => setMenuOpen((v) => !v)}>
            Menu
          </button>
          <nav className="hidden md:flex items-center gap-4 text-sm">
            {getRole() !== "admin" && (
              <>
                <Link to="/vault/real" className="hover:text-[#00BFFF]">Real Vault</Link>
                <Link to="/vault/decoy" className="hover:text-[#9B5DE5]">Decoy Vault</Link>
              </>
            )}
            {getRole() === "admin" && (
              <Link to="/admin" className="hover:text-[#FF4C98]">Admin</Link>
            )}
            <Link to="/" className="hover:text-white/70">Home</Link>
            {authed ? (
              <button onClick={() => { clearAuth(); navigate("/"); }} className="px-2 py-1 rounded border border-white/10">Logout</button>
            ) : (
              <button onClick={() => navigate(resolveDefaultRoute())} className="px-2 py-1 rounded border border-white/10">Get Started</button>
            )}
          </nav>
        </div>
        {menuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0a0a0a]">
            <div className="mx-auto max-w-6xl px-4 py-2 flex flex-col gap-2 text-sm">
              {getRole() !== "admin" && (
                <>
                  <Link onClick={() => setMenuOpen(false)} to="/vault/real" className="hover:text-[#00BFFF]">Real Vault</Link>
                  <Link onClick={() => setMenuOpen(false)} to="/vault/decoy" className="hover:text-[#9B5DE5]">Decoy Vault</Link>
                </>
              )}
              {getRole() === "admin" && (
                <Link onClick={() => setMenuOpen(false)} to="/admin" className="hover:text-[#FF4C98]">Admin</Link>
              )}
              <Link onClick={() => setMenuOpen(false)} to="/" className="hover:text-white/70">Home</Link>
              {authed ? (
                <button onClick={() => { setMenuOpen(false); clearAuth(); navigate("/"); }} className="text-left px-2 py-1 rounded border border-white/10">Logout</button>
              ) : (
                <button onClick={() => { setMenuOpen(false); navigate(resolveDefaultRoute()); }} className="text-left px-2 py-1 rounded border border-white/10">Get Started</button>
              )}
            </div>
          </div>
        )}
      </header>
      <div className={sidebar ? "mx-auto max-w-6xl px-4 py-6 grid grid-cols-1 md:grid-cols-[_240px_1fr] gap-6" : "mx-auto max-w-6xl px-4 py-6"}>
        {sidebar && (
          <aside className="hidden md:block">
            <div className="card p-4 sticky top-16">
              <div className="text-xs uppercase tracking-wider text-white/50 mb-2">Sections</div>
              <ul className="space-y-2 text-sm">
                <li><Link to="/vault/real" className="hover:text-[#00BFFF]">Files</Link></li>
                <li><a className="text-white/40 pointer-events-none">Transactions</a></li>
                <li><a className="text-white/40 pointer-events-none">Profile</a></li>
              </ul>
            </div>
          </aside>
        )}
        <main className={sidebar ? "min-w-0" : ""}>{children}</main>
      </div>
    </div>
  );
}



