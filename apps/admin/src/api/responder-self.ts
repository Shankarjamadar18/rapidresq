import apiClient from "./client";
import type { ResponderRecord, SingleResponderResponse } from "../types/responder.types";

export const getMyResponderProfile = async (id: string): Promise<SingleResponderResponse> => {
  const response = await apiClient.get<SingleResponderResponse>(`/responders/${id}`);
  return response.data;
};

export type MyResponderProfile = ResponderRecord;
