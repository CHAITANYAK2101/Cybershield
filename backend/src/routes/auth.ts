import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { logAction } from "../middleware/logging";
import { classifySession, recordFailedAttempt } from "../utils/anomaly";

const prisma = new PrismaClient();
const router = Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email || !password) return res.status(400).json({ error: "Missing fields" });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Issue a decoy session token on invalid users
    recordFailedAttempt(`${req.ip}|${email}`);
    const sid = `decoy-${Date.now()}`;
    const token = jwt.sign(
      { sub: "decoy", role: "attacker", sessionType: "decoy_user", sid },
      process.env.JWT_SECRET || "devsecret",
      { expiresIn: "45m" }
    );
    await logAction({ sessionId: sid, ip: req.ip, action: "login-invalid-email", sessionType: "decoy_user" });
    return res.status(200).json({ token, sessionType: "decoy_user" });
  }
  const ok = await bcrypt.compare(password, user.hashedPassword);
  if (!ok) {
    recordFailedAttempt(`${req.ip}|${email}`);
    const sid = `decoy-${Date.now()}`;
    const token = jwt.sign(
      { sub: "decoy", role: "attacker", sessionType: "decoy_user", sid },
      process.env.JWT_SECRET || "devsecret",
      { expiresIn: "45m" }
    );
    await logAction({ sessionId: sid, ip: req.ip, action: "login-invalid-password", sessionType: "decoy_user" });
    return res.status(200).json({ token, sessionType: "decoy_user" });
  }

  const sessionType = classifySession({ key: `${req.ip}|${email}`, ip: req.ip });

  const sid = `${Date.now()}-${user.id}`;
  const token = jwt.sign(
    { sub: user.id, role: user.role, sessionType, sid },
    process.env.JWT_SECRET || "devsecret",
    { expiresIn: "1h" }
  );
  await logAction({ sessionId: sid, ip: req.ip, action: "login", sessionType });
  return res.json({ token, sessionType });
});

// Public registration for personal vault. New users always start as real_user sessions on success
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
  if (!email || !password) return res.status(400).json({ error: "Missing fields" });
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: "Email already registered" });
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name: name || email.split("@")[0], email, hashedPassword, role: "user" } });
  const sid = `${Date.now()}-${user.id}`;
  const token = jwt.sign(
    { sub: user.id, role: user.role, sessionType: "real_user", sid },
    process.env.JWT_SECRET || "devsecret",
    { expiresIn: "1h" }
  );
  await logAction({ sessionId: sid, ip: req.ip, action: "register", sessionType: "real_user" });
  res.status(201).json({ token, sessionType: "real_user" });
});

export default router;


