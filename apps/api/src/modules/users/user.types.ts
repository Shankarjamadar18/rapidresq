import { Document, Types } from 'mongoose';

/**
 * User roles available in RapidResQ
 */
export enum UserRole {
  CITIZEN = 'citizen',
  RESPONDER = 'responder',
  ADMIN = 'admin',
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

  profileImage?: string;

  isVerified: boolean;

  isActive: boolean;

  createdAt: Date;

  updatedAt: Date;
}