export const PORT = parseInt(process.env.PORT || "3000", 10);
export const DB_PATH = process.env.DB_PATH || "./flags.db";
export const ENVIRONMENTS = (
  process.env.ENVIRONMENTS || "staging,production"
).split(",");
