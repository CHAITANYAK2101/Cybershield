import { Router } from "express";
import multer from "multer";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { encryptBuffer, decryptBuffer } from "../utils/crypto";
import { logAction } from "../middleware/logging";

const prisma = new PrismaClient();
const router = Router();
const upload = multer();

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

router.post("/upload", auth, upload.single("file"), async (req: any, res) => {
  if (req.user.sessionType !== "real_user") return res.status(403).json({ error: "forbidden" });
  const userId = req.user.sub as string;
  if (!req.file) return res.status(400).json({ error: "no file" });
  const enc = encryptBuffer(req.file.buffer);
  const saved = await prisma.realData.create({
    data: {
      userId,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      dataEnc: enc,
    },
    select: { id: true, fileName: true },
  });
  res.json({ ok: true, file: saved });
  await logAction({ sessionId: req.user.sid, ip: req.ip, action: `upload ${req.file.originalname}` , sessionType: req.user.sessionType });
});

router.get("/download/:id", auth, async (req: any, res) => {
  if (req.user.sessionType !== "real_user") return res.status(403).json({ error: "forbidden" });
  const userId = req.user.sub as string;
  const file = await prisma.realData.findFirst({ where: { id: req.params.id, userId } });
  if (!file) return res.status(404).json({ error: "not found" });
  const dec = decryptBuffer(Buffer.from(file.dataEnc));
  res.setHeader("Content-Type", file.mimeType);
  res.setHeader("Content-Disposition", `attachment; filename="${file.fileName}"`);
  res.send(Buffer.from(dec));
  await logAction({ sessionId: req.user.sid, ip: req.ip, action: `download ${file.fileName}`, sessionType: req.user.sessionType });
});

export default router;



