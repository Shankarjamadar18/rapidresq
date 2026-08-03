import { Request, Response } from "express";
import { AuthService } from "./auth.service";

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const result = await authService.register(req.body);

      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: result,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Registration failed";

      return res.status(400).json({
        success: false,
        message,
      });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const result = await authService.login(req.body);

      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Invalid email or password";

      return res.status(401).json({
        success: false,
        message,
      });
    }
  }

  // 👇 Here is where the new me() method goes 👇
  async me(req: any, res: Response) {
    try {
      const result = await authService.me(req.user._id);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed";

      return res.status(404).json({
        success: false,
        message,
      });
    }
  }
}