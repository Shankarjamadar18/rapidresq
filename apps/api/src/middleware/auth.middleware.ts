import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { UserRepository } from "../modules/users/user.repository";
import type { IUser } from "../modules/users/user.types";

const userRepository = new UserRepository();

export interface AuthRequest extends Request {
  user?: IUser;
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token missing",
      });
    }

    const token = authHeader.split(" ")[1];

    const payload = verifyToken(token);

    const user = await userRepository.findById(payload.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    req.user = user;

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};