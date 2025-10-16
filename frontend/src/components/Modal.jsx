export default function Modal({ open, title, children, onClose, actions }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative card w-full max-w-md p-6 animate-in fade-in slide-in-from-bottom-2">
        <div className="text-lg font-semibold mb-3">{title}</div>
        <div className="text-white/80 mb-4">{children}</div>
        <div className="flex items-center justify-end gap-2">
          <button className="px-3 py-1.5 rounded-lg border border-white/10" onClick={onClose}>Cancel</button>
          {actions}
        </div>
      </div>
    </div>
  );
}


