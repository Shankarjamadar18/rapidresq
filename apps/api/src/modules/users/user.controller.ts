import { Request, Response } from 'express';

export class UserController {
  async profile(req: Request, res: Response) {
    return res.status(200).json({
      success: true,
      message: 'User profile endpoint',
    });
  }
}