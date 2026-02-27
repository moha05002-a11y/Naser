import { useState, useRef } from "react";
import { useCreateMessage } from "@/hooks/use-messages";
import { Send, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";

export default function ChatInput({ roomId, replyTo, onCancelReply }: { roomId: number, replyTo: any, onCancelReply: () => void }) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createMessage = useCreateMessage(roomId);
  const { emit } = useWebSocket();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl) return;

    const payload = {
      roomId,
      content: content.trim() || (imageUrl ? "Shared an image" : ""),
      imageUrl: imageUrl || undefined,
      replyToId: replyTo?.id
    };

    createMessage.mutate(payload, {
      onSuccess: () => {
        setContent("");
        setImageUrl(null);
        onCancelReply();
        // Emit to ws
        emit("message", payload as any);
      }
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    // Simple base64 upload for MVP
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result as string);
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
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

      {imageUrl && (
        <div className="mb-2 relative w-20 h-20 group">
          <img src={imageUrl} alt="Upload preview" className="w-full h-full object-cover rounded border border-primary/30" />
          <button 
            onClick={() => setImageUrl(null)}
            className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <form onSubmit={handleSend} className="relative flex items-center gap-2">
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleImageUpload}
        />
        
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="p-2 text-muted-foreground hover:text-primary transition-colors"
        >
          {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
        </button>

        <div className="relative flex-1 flex items-center">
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
            disabled={(!content.trim() && !imageUrl) || createMessage.isPending || isUploading}
            className="absolute right-2 p-2 text-primary hover:text-primary-foreground hover:bg-primary/80 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed z-10"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
