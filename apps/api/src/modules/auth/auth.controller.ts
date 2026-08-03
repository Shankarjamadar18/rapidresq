import { UserService } from '../users/user.service';

const userService = new UserService();

export class AuthController {
  async register(req, res) {
    const user = await userService.createUser(req.body);

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user,
    });
  }

  async login(req, res) {
    return res.status(200).json({
      success: true,
      message: 'Login endpoint coming soon',
    });
  }
}