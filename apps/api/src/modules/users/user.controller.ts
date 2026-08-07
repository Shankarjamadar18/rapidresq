import { Request, Response } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';

export class UserController {
  profile = asyncHandler(async (req: Request, res: Response) => {
    return res.status(200).json({
      success: true,
      message: 'User profile endpoint',
    });
  });
}