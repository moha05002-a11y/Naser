import { useState } from "react";
import { useCreateMessage } from "@/hooks/use-messages";
import { Send, X } from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";

export default function ChatInput({ roomId, replyTo, onCancelReply }: { roomId: number, replyTo: any, onCancelReply: () => void }) {
  const [content, setContent] = useState("");
  const createMessage = useCreateMessage(roomId);
  const { emit } = useWebSocket();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const payload = {
      roomId,
      content: content.trim(),
      replyToId: replyTo?.id
    };

    createMessage.mutate(payload, {
      onSuccess: () => {
        setContent("");
        onCancelReply();
        // Emit to ws
        emit("message", payload as any);
      }
    });
  };

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContent(e.target.value);
    emit("typing", { roomId, isTyping: e.target.value.length > 0 });
  };

  return (
    <div className="p-4 border-t border-border bg-card/50 backdrop-blur">
      {replyTo && (
        <div className="mb-2 flex items-center justify-between bg-black/40 border-l-2 border-primary px-3 py-1.5 rounded-r text-sm">
          <span className="text-muted-foreground truncate">
            Replying to <span className="text-primary font-bold">{replyTo.user.username}</span>: {replyTo.content}
          </span>
          <button onClick={onCancelReply} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <form onSubmit={handleSend} className="relative flex items-center">
        <div className="absolute inset-0 bg-primary/5 rounded border border-primary/20 pointer-events-none hud-border" />
        <input
          type="text"
          value={content}
          onChange={handleTyping}
          placeholder="Transmit message to sector..."
          className="w-full bg-transparent border-none text-foreground px-4 py-3 focus:outline-none focus:ring-0 font-sans z-10 placeholder:text-muted-foreground/50"
        />
        <button
          type="submit"
          disabled={!content.trim() || createMessage.isPending}
          className="absolute right-2 p-2 text-primary hover:text-primary-foreground hover:bg-primary/80 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed z-10"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
