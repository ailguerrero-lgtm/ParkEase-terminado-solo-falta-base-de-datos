import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";
import { env } from "../config/env";

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  const appError = error instanceof AppError
    ? error
    : new AppError(500, "Ocurrió un error inesperado.");

  if (env.nodeEnv !== "test" && appError.statusCode >= 500) {
    console.error(error);
  }

  res.status(appError.statusCode).json({
    success: false,
    message: appError.message,
    details: appError.details,
  });
}
