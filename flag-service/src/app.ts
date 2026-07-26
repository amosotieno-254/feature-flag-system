import express from "express";
import { actorParser } from "./middleware/actorParser";
import { environmentValidator } from "./middleware/environmentValidator";
import flagsRouter from "./routes/flags";
import evaluateRouter from "./routes/evaluate";
import targetingRouter from "./routes/targeting";
import rolloutRouter from "./routes/rollout";
import historyRouter from "./routes/history";

const app = express();
app.use(express.json());
app.use(actorParser);
app.use(environmentValidator);

app.use("/flags", flagsRouter);
app.use("/flags", targetingRouter);
app.use("/flags", rolloutRouter);
app.use("/evaluate", evaluateRouter);
app.use("/flags", historyRouter);

export default app;
