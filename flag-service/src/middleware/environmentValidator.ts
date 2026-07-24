import { Request, Response, NextFunction } from "express";

// Phase 1 has no environments, so this is a pass-through
export function environmentValidator(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  next();
}
