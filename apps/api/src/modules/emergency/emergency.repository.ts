import { Emergency } from "./emergency.model";
import { IEmergency } from "./emergency.types";

export class EmergencyRepository {
  async create(data: Partial<IEmergency>) {
    return Emergency.create(data);
  }

  async findById(id: string) {
    return Emergency.findById(id);
  }

  async findAll() {
    return Emergency.find().sort({ createdAt: -1 });
  }

  async update(id: string, data: Partial<IEmergency>) {
    return Emergency.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id: string) {
    return Emergency.findByIdAndDelete(id);
  }
}