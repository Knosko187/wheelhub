import { describe, it, expect } from "vitest";
import {
  generateServerSeed,
  commitServerSeed,
  rollWheel,
  flipCoin,
  verifyFairness,
} from "@/lib/rng";

describe("RNG Functions", () => {
  it("should generate a server seed", () => {
    const seed = generateServerSeed();
    expect(seed).toBeDefined();
    expect(seed.length).toBeGreaterThan(0);
  });

  it("should commit server seed consistently", () => {
    const seed = "test-seed-123";
    const nonce = 12345;
    const hash1 = commitServerSeed(seed, nonce);
    const hash2 = commitServerSeed(seed, nonce);
    expect(hash1).toBe(hash2);
  });

  it("should roll wheel within weight range", () => {
    const seed = generateServerSeed();
    const nonce = Date.now();
    const totalWeight = 100;
    const result = rollWheel(seed, nonce, totalWeight);
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThan(totalWeight);
  });

  it("should flip coin (boolean)", () => {
    const seed = generateServerSeed();
    const nonce = Date.now();
    const result = flipCoin(seed, nonce);
    expect(typeof result).toBe("boolean");
  });

  it("should verify fairness correctly", () => {
    const seed = generateServerSeed();
    const nonce = Date.now();
    const hashCommit = commitServerSeed(seed, nonce);
    const totalWeight = 100;
    const rolledValue = rollWheel(seed, nonce, totalWeight);

    const isValid = verifyFairness(seed, nonce, hashCommit, rolledValue, totalWeight);
    expect(isValid).toBe(true);
  });

  it("should reject invalid fairness verification", () => {
    const seed = generateServerSeed();
    const nonce = Date.now();
    const hashCommit = commitServerSeed(seed, nonce);
    const wrongSeed = generateServerSeed();
    const totalWeight = 100;
    const rolledValue = rollWheel(seed, nonce, totalWeight);

    const isValid = verifyFairness(wrongSeed, nonce, hashCommit, rolledValue, totalWeight);
    expect(isValid).toBe(false);
  });
});
