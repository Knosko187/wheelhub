import * as crypto from "crypto";

/**
 * Provably fair RNG using commit-reveal scheme
 * 1. Server generates server_seed and commits hash(server_seed:nonce)
 * 2. Client provides client_seed (optional, can be empty)
 * 3. Server reveals server_seed after result
 * 4. Result: HMAC_SHA256(server_seed, "wheel:"+nonce) or "headflip:"+nonce
 */

export function generateServerSeed(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function commitServerSeed(serverSeed: string, nonce: number): string {
  const combined = `${serverSeed}:${nonce}`;
  return crypto.createHash("sha256").update(combined).digest("hex");
}

export function revealServerSeed(
  serverSeed: string,
  nonce: number
): { reveal: string; hash: string } {
  const reveal = serverSeed;
  const hash = commitServerSeed(serverSeed, nonce);
  return { reveal, hash };
}

export function rollWheel(
  serverSeed: string,
  nonce: number,
  totalWeight: number
): number {
  const hmac = crypto
    .createHmac("sha256", serverSeed)
    .update(`wheel:${nonce}`)
    .digest("hex");
  const hashValue = parseInt(hmac.substring(0, 16), 16);
  return hashValue % totalWeight;
}

export function flipCoin(serverSeed: string, nonce: number): boolean {
  const hmac = crypto
    .createHmac("sha256", serverSeed)
    .update(`headflip:${nonce}`)
    .digest("hex");
  const hashValue = parseInt(hmac.substring(0, 8), 16);
  return hashValue % 2 === 0;
}

export function verifyFairness(
  serverSeed: string,
  nonce: number,
  hashCommit: string,
  expectedResult: number | boolean,
  totalWeight?: number
): boolean {
  const computedHash = commitServerSeed(serverSeed, nonce);
  if (computedHash !== hashCommit) {
    return false;
  }

  if (typeof expectedResult === "number" && totalWeight) {
    const computedRoll = rollWheel(serverSeed, nonce, totalWeight);
    return computedRoll === expectedResult;
  } else if (typeof expectedResult === "boolean") {
    const computedFlip = flipCoin(serverSeed, nonce);
    return computedFlip === expectedResult;
  }

  return false;
}
