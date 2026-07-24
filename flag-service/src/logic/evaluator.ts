import { Flag } from "../data/flagRepository";
import * as flagRepo from "../data/flagRepository";

export interface EvaluationResult {
  flag: string;
  enabled: boolean;
  reason: string;
}

export async function evaluate(
  flag: Flag | undefined,
  flagKey: string,
  user_id?: string,
): Promise<EvaluationResult> {
  if (!flag) {
    return { flag: flagKey, enabled: false, reason: "FLAG_NOT_FOUND" };
  }
  if (!flag.enabled) {
    return { flag: flagKey, enabled: false, reason: "FLAG_OFF" };
  }

  if (user_id && (await flagRepo.isUserTargeted(flag.id, user_id))) {
    return { flag: flagKey, enabled: true, reason: "TARGETED" };
  }
  return { flag: flagKey, enabled: true, reason: "GLOBAL_ON" };
}
