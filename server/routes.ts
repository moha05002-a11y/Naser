import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, hashPassword } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";

import passport from "passport";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existingUser = await storage.getUserByUsername(input.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const hashedPassword = await hashPassword(input.password);
      const user = await storage.createUser({
        ...input,
        password: hashedPassword
      });
      
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        next(err);
      }
    }
  });

  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Login failed" });
      req.login(user, (err: any) => {
        if (err) return next(err);
        res.status(200).json(user);
      });
    })(req, res, next);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.status(200).json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });

  app.patch(api.auth.updateLanguage.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const { language } = req.body;
    const user = await storage.updateUserLanguage(req.user.id, language);
    res.json(user);
  });

  app.get(api.rooms.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const rooms = await storage.getRooms();
    res.json(rooms);
  });

  app.post(api.rooms.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.rooms.create.input.parse(req.body);
      const room = await storage.createRoom(input);
      res.status(201).json(room);
    } catch (err) {
      res.status(400).json({ message: "Invalid room data" });
    }
  });

  app.delete(api.rooms.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.deleteRoom(Number(req.params.id));
    res.status(204).send();
  });

  app.get(api.messages.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const messages = await storage.getMessages(Number(req.params.roomId));
    res.json(messages);
  });

  app.post(api.messages.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.messages.create.input.parse(req.body);
      const msg = await storage.createMessage({
        roomId: Number(req.params.roomId),
        userId: req.user.id,
        content: input.content,
        imageUrl: input.imageUrl,
        replyToId: input.replyToId
      });
      res.status(201).json(msg);
    } catch (err) {
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  app.post(api.messages.translate.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const { targetLanguage } = req.body;
    const message = await storage.getMessage(Number(req.params.id));
    if (!message) return res.status(404).send();
    // Mock translation API
    const translatedText = `[Translated to ${targetLanguage}] ${message.content}`;
    res.json({ translatedText });
  });

  app.get(api.events.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const events = await storage.getEvents();
    res.json(events);
  });

  app.post(api.events.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.events.create.input.parse(req.body);
      const event = await storage.createEvent({
        ...input,
        createdBy: req.user.id
      });
      res.status(201).json(event);
    } catch (err) {
      res.status(400).json({ message: "Invalid event data" });
    }
  });

  app.post(api.events.attend.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.attendEvent(Number(req.params.id), req.user.id);
    res.status(200).json({ success: true });
  });

  app.get(api.users.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const users = await storage.getUsers();
    res.json(users);
  });

  // WebSocket Server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws, req) => {
    ws.on('message', async (data) => {
      try {
        const event = JSON.parse(data.toString());
        if (event.type === 'message') {
          // Broadcast message
          wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify({ type: 'receive_message', payload: event.payload }));
            }
          });
        } else if (event.type === 'typing') {
          // Broadcast typing
          wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify({ type: 'receive_typing', payload: event.payload }));
            }
          });
        }
      } catch (err) {}
    });
  });
  
  // Seed Database 
  (async function seedDatabase() {
    try {
      const existingRooms = await storage.getRooms();
      if (existingRooms.length === 0) {
        await storage.createRoom({ name: "Global Command", description: "Main alliance communication channel", type: "text", isPrivate: false });
        await storage.createRoom({ name: "Officers Quarters", description: "Admin and owner communication", type: "text", isPrivate: true });
        await storage.createRoom({ name: "Voice Comms Alpha", description: "Primary voice coordination", type: "voice", isPrivate: false });
      }
    } catch(e) {}
  })();

  return httpServer;
}