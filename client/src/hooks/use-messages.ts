import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useMessages(roomId: number) {
  const url = buildUrl(api.messages.list.path, { roomId });
  return useQuery({
    queryKey: [url],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.messages.list.responses[200].parse(await res.json());
    },
    enabled: !!roomId,
  });
}

export function useCreateMessage(roomId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { content: string; imageUrl?: string; replyToId?: number }) => {
      const url = buildUrl(api.messages.create.path, { roomId });
      const res = await fetch(url, {
        method: api.messages.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      const msg = api.messages.create.responses[201].parse(await res.json());
      
      // Manually update query data to show message immediately
      const listUrl = buildUrl(api.messages.list.path, { roomId });
      queryClient.setQueryData([listUrl], (old: any[] = []) => {
        if (old.some(m => m.id === msg.id)) return old;
        return [...old, msg];
      });
      
      return msg;
    },
    // We don't necessarily invalidate because WebSocket will broadcast the new message
  });
}

export function useTranslateMessage() {
  return useMutation({
    mutationFn: async ({ id, targetLanguage }: { id: number; targetLanguage: string }) => {
      const url = buildUrl(api.messages.translate.path, { id });
      const res = await fetch(url, {
        method: api.messages.translate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetLanguage }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to translate message");
      return api.messages.translate.responses[200].parse(await res.json());
    },
  });
}
