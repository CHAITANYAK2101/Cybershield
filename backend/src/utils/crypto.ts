import crypto from "crypto";

const AES_KEY = (process.env.AES_KEY || "0123456789abcdef0123456789abcdef").slice(0, 32);
const AES_IV = (process.env.AES_IV || "0123456789abcdef").slice(0, 16);

export function encryptBuffer(plain: Buffer): Buffer {
  const cipher = crypto.createCipheriv("aes-256-cbc", Buffer.from(AES_KEY), Buffer.from(AES_IV));
  const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
  return enc;
}

export function decryptBuffer(enc: Buffer): Buffer {
  const decipher = crypto.createDecipheriv("aes-256-cbc", Buffer.from(AES_KEY), Buffer.from(AES_IV));
  const dec = Buffer.concat([decipher.update(enc), decipher.final()]);
  return dec;
}


