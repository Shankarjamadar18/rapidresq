import apiClient from "./client";
import type {
  EmergencyCategory,
  EmergencyListResponse,
  EmergencyStatus,
  EmergencyRecord,
  SingleEmergencyResponse,
} from "../types/emergency.types";
import type { ResponderRecord } from "../types/responder.types";

export interface EmergencyQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  status?: EmergencyStatus;
  category?: EmergencyCategory;
  search?: string;
  priority?: number;
  from?: string;
  to?: string;
}

export interface CreateEmergencyRequest {
  title: string;
  description: string;
  category: EmergencyCategory;
  priority: number;
  location: { type: "Point"; coordinates: [number, number] };
  images?: string[];
}

export const createEmergency = async (
  report: CreateEmergencyRequest,
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.post<SingleEmergencyResponse>("/emergency", report);
  return response.data;
};

export interface EmergencyUpdateData
  extends Partial<Omit<EmergencyRecord, "_id" | "createdAt" | "updatedAt">> {
  status?: EmergencyStatus;
  assignedResponder?: string | null;
  assignedResp?: string | null;
}

export interface AssignmentResponse {
  success: boolean;
  data: {
    emergency: EmergencyRecord | null;
    responder: ResponderRecord | null;
  };
  message?: string;
}

export const getEmergencies = async (
  params?: EmergencyQueryParams
): Promise<EmergencyListResponse> => {
  const response = await apiClient.get<EmergencyListResponse>(
    "/emergency",
    { params }
  );

  return response.data;
};

export const getEmergencyById = async (
  id: string
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.get<SingleEmergencyResponse>(
    `/emergency/${id}`
  );

  return response.data;
};

export const updateEmergency = async (
  id: string,
  data: EmergencyUpdateData
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.patch<SingleEmergencyResponse>(
    `/emergency/${id}`,
    data
  );

  return response.data;
};

export const updateEmergencyStatus = async (
  id: string,
  status: EmergencyStatus
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.patch<SingleEmergencyResponse>(
    `/emergency/${id}/status`,
    { status }
  );

  return response.data;
};

export const assignResponder = async (
  id: string,
  responderId: string
): Promise<AssignmentResponse> => {
  const response = await apiClient.patch<AssignmentResponse>(
    `/emergency/${id}/assign`,
    { responderId }
  );

  return response.data;
};

export const acceptEmergency = async (
  id: string
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.patch<SingleEmergencyResponse>(
    `/emergency/${id}/accept`
  );

  return response.data;
};

export const startEmergency = async (
  id: string
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.patch<SingleEmergencyResponse>(
    `/emergency/${id}/start`
  );

  return response.data;
};

export const rejectEmergency = async (
  id: string
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.patch<SingleEmergencyResponse>(
    `/emergency/${id}/reject`
  );

  return response.data;
};

export const completeEmergency = async (
  id: string
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.patch<SingleEmergencyResponse>(
    `/emergency/${id}/complete`
  );

  return response.data;
};

export const cancelEmergency = async (
  id: string
): Promise<SingleEmergencyResponse> => {
  const response = await apiClient.patch<SingleEmergencyResponse>(
    `/emergency/${id}/cancel`
  );

  return response.data;
};

export const autoAssignResponder = async (
  id: string
): Promise<AssignmentResponse> => {
  const response = await apiClient.post<AssignmentResponse>(
    `/emergency/${id}/auto-assign`
  );

  return response.data;
};

export const deleteEmergency = async (
  id: string
): Promise<{ success: boolean; message?: string; data?: EmergencyRecord | null }> => {
  const response = await apiClient.delete<{
    success: boolean;
    message?: string;
    data?: EmergencyRecord | null;
  }>(`/emergency/${id}`);

  return response.data;
};

export const exportEmergencies = async (
  params?: EmergencyQueryParams
): Promise<string> => {
  const response = await apiClient.get<string>("/emergency/export", {
    params,
    responseType: "text",
  });

  return response.data;
};
