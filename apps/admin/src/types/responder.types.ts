export type ResponderAvailability = "available" | "busy" | "offline";
export type ResponderApplicationStatus = "pending" | "approved" | "rejected";

export interface ResponderApplicationDetails {
  organization: string;
  experienceYears: number;
  qualifications: string;
  serviceArea: string;
  motivation: string;
  submittedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface ResponderApplicationRecord {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  role: "citizen";
  responderApplicationStatus: "pending";
  responderApplication: ResponderApplicationDetails;
}

export interface ResponderApplicationInput {
  organization: string;
  experienceYears: number;
  qualifications: string;
  serviceArea: string;
  motivation: string;
}

export interface ResponderApplicationsResponse {
  success: boolean;
  data: ResponderApplicationRecord[];
  message?: string;
}

export interface ResponderApplicationSubmissionResponse {
  success: boolean;
  data: {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
    role: "citizen";
    responderApplicationStatus: "pending";
  };
  message?: string;
}

export interface ResponderApplicationReviewResponse {
  success: boolean;
  data: {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
    role: "citizen" | "responder";
    responderApplicationStatus: "approved" | "rejected";
  };
  message?: string;
}

export interface ResponderLocation {
  type: "Point";
  coordinates: [number, number];
}

export interface ResponderRecord {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  role: "responder";
  profileImage?: string;
  isVerified?: boolean;
  isActive?: boolean;
  availability?: ResponderAvailability;
  location?: ResponderLocation;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResponderListResponse {
  success: boolean;
  data: ResponderRecord[];
  message?: string;
}

export interface SingleResponderResponse {
  success: boolean;
  data: ResponderRecord;
  message?: string;
}
