import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { services } from "../services";
import { AppError } from "../utils/app-error";

interface JwtPayload {
  sub: string;
  email: string;
  role: "Administrador";
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) throw new AppError(401, "Token de autenticación requerido.");

    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
    req.user = await services.auth.getUserById(Number(decoded.sub));
    next();
  } catch (error) {
    if (error instanceof AppError) next(error);
    else next(new AppError(401, "Token inválido o expirado."));
  }
}
