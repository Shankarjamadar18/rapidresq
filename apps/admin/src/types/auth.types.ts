export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: "admin" | "responder" | "citizen";
  profileImage?: string;
  isVerified: boolean;
  isActive?: boolean;
  createdAt?: string;
  responderApplicationStatus?: "pending" | "approved" | "rejected";
  responderApplicationRejectionReason?: string;
}

export type UserRole = User["role"];

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
    user: User;
  };
}

export interface MeResponse {
  success: boolean;
  data: User;
}
