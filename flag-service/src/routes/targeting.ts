import { Router } from "express";
import * as flagRepo from "../data/flagRepository";

const router = Router();

router.post("/:key", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    const { userId } = req.body;
    if (!userId || typeof userId !== "string") {
      return res.status(400).json({ error: "Missing or invalid userId" });
    }
    await flagRepo.addTarget(flag.id, userId);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:key", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    const users = await flagRepo.getTargetingList(flag.id);
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:key/:userId", async (req, res) => {
  try {
    const flag = await flagRepo.getFlagByKey(req.params.key);
    if (!flag) return res.status(404).json({ error: "Flag not found" });
    await flagRepo.removeTarget(flag.id, req.params.userId);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
