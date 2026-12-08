import { Document, Types } from 'mongoose';

/**
 * User roles available in RapidResQ
 */
export enum UserRole {
  CITIZEN = 'citizen',
  RESPONDER = 'responder',
  ADMIN = 'admin',
}

export type ResponderApplicationStatus = "pending" | "approved" | "rejected";

export interface ResponderApplicationDetails {
  organization: string;
  experienceYears: number;
  qualifications: string;
  serviceArea: string;
  motivation: string;
  submittedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: Types.ObjectId;
  rejectionReason?: string;
}

/**
 * User document interface
 */
export interface IUser extends Document {
  _id: Types.ObjectId;

  fullName: string;

  email: string;

  phone: string;

  password: string;

  role: UserRole;

  responderApplicationStatus?: ResponderApplicationStatus;

  responderApplication?: ResponderApplicationDetails;

  availability: "available" | "busy" | "offline";

  location: {
    type: "Point";
    coordinates: [number, number];
  };

  profileImage?: string;

  isVerified: boolean;

  isActive: boolean;

  createdAt: Date;

  updatedAt: Date;
}
