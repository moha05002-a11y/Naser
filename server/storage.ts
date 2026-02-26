import { db, pool } from "./db";
import { users, rooms, messages, events, eventAttendees, type InsertUser, type User, type InsertRoom, type Room, type InsertMessage, type Message, type InsertEvent, type Event } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  sessionStore: session.Store;
  
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUserLanguage(id: number, language: string): Promise<User>;
  updateUserPresence(id: number, isOnline: boolean): Promise<void>;
  
  // Rooms
  getRooms(): Promise<Room[]>;
  getRoom(id: number): Promise<Room | undefined>;
  createRoom(room: InsertRoom): Promise<Room>;
  deleteRoom(id: number): Promise<void>;
  
  // Messages
  getMessages(roomId: number): Promise<(Message & { user: User })[]>;
  getMessage(id: number): Promise<Message | undefined>;
  createMessage(msg: InsertMessage): Promise<Message>;
  
  // Events
  getEvents(): Promise<(Event & { creator: User, attendees: any[] })[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  attendEvent(eventId: number, userId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Generate a random 6-digit numeric ID
    const numericId = Math.floor(100000 + Math.random() * 900000);
    const [user] = await db.insert(users).values({ ...insertUser, numericId }).returning();
    return user;
  }

  async updateUserLanguage(id: number, language: string): Promise<User> {
    const [user] = await db.update(users).set({ language }).where(eq(users.id, id)).returning();
    return user;
  }

  async updateUserPresence(id: number, isOnline: boolean): Promise<void> {
    await db.update(users).set({ isOnline, lastSeenAt: new Date() }).where(eq(users.id, id));
  }

  async getRooms(): Promise<Room[]> {
    return await db.select().from(rooms);
  }

  async getRoom(id: number): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room;
  }

  async createRoom(room: InsertRoom): Promise<Room> {
    const [newRoom] = await db.insert(rooms).values(room).returning();
    return newRoom;
  }

  async deleteRoom(id: number): Promise<void> {
    await db.delete(rooms).where(eq(rooms.id, id));
  }

  async getMessages(roomId: number): Promise<(Message & { user: User })[]> {
    const rows = await db
      .select({
        message: messages,
        user: users,
      })
      .from(messages)
      .leftJoin(users, eq(messages.userId, users.id))
      .where(eq(messages.roomId, roomId))
      .orderBy(desc(messages.createdAt))
      .limit(100);
      
    return rows.reverse().map(row => ({
      ...row.message,
      user: row.user!
    }));
  }

  async getMessage(id: number): Promise<Message | undefined> {
    const [msg] = await db.select().from(messages).where(eq(messages.id, id));
    return msg;
  }

  async createMessage(msg: InsertMessage): Promise<Message> {
    const [newMsg] = await db.insert(messages).values(msg).returning();
    return newMsg;
  }

  async getEvents(): Promise<any[]> {
    // Basic implementation for MVP
    const eventRows = await db.select().from(events).orderBy(events.eventDate);
    return Promise.all(eventRows.map(async (ev) => {
      const [creator] = await db.select().from(users).where(eq(users.id, ev.createdBy));
      const attendees = await db.select().from(eventAttendees).where(eq(eventAttendees.eventId, ev.id));
      return { ...ev, creator, attendees };
    }));
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async attendEvent(eventId: number, userId: number): Promise<void> {
    await db.insert(eventAttendees).values({ eventId, userId }).onConflictDoNothing();
  }
}

export const storage = new DatabaseStorage();