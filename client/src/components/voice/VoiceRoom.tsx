import { useState, useEffect } from "react";
import { Mic, MicOff, PhoneOff, Radio } from "lucide-react";
import { useUsers } from "@/hooks/use-users";
import { useAuth } from "@/hooks/use-auth";

export default function VoiceRoom({ room }: { room: any }) {
  const { data: users = [] } = useUsers();
  const { data: currentUser } = useAuth();
  const [isMuted, setIsMuted] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  
  // Mock random active speakers for effect
  const [activeSpeakers, setActiveSpeakers] = useState<number[]>([]);

  useEffect(() => {
    if (!isConnected) return;
    const interval = setInterval(() => {
      const randomUserId = users[Math.floor(Math.random() * users.length)]?.id;
      setActiveSpeakers([randomUserId]);
      setTimeout(() => setActiveSpeakers([]), 1500);
    }, 3000);
    return () => clearInterval(interval);
  }, [isConnected, users]);

  const toggleConnection = () => setIsConnected(!isConnected);

  return (
    <div className="flex flex-col h-full items-center justify-center p-8 bg-[url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-background/90 backdrop-blur-sm" />
      
      <div className="z-10 w-full max-w-4xl flex flex-col items-center">
        <Radio className={`w-16 h-16 mb-4 ${isConnected ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
        <h2 className="text-3xl font-display uppercase tracking-widest text-white glow-text mb-2">
          {room.name}
        </h2>
        <p className="text-muted-foreground font-mono mb-12 uppercase tracking-widest">Encrypted Voice Protocol Active</p>

        {isConnected ? (
          <div className="w-full">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 mb-12">
              {/* Mock users in voice */}
              {[currentUser, ...users.slice(0, 4)].filter(Boolean).map((u: any) => {
                const isSpeaking = activeSpeakers.includes(u.id);
                return (
                  <div key={u.id} className="flex flex-col items-center gap-3">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center bg-secondary transition-all duration-300 relative ${isSpeaking ? 'shadow-[0_0_20px_rgba(255,85,0,0.6)] border-2 border-primary scale-110' : 'border border-border'}`}>
                      <span className="text-xl font-bold text-muted-foreground">{u.username.substring(0,2).toUpperCase()}</span>
                      {u.id === currentUser?.id && isMuted && (
                        <div className="absolute -bottom-2 -right-2 bg-destructive p-1 rounded-full border-2 border-background">
                          <MicOff className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                    <span className="font-display font-semibold text-sm tracking-wide">{u.username}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center gap-4">
              <button 
                onClick={() => setIsMuted(!isMuted)} 
                className={`p-4 rounded-full border-2 transition-colors ${isMuted ? 'border-destructive bg-destructive/20 text-destructive' : 'border-border bg-secondary hover:border-primary text-foreground'}`}
              >
                {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>
              <button 
                onClick={toggleConnection} 
                className="p-4 rounded-full border-2 border-destructive bg-destructive text-white hover:bg-destructive/80 shadow-[0_0_15px_rgba(255,0,0,0.5)] transition-all hover:scale-105"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={toggleConnection}
            className="px-8 py-4 bg-primary text-primary-foreground font-display font-bold text-xl uppercase tracking-widest rounded-sm hover:bg-primary/80 transition-all glow-box flex items-center gap-3"
          >
            <Radio className="w-6 h-6" />
            Connect to Channel
          </button>
        )}
      </div>
    </div>
  );
}
