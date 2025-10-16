export default function VaultCard({ title, mime = "application/octet-stream", onDownload, onView, honey = false }) {
  return (
    <div className="card p-4 group transition transform will-change-transform hover:scale-[1.02]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm text-white/60">{mime}</div>
          <div className="font-semibold text-[#e0e0e0] mt-0.5">{title}</div>
        </div>
        {honey && <span className="badge border-[#FF4C98]/40 bg-[#FF4C98]/10 text-[#FF4C98]">honeytoken</span>}
      </div>
      <div className="mt-3 flex items-center gap-2">
        {onView && (
          <button className="btn-primary px-3 py-1.5" onClick={onView}>View</button>
        )}
        {onDownload && (
          <button className="btn-primary px-3 py-1.5" onClick={onDownload}>Download</button>
        )}
      </div>
    </div>
  );
}


