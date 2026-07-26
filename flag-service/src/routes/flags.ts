import { Router } from "express";
import * as flagRepo from "../data/flagRepository";
import { logChange } from "../data/auditRepository";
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
    await logChange(
      (req as any).actor,
      key,
      null,
      "FLAG_CREATED",
      null,
      JSON.stringify(flag),
    );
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

router.patch("/:key/environments/:env", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    const { enabled } = req.body;
    if (typeof enabled !== "boolean") {
      return res.status(400).json({ error: "enabled must be a boolean" });
    }

    const prevConfig = await flagRepo.getEnvironmentConfig(
      flag.id,
      req.params.env,
    );
    const prevEnabled = prevConfig?.enabled ?? false;

    await flagRepo.setEnvironmentEnabled(flag.id, req.params.env, enabled);

    await logChange(
      (req as any).actor,
      req.params.key,
      req.params.env,
      "FLAG_TOGGLED",
      JSON.stringify({ enabled: prevEnabled }),
      JSON.stringify({ enabled }),
    );

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
