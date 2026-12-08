import apiClient from "./client";
import type { TimelineResponse } from "../types/timeline.types";

export const getEmergencyTimeline = async (
  emergencyId: string
): Promise<TimelineResponse> => {
  const response = await apiClient.get<TimelineResponse>(
    `/timeline/${emergencyId}`
  );

  return response.data;
};
