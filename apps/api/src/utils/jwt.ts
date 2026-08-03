import jwt from 'jsonwebtoken';
import { env } from '../core/config/env';

interface JwtPayload {
  id: string;
  email: string;
  role: string;
}

/**
 * Generate JWT Token
 */
export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

/**
 * Verify JWT Token
 */
export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
};