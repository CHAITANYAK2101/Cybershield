import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { logAction } from "../middleware/logging";

const prisma = new PrismaClient();
const router = Router();

function auth(req: any, res: any, next: any) {
  const h = req.headers.authorization as string | undefined;
  if (!h) return res.status(401).json({ error: "missing token" });
  const [, token] = h.split(" ");
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "devsecret");
    next();
  } catch {
    return res.status(401).json({ error: "invalid token" });
  }
}

router.get("/vault/real", auth, async (req: any, res) => {
  if (req.user.role === "admin" || String(req.user.role || "").startsWith("admin_")) {
    return res.status(403).json({ error: "admin has no real vault" });
  }
  if (req.user.sessionType !== "real_user") return res.status(403).json({ error: "forbidden" });
  const userId = req.user.sub as string;
  const files = await prisma.realData.findMany({ where: { userId }, select: { id: true, fileName: true, mimeType: true, createdAt: true } });
  await logAction({ sessionId: req.user.sid, ip: req.ip, action: "list real files", sessionType: req.user.sessionType });
  res.json({ files });
});

router.get("/vault/decoy", auth, async (_req: any, res) => {
  const items = await prisma.honeyData.findMany({ take: 20, orderBy: { createdAt: "desc" } });
  res.json({ items });
});

export default router;


