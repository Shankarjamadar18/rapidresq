import { User } from './user.model';

export class UserRepository {
  async findByEmail(email: string) {
    return User.findOne({ email });
  }

  async create(data: Partial<any>) {
    return User.create(data);
  }

  async findById(id: string) {
    return User.findById(id);
  }
}