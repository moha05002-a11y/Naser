import { useEffect, useRef, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useRoute } from "wouter";
import { useRooms } from "@/hooks/use-rooms";
import { useMessages } from "@/hooks/use-messages";
import MessageItem from "@/components/chat/MessageItem";
import ChatInput from "@/components/chat/ChatInput";
import VoiceRoom from "@/components/voice/VoiceRoom";
import { Hash } from "lucide-react";

export default function ChatPage() {
  const [, params] = useRoute("/chat/:roomId");
  const roomId = params?.roomId ? parseInt(params.roomId) : null;
  const { data: rooms = [] } = useRooms();
  
  const room = rooms.find(r => r.id === roomId);
  const { data: messages = [] } = useMessages(roomId || 0);
  const [replyTo, setReplyTo] = useState<any>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!roomId || !room) {
    return (
      <AppLayout>
        <div className="flex-1 flex items-center justify-center flex-col gap-4 text-muted-foreground p-8 text-center">
          <div className="w-16 h-16 border border-border flex items-center justify-center rounded bg-black/40 rotate-45 mb-4">
            <Hash className="w-8 h-8 -rotate-45 text-primary/50" />
          </div>
          <h2 className="font-display text-2xl uppercase tracking-widest glow-text text-primary">No Uplink Selected</h2>
          <p className="font-mono text-sm max-w-md">Select a relay channel from the sidebar to establish a secure connection with your squad.</p>
        </div>
      </AppLayout>
    );
  }

  if (room.type === "voice") {
    return (
      <AppLayout>
        <VoiceRoom room={room} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col h-full z-10">
        {/* Room Header */}
        <div className="h-14 border-b border-border/50 bg-black/40 backdrop-blur flex items-center px-6 gap-3 shadow-lg">
          <Hash className="w-5 h-5 text-primary" />
          <h2 className="font-display font-bold text-xl text-foreground tracking-wider uppercase">{room.name}</h2>
          {room.description && (
            <span className="text-sm font-sans text-muted-foreground border-l border-border pl-3 ml-2 hidden sm:block">
              {room.description}
            </span>
          )}
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth pb-8">
          <div className="text-center my-8">
            <div className="inline-block border border-primary/30 bg-primary/5 text-primary font-display uppercase tracking-widest text-xs px-4 py-1 rounded">
              Secure Channel Established
            </div>
          </div>
          {messages.map((msg: any) => (
            <MessageItem key={msg.id} message={msg} onReply={setReplyTo} />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <ChatInput roomId={room.id} replyTo={replyTo} onCancelReply={() => setReplyTo(null)} />
      </div>
    </AppLayout>
  );
}
