import { Router } from "express";
import * as flagRepo from "../data/flagRepository";
import { getHistory } from "../data/auditRepository";

const router = Router();

// GET /flags/:key/history?env=staging (optional env filter)
router.get("/:key/history", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    const env = req.query.env as string | undefined;
    const history = await getHistory(req.params.key, env);
    res.json(history);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
