import { Router } from "express";
import * as flagRepo from "../data/flagRepository";
import { evaluate } from "../logic/evaluator";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const flagKey = req.query.flag as string;
    const envName = req.query.env as string;
    if (!flagKey || !envName) {
      return res.status(400).json({ error: "Missing flag or env parameter" });
    }
    const userId = req.query.user as string;

    const flag = await flagRepo.getFlagByKey(flagKey);
    const result = await evaluate(flag, flagKey, envName, userId);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
