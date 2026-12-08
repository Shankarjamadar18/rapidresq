import { UserRepository } from './user.repository';

export class UserService {
  private repository = new UserRepository();

  async getUserByEmail(email: string) {
    return this.repository.findByEmail(email);
  }

  async createUser(data: Record<string, unknown>) {
    return this.repository.create(data);
  }

  async getUserById(id: string) {
    return this.repository.findById(id);
  }
}