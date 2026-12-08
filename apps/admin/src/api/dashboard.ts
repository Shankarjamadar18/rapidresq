import apiClient from "./client";

export interface RecentEmergencyReporter {
  _id: string;
  fullName: string;
  email: string;
}

export interface EmergencyLocation {
  type: "Point";
  coordinates: [number, number];
}

export interface RecentEmergency {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: number;
  reportedBy: RecentEmergencyReporter;
  location: EmergencyLocation;
  images: string[];
  createdAt: string;
  updatedAt: string;
  assignedResponder?: string;
  completedAt?: string;
}

export interface DashboardData {
  totalEmergencies: number;

  pending: number;
  accepted: number;
  inProgress: number;
  completed: number;
  cancelled: number;

  totalResponders: number;
  availableResponders: number;
  busyResponders: number;

  totalUsers: number;

  recentEmergencies: RecentEmergency[];
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardData;
}

export interface CategoryStat {
  _id: string;
  count: number;
}

export interface StatusStat {
  _id: string;
  count: number;
}

export interface MonthlyEmergencyStat {
  _id: {
    year: number;
    month: number;
  };
  count: number;
}

export interface ResponderStat {
  _id: string;
  count: number;
}

export interface AnalyticsData {
  categoryStats: CategoryStat[];
  statusStats: StatusStat[];
  monthlyEmergencies: MonthlyEmergencyStat[];
  responderStats: ResponderStat[];
}

export interface AnalyticsResponse {
  success: boolean;
  data: AnalyticsData;
}

export const getDashboard = async (): Promise<DashboardResponse> => {
  const response =
    await apiClient.get<DashboardResponse>("/dashboard");

  return response.data;
};

export const getAnalytics = async (): Promise<AnalyticsResponse> => {
  const response =
    await apiClient.get<AnalyticsResponse>(
      "/dashboard/analytics"
    );

  return response.data;
};