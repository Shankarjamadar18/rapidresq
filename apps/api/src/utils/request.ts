import { Request } from "express";
import { AppError } from "../core/errors/AppError";

export const getRouteParam = (request: Request, name: string): string => {
  const value = request.params[name];

  if (typeof value !== "string") {
    throw new AppError(`Invalid route parameter: ${name}`, 400);
  }

  return value;
};
