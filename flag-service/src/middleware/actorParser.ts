import { Request, Response, NextFunction } from "express";

export function actorParser(req: Request, _res: Response, next: NextFunction) {
  const actor = req.headers["x-actor"] as string | undefined;
  if (!actor && req.method !== "GET") {
    // Mutating requests must have an actor
    return _res.status(400).json({ error: "Missing X-Actor header" });
  }
  (req as any).actor = actor || "anonymous";
  next();
}
