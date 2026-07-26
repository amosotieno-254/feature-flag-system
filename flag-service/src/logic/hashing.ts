import crypto from "crypto";

export function isInRollout(
  flagKey: string,
  userId: string,
  percentage: number,
): boolean {
  if (percentage <= 0) return false;
  if (percentage >= 100) return true;

  const input = `${flagKey}:${userId}`;
  const hash = crypto.createHash("sha256").update(input).digest();
  const bucket = hash.readUInt32BE(0) * 0x100000000 + hash.readUInt32BE(4);
  const bucketNumber = bucket % 10000;
  const threshold = percentage * 100;
  return bucketNumber < threshold;
}

export function getBucket(flagKey: string, userId: string): number {
  const input = `${flagKey}:${userId}`;
  const hash = crypto.createHash("sha256").update(input).digest();
  let num = 0n;
  for (let i = 0; i < 8; i++) {
    num = (num << 8n) | BigInt(hash[i]);
  }
  return Number(num % 10000n);
}
