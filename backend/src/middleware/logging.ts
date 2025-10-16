import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function logAction(opts: {
  sessionId?: string;
  ip?: string | null;
  action: string;
  sessionType: string;
  alertType?: string | null;
  details?: string | null;
}) {
  try {
    await prisma.log.create({
      data: {
        sessionId: opts.sessionId || "-",
        ip: opts.ip || null,
        action: opts.action,
        sessionType: opts.sessionType,
        alertType: opts.alertType || null,
        details: opts.details || null,
      },
    });
  } catch (e) {
    // ignore logging errors to not block the request path
  }
}

export function requestLogger(req: any, _res: any, next: any) {
  const ip = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || null;
  const session = req.user as any | undefined;
  logAction({
    sessionId: session?.sid || "-",
    ip,
    action: `${req.method} ${req.path}`,
    sessionType: session?.sessionType || "unknown",
  });
  next();
}


