import { z } from 'zod';
import { insertUserSchema, insertRoomSchema, insertMessageSchema, insertEventSchema, users, rooms, messages, events, eventAttendees } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: { 200: z.custom<typeof users.$inferSelect>(), 401: errorSchemas.unauthorized },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: z.object({ username: z.string(), password: z.string(), language: z.string().default('en') }),
      responses: { 201: z.custom<typeof users.$inferSelect>(), 400: errorSchemas.validation },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: { 200: z.object({ message: z.string() }) },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: { 200: z.custom<typeof users.$inferSelect>(), 401: errorSchemas.unauthorized },
    },
    updateLanguage: {
      method: 'PATCH' as const,
      path: '/api/auth/language' as const,
      input: z.object({ language: z.string() }),
      responses: { 200: z.custom<typeof users.$inferSelect>() },
    }
  },
  rooms: {
    list: {
      method: 'GET' as const,
      path: '/api/rooms' as const,
      responses: { 200: z.array(z.custom<typeof rooms.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/rooms' as const,
      input: insertRoomSchema,
      responses: { 201: z.custom<typeof rooms.$inferSelect>() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/rooms/:id' as const,
      responses: { 204: z.void() },
    }
  },
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/rooms/:roomId/messages' as const,
      responses: { 200: z.array(z.any()) }, 
    },
    create: {
      method: 'POST' as const,
      path: '/api/rooms/:roomId/messages' as const,
      input: z.object({ content: z.string(), imageUrl: z.string().optional(), replyToId: z.number().optional() }),
      responses: { 201: z.custom<typeof messages.$inferSelect>() },
    },
    translate: {
      method: 'POST' as const,
      path: '/api/messages/:id/translate' as const,
      input: z.object({ targetLanguage: z.string() }),
      responses: { 200: z.object({ translatedText: z.string() }) },
    }
  },
  events: {
    list: {
      method: 'GET' as const,
      path: '/api/events' as const,
      responses: { 200: z.array(z.any()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/events' as const,
      input: insertEventSchema,
      responses: { 201: z.custom<typeof events.$inferSelect>() },
    },
    attend: {
      method: 'POST' as const,
      path: '/api/events/:id/attend' as const,
      responses: { 200: z.custom<typeof eventAttendees.$inferSelect>() },
    }
  },
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users' as const,
      responses: { 200: z.array(z.custom<typeof users.$inferSelect>()) },
    }
  }
};

export const ws = {
  send: {
    message: z.object({ roomId: z.number(), content: z.string(), replyToId: z.number().optional() }),
    typing: z.object({ roomId: z.number(), isTyping: z.boolean() }),
    joinRoom: z.object({ roomId: z.number() }),
    leaveRoom: z.object({ roomId: z.number() }),
  },
  receive: {
    message: z.object({ id: z.number(), roomId: z.number(), userId: z.number(), content: z.string(), imageUrl: z.string().optional().nullable(), createdAt: z.string(), user: z.any() }),
    typing: z.object({ roomId: z.number(), userId: z.number(), isTyping: z.boolean() }),
    userPresence: z.object({ userId: z.number(), isOnline: z.boolean(), lastSeenAt: z.string() }),
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}