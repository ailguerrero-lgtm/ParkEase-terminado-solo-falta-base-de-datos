import cors from "cors";
import express from "express";
import path from "path";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middlewares/error.middleware";
import { apiRoutes } from "./routes";

export function createApp() {
  const app = express();

  app.use(cors({
    origin: env.corsOrigin === "*" ? true : env.corsOrigin.split(",").map((origin) => origin.trim()),
    credentials: true,
  }));
  app.use(express.json());

  app.use("/api", apiRoutes);

  if (env.nodeEnv === "production") {
    const clientDist = path.resolve(__dirname, "../../dist");
    app.use(express.static(clientDist));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(clientDist, "index.html"));
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
