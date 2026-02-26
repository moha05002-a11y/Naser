import { useState, useRef, useEffect, useCallback } from "react";
import { ws } from "@shared/routes";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useWebSocket() {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${protocol}//${window.location.host}/ws`;
    
    const connect = () => {
      const socket = new WebSocket(url);
      wsRef.current = socket;

      socket.onopen = () => setConnected(true);
      socket.onclose = () => {
        setConnected(false);
        setTimeout(connect, 3000); // Reconnect loop
      };
      
      socket.onmessage = (e) => {
        try {
          const { type, payload } = JSON.parse(e.data);
          
          if (type === 'message') {
            const data = ws.receive.message.parse(payload);
            const queryKey = [buildUrl(api.messages.list.path, { roomId: data.roomId })];
            queryClient.setQueryData(queryKey, (old: any) => {
              if (!old) return [data];
              // Prevent duplicates
              if (old.some((msg: any) => msg.id === data.id)) return old;
              return [...old, data];
            });
          }
          else if (type === 'typing') {
            const data = ws.receive.typing.parse(payload);
            // Update typing indicators state (could use a separate query key or React context, keeping it simple here via a broadcast event)
            window.dispatchEvent(new CustomEvent('ws-typing', { detail: data }));
          }
          else if (type === 'userPresence') {
            const data = ws.receive.userPresence.parse(payload);
            // Invalidate users list to refresh presence
            queryClient.invalidateQueries({ queryKey: [api.users.list.path] });
            window.dispatchEvent(new CustomEvent('ws-presence', { detail: data }));
          }
        } catch (err) {
          console.error('[WS] Message parse error:', err);
        }
      };
    };

    connect();

    return () => {
      wsRef.current?.close();
    };
  }, [queryClient]);

  const emit = useCallback(<K extends keyof typeof ws.send>(
    type: K,
    payload: z.infer<typeof ws.send[K]>
  ) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  return { emit, connected };
}
