import apiClient from "./client";
import type {
  LoginRequest,
  LoginResponse,
  MeResponse,
  User,
} from "../types/auth.types";

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface RegisterResponse {
  success: boolean;
  data: {
    token: string;
    user: User;
  };
}

export const login = async (
  credentials: LoginRequest
): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};

export const registerCitizen = async (
  registration: RegisterRequest,
): Promise<RegisterResponse> => {
  const response = await apiClient.post<RegisterResponse>(
    "/auth/register",
    registration,
  );
  return response.data;
};

export const getCurrentUser = async (): Promise<MeResponse> => {
  const response = await apiClient.get<MeResponse>(
    "/auth/me"
  );

  return response.data;
};
