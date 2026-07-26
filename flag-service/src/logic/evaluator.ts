import { Flag } from "../data/flagRepository";
import * as flagRepo from "../data/flagRepository";
import { getBucket } from "./hashing";

export interface EvaluationResult {
  flag: string;
  enabled: boolean;
  reason: string;
}

export async function evaluate(
  flag: Flag | undefined,
  flagKey: string,
  envName: string,
  userId?: string,
): Promise<EvaluationResult> {
  if (!flag) {
    return { flag: flagKey, enabled: false, reason: "FLAG_NOT_FOUND" };
  }

  const envConfig = await flagRepo.getEnvironmentConfig(flag.id, envName);
  if (!envConfig || !envConfig.enabled) {
    return { flag: flagKey, enabled: false, reason: "FLAG_OFF_IN_ENV" };
  }

  if (userId && (await flagRepo.isUserTargeted(flag.id, envName, userId))) {
    return { flag: flagKey, enabled: true, reason: "TARGETED" };
  }

  if (envConfig.rolloutPercentage > 0) {
    if (userId) {
      const bucket = getBucket(flagKey, userId);
      if (bucket < envConfig.rolloutPercentage * 100) {
        return { flag: flagKey, enabled: true, reason: "ROLLOUT" };
      }
    }
    return { flag: flagKey, enabled: false, reason: "ROLLOUT" };
  }

  return { flag: flagKey, enabled: true, reason: "GLOBAL_ON" };
}
