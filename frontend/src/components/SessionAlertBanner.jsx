export default function SessionAlertBanner({ kind = "secure", text }) {
  const map = {
    secure: { bg: "from-[#00BFFF]/20 to-[#9B5DE5]/20", glow: "shadow-[0_0_20px_#00BFFF]", label: "Secure" },
    suspicious: { bg: "from-yellow-500/20 to-orange-500/20", glow: "shadow-[0_0_20px_#f59e0b]", label: "Suspicious" },
    decoy: { bg: "from-[#FF4C98]/20 to-[#9B5DE5]/20", glow: "shadow-[0_0_20px_#FF4C98]", label: "Decoy Active" },
  };
  const k = map[kind] || map.secure;
  return (
    <div className={`w-full mb-4 rounded-lg bg-gradient-to-r ${k.bg} border border-white/10 p-3 ${k.glow}`}>
      <div className="text-sm"><span className="font-semibold mr-2">{k.label}</span>{text}</div>
    </div>
  );
}


