import { Router } from "express";
import * as flagRepo from "../data/flagRepository";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { key, description } = req.body;
    if (!key || typeof key !== "string") {
      return res.status(400).json({ error: "Missing or invalid key" });
    }
    const existing = await flagRepo.getFlagByKey(key);
    if (existing) {
      return res.status(409).json({ error: "Flag key already exists" });
    }
    const flag = await flagRepo.createFlag(key, description || "");
    res.status(201).json(flag);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", async (_req, res) => {
  const flags = await flagRepo.listFlags();
  res.json(flags);
});

router.get("/:key", async (req, res) => {
  const flag = await flagRepo.getFlagByKey(req.params.key);
  if (!flag) return res.status(404).json({ error: "Flag not found" });
  res.json(flag);
});

router.patch("/:key", async (req, res) => {
  const { enabled } = req.body;
  if (typeof enabled !== "boolean") {
    return res.status(400).json({ error: "enabled must be a boolean" });
  }
  const flag = await flagRepo.setEnabled(req.params.key, enabled);
  if (!flag) return res.status(404).json({ error: "Flag not found" });
  res.json(flag);
});

export default router;
