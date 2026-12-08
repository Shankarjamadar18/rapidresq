import { UserRepository } from "../users/user.repository";
import { RegisterUserDto, LoginDto } from "./auth.types";
import { generateToken } from "../../utils/jwt";
import { comparePassword } from "../../utils/password";
import { UserRole } from "../users/user.types";

export class AuthService {
  private userRepository = new UserRepository();

  async register(data: RegisterUserDto) {
    const existingEmail = await this.userRepository.findByEmail(data.email);

    if (existingEmail) {
      throw new Error("Email already exists");
    }

    const existingPhone = await this.userRepository.findByPhone(data.phone);

    if (existingPhone) {
      throw new Error("Phone number already exists");
    }

    const user = await this.userRepository.create({ ...data, role: UserRole.CITIZEN });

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
        responderApplicationStatus: user.responderApplicationStatus,
        responderApplicationRejectionReason: user.responderApplication?.rejectionReason,
        isVerified: user.isVerified,
      },
    };
  }

  async login(data: LoginDto) {
    const user = await this.userRepository.findByEmail(data.email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isPasswordValid = await comparePassword(
      data.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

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
        responderApplicationStatus: user.responderApplicationStatus,
        responderApplicationRejectionReason: user.responderApplication?.rejectionReason,
        isVerified: user.isVerified,
      },
    };
  }

  // 👇 Here is where the new me() method goes 👇
  async me(userId: string) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    return {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      responderApplicationStatus: user.responderApplicationStatus,
      responderApplicationRejectionReason: user.responderApplication?.rejectionReason,
      profileImage: user.profileImage,
      isVerified: user.isVerified,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}
