/// <reference types="jest" />

import { getBucket } from "../src/logic/hashing";

describe("Phase 3 – Consistent percentage rollout", () => {
  test("determinism: same user and flag always return same bucket", () => {
    const b1 = getBucket("checkout", "user123");
    const b2 = getBucket("checkout", "user123");
    expect(b1).toBe(b2);
  });

  test("different flags assign different buckets to the same user", () => {
    const users = Array.from({ length: 1000 }, (_, i) => `user${i}`);
    const bucketsA = new Set(users.map((u) => getBucket("flagA", u)));
    const bucketsB = new Set(users.map((u) => getBucket("flagB", u)));
    expect(bucketsA).not.toEqual(bucketsB);
  });

  test("monotonicity: raising percentage only adds users, never removes", () => {
    const flag = "growth";
    const users = Array.from({ length: 500 }, (_, i) => `user${i}`);
    const isEnabled = (userId: string, percent: number) =>
      getBucket(flag, userId) < percent * 100;
    const percent20 = users.filter((u) => isEnabled(u, 20));
    const percent30 = users.filter((u) => isEnabled(u, 30));
    percent20.forEach((user) => {
      expect(percent30).toContain(user);
    });
  });

  test("0% enables no one, 100% enables everyone", () => {
    const flag = "zeroHundred";
    const users = Array.from({ length: 200 }, (_, i) => `user${i}`);
    users.forEach((user) => {
      expect(getBucket(flag, user) < 0).toBe(false);
      expect(getBucket(flag, user) < 10000).toBe(true);
    });
  });

  test("distribution approximates configured percentage within ±2%", () => {
    const flag = "distribution";
    const population = 10000;
    const targetPercent = 35;
    const users = Array.from({ length: population }, (_, i) => `user${i}`);
    const enabledCount = users.filter(
      (u) => getBucket(flag, u) < targetPercent * 100,
    ).length;
    const actualPercent = (enabledCount / population) * 100;
    expect(actualPercent).toBeGreaterThan(targetPercent - 2);
    expect(actualPercent).toBeLessThan(targetPercent + 2);
  });
});
