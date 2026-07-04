import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { AppError } from "../utils/app-error";
import { authRoutes } from "./auth.routes";
import { dashboardRoutes } from "./dashboard.routes";
import { entryRoutes } from "./entry.routes";
import { exitRoutes } from "./exit.routes";
import { paymentRoutes } from "./payment.routes";
import { profileRoutes } from "./profile.routes";
import { spaceRoutes } from "./space.routes";
import { vehicleRoutes } from "./vehicle.routes";

export const apiRoutes = Router();

apiRoutes.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", service: "ParkEase API" } });
});

apiRoutes.use("/auth", authRoutes);
apiRoutes.use(authenticate);
apiRoutes.use("/dashboard", dashboardRoutes);
apiRoutes.use("/vehicles", vehicleRoutes);
apiRoutes.use("/entries", entryRoutes);
apiRoutes.use("/exits", exitRoutes);
apiRoutes.use("/spaces", spaceRoutes);
apiRoutes.use("/payments", paymentRoutes);
apiRoutes.use("/profile", profileRoutes);

apiRoutes.use((req, _res, next) => {
  next(new AppError(404, `Ruta no encontrada: ${req.method} /api${req.path}`));
});
