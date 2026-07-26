import { Router } from "express";
import * as flagRepo from "../data/flagRepository";
import { logChange } from "../data/auditRepository";

const router = Router();

// POST /flags/:key/environments/:env/targeting
router.post("/:key/environments/:env/targeting", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    const { userId } = req.body;
    if (!userId || typeof userId !== "string") {
      return res.status(400).json({ error: "Missing or invalid userId" });
    }
    await flagRepo.addTarget(flag.id, req.params.env, userId);
    await logChange(
      (req as any).actor,
      req.params.key,
      req.params.env,
      "USER_TARGETED",
      null,
      JSON.stringify({ userId }),
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /flags/:key/environments/:env/targeting/:userId
router.delete("/:key/environments/:env/targeting/:userId", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    await flagRepo.removeTarget(flag.id, req.params.env, req.params.userId);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /flags/:key/environments/:env/targeting
router.get("/:key/environments/:env/targeting", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    const users = await flagRepo.getTargetingList(flag.id, req.params.env);
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
