import { Router } from "express";
import * as flagRepo from "../data/flagRepository";
import { logChange } from "../data/auditRepository";

const router = Router();

router.patch("/:key/environments/:env/rollout", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    const { percentage } = req.body;
    if (typeof percentage !== "number" || percentage < 0 || percentage > 100) {
      return res
        .status(400)
        .json({ error: "percentage must be a number between 0 and 100" });
    }

    // 🔥 THIS LINE MUST EXIST (fetch current config before changing)
    const prevConfig = await flagRepo.getEnvironmentConfig(
      flag.id,
      req.params.env,
    );
    const prevPercentage = prevConfig?.rolloutPercentage ?? 0;

    await flagRepo.setRolloutPercentage(flag.id, req.params.env, percentage);

    await logChange(
      (req as any).actor,
      req.params.key,
      req.params.env,
      "ROLLOUT_CHANGED",
      JSON.stringify({ rolloutPercentage: prevPercentage }),
      JSON.stringify({ rolloutPercentage: percentage }),
    );

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
