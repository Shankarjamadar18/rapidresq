export type EmergencyCategory =
  | "medical"
  | "fire"
  | "crime"
  | "accident"
  | "flood"
  | "other";

export type EmergencyStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface EmergencyLocation {
  type: "Point";
  coordinates: [number, number];
}

export interface EmergencyUserSummary {
  _id?: string;
  id?: string;
  fullName?: string;
  email?: string;
  role?: "citizen" | "responder" | "admin";
}

export interface EmergencyRecord {
  _id: string;
  title: string;
  description: string;
  category: EmergencyCategory;
  status: EmergencyStatus;
  priority: number;
  reportedBy: string | EmergencyUserSummary | null;
  location: EmergencyLocation;
  images: string[];
  assignedResponder?: string | EmergencyUserSummary | null;
  order?: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EmergencyListResponse {
  success: boolean;
  data: {
    emergencies: EmergencyRecord[];
    pagination: PaginationMetadata;
  };
  message?: string;
}

export interface SingleEmergencyResponse {
  success: boolean;
  data: EmergencyRecord;
  message?: string;
}
