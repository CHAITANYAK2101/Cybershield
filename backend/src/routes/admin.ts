import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const router = Router();

function auth(req: any, res: any, next: any) {
  const h = req.headers.authorization as string | undefined;
  if (!h) return res.status(401).json({ error: "missing token" });
  const [, token] = h.split(" ");
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "devsecret");
  } catch {
    return res.status(401).json({ error: "invalid token" });
  }
  const role: string = req.user.role || "user";
  const isAdmin = ["admin","admin_super","admin_analyst","admin_security"].includes(role);
  if (!isAdmin) return res.status(403).json({ error: "forbidden" });
  next();
}

router.get("/admin/logs", auth, async (_req, res) => {
  const logs = await prisma.log.findMany({ orderBy: { timestamp: "desc" }, take: 200 });
  res.json({ logs });
});

router.get("/admin/logs/export", auth, async (_req, res) => {
  const logs = await prisma.log.findMany({ orderBy: { timestamp: "desc" } });
  const header = ["id","timestamp","sessionId","ip","sessionType","action","alertType","details"]; 
  const rows = logs.map(l => [l.id, l.timestamp.toISOString(), l.sessionId, l.ip ?? "", l.sessionType, l.action, l.alertType ?? "", (l.details ?? "").replace(/\n/g, " ")]);
  const csv = [header.join(","), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(","))].join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=logs.csv");
  res.send(csv);
});

// Metrics for admin overview
router.get("/admin/metrics", auth, async (_req, res) => {
  const now = new Date();
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const logs = await prisma.log.findMany({ where: { timestamp: { gte: since } } });
  let loginSuccess = 0, loginFailed = 0, decoyTriggers = 0;
  const byHour: Record<string, number> = {};
  for (const l of logs) {
    const hour = new Date(l.timestamp).getHours();
    byHour[hour] = (byHour[hour] ?? 0) + 1;
    if (l.action === 'login') loginSuccess++;
    if (l.action?.startsWith('login-invalid')) loginFailed++;
    if (l.sessionType === 'decoy_user') decoyTriggers++;
  }
  res.json({ loginSuccess, loginFailed, decoyTriggers, byHour });
});

// Admin actions (stubs for demo)
router.post("/admin/block-ip", auth, async (req: any, res) => {
  const ip = req.body?.ip as string | undefined;
  if (!ip) return res.status(400).json({ error: 'ip required' });
  await prisma.log.create({ data: { action: 'block_ip', ip, sessionType: 'real_user', sessionId: req.user.sid, details: `Blocked by admin ${req.user.sub}` } });
  res.json({ ok: true });
});

router.post("/admin/rotate-key", auth, async (req: any, res) => {
  await prisma.log.create({ data: { action: 'rotate_key', ip: req.ip, sessionType: 'real_user', sessionId: req.user.sid, details: 'Rotation triggered from admin' } });
  res.json({ ok: true });
});

router.post("/admin/force-logout", auth, async (req: any, res) => {
  const userId = req.body?.userId as string | undefined;
  await prisma.log.create({ data: { action: 'force_logout', ip: req.ip, sessionType: 'real_user', sessionId: req.user.sid, details: userId ? `Target user ${userId}` : 'All sessions (demo)' } });
  res.json({ ok: true });
});

export default router;


