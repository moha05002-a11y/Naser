import { useState } from "react";
import { format } from "date-fns";
import { Languages, Reply, ShieldAlert } from "lucide-react";
import { useTranslateMessage } from "@/hooks/use-messages";
import { useAuth } from "@/hooks/use-auth";

export default function MessageItem({ message, onReply }: { message: any, onReply: (msg: any) => void }) {
  const { data: user } = useAuth();
  const translate = useTranslateMessage();
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const isOwn = user?.id === message.user.id;
  const isAdmin = user?.role === 'owner' || user?.role === 'admin';

  const handleTranslate = () => {
    if (translatedText) {
      setTranslatedText(null);
      return;
    }
    setIsTranslating(true);
    translate.mutate(
      { id: message.id, targetLanguage: user?.language || 'en' },
      {
        onSuccess: (data) => setTranslatedText(data.translatedText),
        onSettled: () => setIsTranslating(false)
      }
    );
  };

  return (
    <div className={`group flex flex-col gap-1 ${isOwn ? 'items-end' : 'items-start'} max-w-3xl mx-auto w-full px-4`}>
      <div className={`flex items-baseline gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'} mb-1`}>
        <span className="font-bold text-sm text-foreground">{message.user.username}</span>
        <span className="text-[10px] text-primary font-mono bg-primary/10 px-1 rounded border border-primary/20">
          ID:{message.user.numericId.toString().padStart(6, '0')}
        </span>
        <span className="text-[10px] text-muted-foreground font-mono">
          {format(new Date(message.createdAt), "HH:mm")}
        </span>
      </div>

      <div className={`relative px-4 py-2.5 rounded-sm max-w-[85%] break-words ${isOwn ? 'bg-primary/20 border border-primary/30 text-foreground' : 'bg-secondary border border-border text-foreground'}`}>
        {/* HUD Deco */}
        <div className={`absolute w-2 h-2 border-t border-l top-0 left-0 ${isOwn ? 'border-primary/50' : 'border-muted-foreground/30'}`} />
        <div className={`absolute w-2 h-2 border-b border-r bottom-0 right-0 ${isOwn ? 'border-primary/50' : 'border-muted-foreground/30'}`} />

        <p className="text-sm whitespace-pre-wrap leading-relaxed font-sans">{message.content}</p>

        {message.imageUrl && (
          <div className="mt-2 rounded overflow-hidden border border-primary/20">
            <img 
              src={message.imageUrl} 
              alt="Shared image" 
              className="max-w-full h-auto max-h-96 object-contain bg-black/20"
              loading="lazy"
            />
          </div>
        )}

        {translatedText && (
          <div className="mt-3 pt-2 border-t border-border/50 text-xs text-primary/80 italic font-sans">
            [Translated]: {translatedText}
          </div>
        )}

        {/* Message Actions - Hidden until hover */}
        <div className={`absolute -top-3 ${isOwn ? 'left-2' : 'right-2'} opacity-0 group-hover:opacity-100 transition-opacity bg-card border border-border rounded shadow-lg flex items-center p-0.5`}>
          <button onClick={() => onReply(message)} className="p-1.5 hover:bg-white/10 rounded text-muted-foreground hover:text-foreground transition-colors" title="Reply">
            <Reply className="w-3 h-3" />
          </button>
          <button onClick={handleTranslate} className="p-1.5 hover:bg-white/10 rounded text-muted-foreground hover:text-primary transition-colors" title="Translate">
            <Languages className="w-3 h-3" />
          </button>
          {isAdmin && (
            <button className="p-1.5 hover:bg-destructive/20 rounded text-muted-foreground hover:text-destructive transition-colors" title="Admin Action">
              <ShieldAlert className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
