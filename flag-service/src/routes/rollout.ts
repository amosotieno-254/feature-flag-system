import { Router } from "express";
import * as flagRepo from "../data/flagRepository";

const router = Router();

// PATCH /flags/:key/rollout — set the rollout percentage
router.patch("/:key/rollout", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });

    const { percentage } = req.body;
    if (typeof percentage !== "number" || percentage < 0 || percentage > 100) {
      return res
        .status(400)
        .json({ error: "percentage must be a number between 0 and 100" });
    }

    const updated = await flagRepo.setRollout(req.params.key, percentage);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /flags/:key/rollout — read the rollout percentage
router.get("/:key/rollout", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    res.json({ percentage: flag.rolloutPercentage });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
