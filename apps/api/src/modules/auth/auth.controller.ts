import { Request, Response } from "express";
import type { AuthRequest } from "../../middleware/auth.middleware";
import { AuthService } from "./auth.service";
import { asyncHandler } from "../../middleware/asyncHandler";

const authService = new AuthService();

export class AuthController {
  private handleRequest<T>(
    res: Response,
    executor: () => Promise<T>,
    options: {
      successStatus: number;
      successMessage?: string;
      errorStatus: number;
      errorMessage: string;
    }
  ) {
    return executor()
      .then((data) =>
        res.status(options.successStatus).json({
          success: true,
          ...(options.successMessage ? { message: options.successMessage } : {}),
          data,
        })
      )
      .catch((error) => {
        const message =
          error instanceof Error ? error.message : options.errorMessage;

        return res.status(options.errorStatus).json({
          success: false,
          message,
        });
      });
  }

  register = asyncHandler(async (req: Request, res: Response) => {
    return this.handleRequest(res, () => authService.register(req.body), {
      successStatus: 201,
      successMessage: "User registered successfully",
      errorStatus: 400,
      errorMessage: "Registration failed",
    });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    return this.handleRequest(res, () => authService.login(req.body), {
      successStatus: 200,
      successMessage: "Login successful",
      errorStatus: 401,
      errorMessage: "Invalid email or password",
    });
  });

  me = asyncHandler(async (req: AuthRequest, res: Response) => {
    return this.handleRequest(res, () => authService.me(req.user!._id.toString()), {
      successStatus: 200,
      errorStatus: 404,
      errorMessage: "Failed",
    });
  });
}