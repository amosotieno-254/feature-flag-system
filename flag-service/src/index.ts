import app from "./app";
import { PORT } from "./config";
import { getDb } from "./data/connection";

async function start() {
  await getDb();
  app.listen(PORT, () => console.log(`Flag service listening on port ${PORT}`));
}

start();
