import { Request, Response, NextFunction } from "express";
import { ENVIRONMENTS } from "../config";

export function environmentValidator(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const env = (req.params.env as string) || (req.query.env as string);
  if (env && !ENVIRONMENTS.includes(env)) {
    return res.status(400).json({ error: `Invalid environment: ${env}` });
  }
  next();
}
