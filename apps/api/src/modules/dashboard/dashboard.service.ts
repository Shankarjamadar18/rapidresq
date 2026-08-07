import { DashboardRepository } from "./dashboard.repository";

export class DashboardService {
  private repository =
    new DashboardRepository();

  async getDashboard() {
    return this.repository.getDashboard();
  }
  async getAnalytics() {
  return this.repository.getAnalytics();
}
}