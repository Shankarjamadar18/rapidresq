import { UserRepository } from '../users/user.repository';
import { RegisterUserDto } from './auth.types';
import { generateToken } from '../../utils/jwt';

export class AuthService {
  private userRepository = new UserRepository();

  async register(data: RegisterUserDto) {
    const existingEmail = await this.userRepository.findByEmail(data.email);

    if (existingEmail) {
      throw new Error('Email already exists');
    }

    const existingPhone = await this.userRepository.findByPhone(data.phone);

    if (existingPhone) {
      throw new Error('Phone number already exists');
    }

    const user = await this.userRepository.create(data);

    const token = generateToken({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
      },
    };
  }
}