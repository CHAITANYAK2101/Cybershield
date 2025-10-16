import { useEffect, useState } from "react";
import { api } from "../lib/api";
import Layout from "../components/Layout";
import VaultCard from "../components/VaultCard";
import SessionAlertBanner from "../components/SessionAlertBanner";

export default function RealVault() {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api
      .get("/vault/real")
      .then((r) => setFiles(r.data.files || []))
      .catch(() => setError("Unauthorized or no files."));
  }, []);

  async function onUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post("/upload", form, { headers: { "Content-Type": "multipart/form-data" } });
      setFiles((prev) => [{ id: data.file.id, fileName: data.file.fileName, mimeType: file.type, createdAt: new Date().toISOString() }, ...prev]);
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <Layout>
      <div className="space-y-4">
        <SessionAlertBanner kind="secure" text="Your session is protected with AES encryption and JWT." />
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Real Vault</h1>
          <label className="btn-primary cursor-pointer">
            <span>{uploading ? "Uploading..." : "Upload file"}</span>
            <input type="file" className="hidden" onChange={onUpload} disabled={uploading} />
          </label>
        </div>
        {error && <div className="text-red-400">{error}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((f) => (
            <VaultCard
              key={f.id}
              title={f.fileName}
              mime={f.mimeType}
              onDownload={() => window.open(`http://localhost:4000/api/download/${f.id}`, "_blank")}
            />
          ))}
          {files.length === 0 && !error && (
            <div className="text-white/70">No files.</div>
          )}
        </div>
      </div>
    </Layout>
  );
}