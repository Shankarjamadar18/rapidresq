import apiClient from "./client";
import type {
  ResponderAvailability,
  ResponderListResponse,
  SingleResponderResponse,
  ResponderApplicationInput,
  ResponderApplicationReviewResponse,
  ResponderApplicationSubmissionResponse,
  ResponderApplicationsResponse,
} from "../types/responder.types";

export interface NearbyRespondersParams {
  lng: number;
  lat: number;
  radius: number;
}

export interface ResponderLocationUpdate {
  latitude: number;
  longitude: number;
}

export const submitResponderApplication = async (
  application: ResponderApplicationInput,
): Promise<ResponderApplicationSubmissionResponse> => {
  const response = await apiClient.post<ResponderApplicationSubmissionResponse>(
    "/responders/applications",
    application,
  );
  return response.data;
};

export const getResponderApplications = async (): Promise<ResponderApplicationsResponse> => {
  const response = await apiClient.get<ResponderApplicationsResponse>("/responders/applications");
  return response.data;
};

export const approveResponderApplication = async (
  id: string,
): Promise<ResponderApplicationReviewResponse> => {
  const response = await apiClient.patch<ResponderApplicationReviewResponse>(
    `/responders/applications/${id}/approve`,
  );
  return response.data;
};

export const rejectResponderApplication = async (
  id: string,
  reason: string,
): Promise<ResponderApplicationReviewResponse> => {
  const response = await apiClient.patch<ResponderApplicationReviewResponse>(
    `/responders/applications/${id}/reject`,
    { reason },
  );
  return response.data;
};

export const getResponders = async (): Promise<ResponderListResponse> => {
  const response = await apiClient.get<ResponderListResponse>(
    "/responders"
  );

  return response.data;
};

export const getResponderById = async (
  id: string
): Promise<SingleResponderResponse> => {
  const response = await apiClient.get<SingleResponderResponse>(
    `/responders/${id}`
  );

  return response.data;
};

export const getNearbyResponders = async (
  params: NearbyRespondersParams
): Promise<ResponderListResponse> => {
  const response = await apiClient.get<ResponderListResponse>(
    "/responders/nearby",
    { params }
  );

  return response.data;
};

export const updateResponderAvailability = async (
  id: string,
  availability: ResponderAvailability
): Promise<SingleResponderResponse> => {
  const response = await apiClient.patch<SingleResponderResponse>(
    `/responders/${id}/availability`,
    { availability }
  );

  return response.data;
};

export const updateResponderLocation = async (
  id: string,
  data: ResponderLocationUpdate
): Promise<SingleResponderResponse> => {
  const response = await apiClient.patch<SingleResponderResponse>(
    `/responders/${id}/location`,
    data
  );

  return response.data;
};
