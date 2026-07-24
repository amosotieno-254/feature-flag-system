import express from "express";
import { actorParser } from "./middleware/actorParser";
import flagsRouter from "./routes/flags";
import evaluateRouter from "./routes/evaluate";
import targetingRouter from "./routes/targeting";
import rolloutRouter from "./routes/rollout";

const app = express();

app.use(express.json());
app.use(actorParser);

app.use("/flags", flagsRouter);
app.use("/evaluate", evaluateRouter);
app.use("/flags", rolloutRouter);
app.use("/targeting", targetingRouter);

export default app;
