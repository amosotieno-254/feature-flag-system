import { Router } from "express";
import * as flagRepo from "../data/flagRepository";
import { evaluate } from "../logic/evaluator";

const router = Router();

router.get("/", async (req, res) => {
  const flagKey = req.query.flag as string;
  if (!flagKey)
    return res.status(400).json({ error: "Missing flag parameter" });
  const flag = await flagRepo.getFlagByKey(flagKey);
  const result = await evaluate(flag, flagKey, req.query.user as string);
  res.json(result);
});

export default router;
