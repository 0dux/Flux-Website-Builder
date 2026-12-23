import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import "dotenv/config";
import express, { Request, Response } from "express";
import helmet from "helmet";
import envs from "./config/env.js";
import { auth } from "./lib/auth.js";
import projectRouter from "./routes/project.routes.js";
import userRouter from "./routes/user.routes.js";

const app = express();

const port = envs.PORT;

app.set("trust proxy", true);
app.use(helmet());
app.use(express.json({ limit: "50mb" }));

const corsOptions = {
  origin: envs.TRUSTED_ORIGINS,
  credentials: true,
};
app.use(cors(corsOptions));

// Auth routes BEFORE rate limiting
app.all("/api/auth/{*any}", toNodeHandler(auth));

app.use("/api/v1/user", userRouter);
app.use("/api/v1/project", projectRouter);

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/", (req: Request, res: Response) => {
  res.send("Server is Live!");
});

app.listen(port, (error?: Error) => {
  if (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
  console.log(`Server is running at http://localhost:${port}`);
});
