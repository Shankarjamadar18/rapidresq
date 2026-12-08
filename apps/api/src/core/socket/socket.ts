import { Server } from "socket.io";
import type { Server as HttpServer } from "http";
import { logger } from "../logger/logger";
import { UserRepository } from "../../modules/users/user.repository";
import { UserRole } from "../../modules/users/user.types";
import type { EmergencyCategory, EmergencyStatus } from "../../modules/emergency/emergency.types";
import { verifyToken } from "../../utils/jwt";

export interface AuthenticatedSocketIdentity {
  userId: string;
  role: UserRole;
}

interface AuthenticatedSocketData {
  identity: AuthenticatedSocketIdentity;
}

/** Server-to-client emergency coordination event names. Clients cannot request room joins. */
export const emergencyRealtimeEvents = {
  created: "emergency:created",
  assigned: "emergency:assigned",
  accepted: "emergency:accepted",
  rejected: "emergency:rejected",
  started: "emergency:started",
  completed: "emergency:completed",
  cancelled: "emergency:cancelled",
} as const;

export const responderRealtimeEvents = {
  locationUpdated: "responder:location_updated",
} as const;

export const notificationRealtimeEvents = {
  created: "notification:created",
} as const;

export type EmergencyRealtimeEventName = typeof emergencyRealtimeEvents[keyof typeof emergencyRealtimeEvents];

/** Minimal event snapshot; clients can fetch further details through authorized REST endpoints. */
export interface EmergencyRealtimePayload {
  emergencyId: string;
  status: EmergencyStatus;
  category: EmergencyCategory;
  priority: number;
  occurredAt: string;
}

export interface ResponderLocationRealtimePayload {
  responderId: string;
  occurredAt: string;
}

export interface NotificationRealtimePayload {
  notificationId: string;
  title: string;
  message: string;
  type: string;
  occurredAt: string;
}

/** Payload mapping documents the server event contract at the publish boundary. */
export type EmergencyRealtimeContracts = {
  [emergencyRealtimeEvents.created]: EmergencyRealtimePayload;
  [emergencyRealtimeEvents.assigned]: EmergencyRealtimePayload;
  [emergencyRealtimeEvents.accepted]: EmergencyRealtimePayload;
  [emergencyRealtimeEvents.rejected]: EmergencyRealtimePayload;
  [emergencyRealtimeEvents.started]: EmergencyRealtimePayload;
  [emergencyRealtimeEvents.completed]: EmergencyRealtimePayload;
  [emergencyRealtimeEvents.cancelled]: EmergencyRealtimePayload;
};

type SocketClientEvents = Record<string, (...args: never[]) => void>;

/** Socket.IO server-to-client event map, with payloads checked at every emit call. */
export interface EmergencyRealtimeServerEvents extends Record<string, (...args: never[]) => void> {
  [emergencyRealtimeEvents.created]: (payload: EmergencyRealtimeContracts[typeof emergencyRealtimeEvents.created]) => void;
  [emergencyRealtimeEvents.assigned]: (payload: EmergencyRealtimeContracts[typeof emergencyRealtimeEvents.assigned]) => void;
  [emergencyRealtimeEvents.accepted]: (payload: EmergencyRealtimeContracts[typeof emergencyRealtimeEvents.accepted]) => void;
  [emergencyRealtimeEvents.rejected]: (payload: EmergencyRealtimeContracts[typeof emergencyRealtimeEvents.rejected]) => void;
  [emergencyRealtimeEvents.started]: (payload: EmergencyRealtimeContracts[typeof emergencyRealtimeEvents.started]) => void;
  [emergencyRealtimeEvents.completed]: (payload: EmergencyRealtimeContracts[typeof emergencyRealtimeEvents.completed]) => void;
  [emergencyRealtimeEvents.cancelled]: (payload: EmergencyRealtimeContracts[typeof emergencyRealtimeEvents.cancelled]) => void;
  [responderRealtimeEvents.locationUpdated]: (payload: ResponderLocationRealtimePayload) => void;
  [notificationRealtimeEvents.created]: (payload: NotificationRealtimePayload) => void;
}

export type AuthenticatedSocketServer = Server<
  SocketClientEvents,
  EmergencyRealtimeServerEvents,
  SocketClientEvents,
  AuthenticatedSocketData
>;

const userRepository = new UserRepository();
let io: AuthenticatedSocketServer;

const userRoom = (userId: string) => `user:${userId}`;
const adminRoom = "role:admin";

export const initializeSocket = (server: HttpServer) => {
  io = new Server<
    SocketClientEvents,
    EmergencyRealtimeServerEvents,
    SocketClientEvents,
    AuthenticatedSocketData
  >(server, {
    cors: {
      origin: "*",
    },
  });

  io.use(async (socket, next) => {
    const token: unknown = socket.handshake.auth?.token;

    if (typeof token !== "string" || token.trim().length === 0) {
      next(new Error("Authentication failed"));
      return;
    }

    try {
      const payload = verifyToken(token);
      if (typeof payload.id !== "string" || payload.id.trim().length === 0) {
        next(new Error("Authentication failed"));
        return;
      }

      const user = await userRepository.findById(payload.id);
      if (
        !user ||
        !user.isActive ||
        (user.role === UserRole.RESPONDER &&
          user.responderApplicationStatus !== undefined &&
          user.responderApplicationStatus !== "approved")
      ) {
        next(new Error("Authentication failed"));
        return;
      }

      socket.data.identity = {
        userId: user._id.toString(),
        role: user.role,
      };
      await socket.join(userRoom(socket.data.identity.userId));
      if (socket.data.identity.role === UserRole.ADMIN) {
        await socket.join(adminRoom);
      }
      next();
    } catch {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    logger.info(
      { socketId: socket.id, userId: socket.data.identity.userId, role: socket.data.identity.role },
      "Socket connected"
    );

    socket.on("disconnect", (reason) => {
      logger.info(
        `🔌 Socket disconnected: ${socket.id} (${reason})`
      );
    });
  });

  logger.info("✅ Socket.IO initialized");

  return io;
};

/**
 * Deliver one persisted emergency change to admins and the explicitly authorized users.
 * Socket.IO room union semantics ensure a socket in multiple target rooms receives one copy.
 */
export const publishEmergencyEvent = (
  eventName: EmergencyRealtimeEventName,
  payload: EmergencyRealtimePayload,
  authorizedUserIds: readonly string[],
): void => {
  if (!io) return;

  const rooms = [
    adminRoom,
    ...new Set(authorizedUserIds.filter((userId) => userId.length > 0).map(userRoom)),
  ];
  io.to(rooms).emit(eventName, payload);
};

export const publishResponderLocationEvent = (
  responderId: string,
): void => {
  if (!io) return;
  io.to(adminRoom).emit(responderRealtimeEvents.locationUpdated, {
    responderId,
    occurredAt: new Date().toISOString(),
  });
};

export const publishNotificationEvent = (
  recipientId: string,
  payload: NotificationRealtimePayload,
): void => {
  if (!io) return;
  io.to(userRoom(recipientId)).emit(notificationRealtimeEvents.created, payload);
};

export const getIO = (): AuthenticatedSocketServer => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};
