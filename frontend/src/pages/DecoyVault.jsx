import { useEffect, useState } from "react";
import { api } from "../lib/api";
import Layout from "../components/Layout";
import VaultCard from "../components/VaultCard";
import SessionAlertBanner from "../components/SessionAlertBanner";

export default function DecoyVault() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/vault/decoy")
      .then((r) => setItems(r.data.items || []))
      .catch(() => setError("Unauthorized."));
  }, []);

  return (
    <Layout>
      <div className="space-y-4">
        <SessionAlertBanner kind="decoy" text="You are viewing a deceptive environment. All interactions are monitored." />
        <h1 className="text-2xl font-semibold">Decoy Vault</h1>
        {error && <div className="text-red-400">{error}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((i) => (
            <VaultCard key={i.id} title={i.title} mime={i.kind} honey={i.kind === 'api_key'} />
          ))}
          {items.length === 0 && !error && (
            <div className="text-white/70">No items.</div>
          )}
        </div>
      </div>
    </Layout>
  );
}