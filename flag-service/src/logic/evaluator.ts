import { Flag } from "../data/flagRepository";
import * as flagRepo from "../data/flagRepository";
import { isInRollout } from "./hashing";

export interface EvaluationResult {
  flag: string;
  enabled: boolean;
  reason: string;
}

export async function evaluate(
  flag: Flag | undefined,
  flagKey: string,
  userId?: string,
): Promise<EvaluationResult> {
  if (!flag) {
    return { flag: flagKey, enabled: false, reason: "FLAG_NOT_FOUND" };
  }

  // 1. Flag off → off
  if (!flag.enabled) {
    return { flag: flagKey, enabled: false, reason: "FLAG_OFF" };
  }

  // 2. User targeted → on
  if (userId && (await flagRepo.isUserTargeted(flag.id, userId))) {
    return { flag: flagKey, enabled: true, reason: "TARGETED" };
  }

  // 3. Rollout percentage configured → hash decides
  if (flag.rolloutPercentage > 0 && userId) {
    const inRollout = isInRollout(flagKey, userId, flag.rolloutPercentage);
    return {
      flag: flagKey,
      enabled: inRollout,
      reason: inRollout ? "ROLLOUT" : "ROLLOUT_MISS",
    };
  }

  // 4. Flag on, no targeting, no rollout → global on
  return { flag: flagKey, enabled: true, reason: "GLOBAL_ON" };
}
