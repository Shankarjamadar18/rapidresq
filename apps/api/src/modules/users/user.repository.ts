import { User } from './user.model';
import { IUser } from './user.types';

export class UserRepository {
  async create(data: Partial<IUser>) {
    return User.create(data);
  }

  async findByEmail(email: string) {
    return User.findOne({ email });
  }

  async findByPhone(phone: string) {
    return User.findOne({ phone });
  }

  async findById(id: string) {
    return User.findById(id);
  }
}