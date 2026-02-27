import { useRooms } from "@/hooks/use-rooms";
import { Hash, Mic, Calendar, Plus, ChevronDown, LogOut, Settings } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateRoom } from "@/hooks/use-rooms";
import { useAuth } from "@/hooks/use-auth";

export default function Sidebar({ onSelect }: { onSelect?: () => void }) {
  const { data: rooms = [] } = useRooms();
  const [location] = useLocation();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomType, setNewRoomType] = useState<"text" | "voice">("text");
  
  const createRoom = useCreateRoom();
  const { data: user, logoutMutation } = useAuth();
  const canManageRooms = user?.role === "owner" || user?.role === "admin";

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName) return;
    createRoom.mutate({ name: newRoomName, type: newRoomType, isPrivate: false, description: "" }, {
      onSuccess: () => {
        setIsCreateOpen(false);
        setNewRoomName("");
      }
    });
  };

  const textRooms = rooms.filter(r => r.type === "text");
  const voiceRooms = rooms.filter(r => r.type === "voice");

  return (
    <aside className="w-full md:w-64 h-full border-r border-border bg-card/80 backdrop-blur-md flex flex-col hud-border">
      <div className="p-4 border-b border-border/50">
        <h2 className="text-sm font-display text-muted-foreground uppercase tracking-widest">Navigation</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-6">
        {/* Events Nav */}
        <div>
          <Link href="/events" onClick={onSelect} className={`flex items-center gap-2 px-3 py-2 rounded-sm transition-all ${location === '/events' ? 'bg-primary/20 text-primary border border-primary/50' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'}`}>
            <Calendar className="w-4 h-4" />
            <span className="font-display tracking-wide uppercase text-sm font-semibold">Events Command</span>
          </Link>
        </div>

        {/* Text Channels */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2 text-xs font-display text-muted-foreground uppercase tracking-widest group">
            <span className="flex items-center gap-1"><ChevronDown className="w-3 h-3" /> Text Relays</span>
            {canManageRooms && (
               <button onClick={() => {setNewRoomType("text"); setIsCreateOpen(true);}} className="opacity-0 group-hover:opacity-100 hover:text-primary transition-opacity">
                 <Plus className="w-3 h-3" />
               </button>
            )}
          </div>
          <div className="space-y-1">
            {textRooms.map(room => {
              const isActive = location === `/chat/${room.id}`;
              return (
                <Link key={room.id} href={`/chat/${room.id}`} onClick={onSelect} className={`flex items-center gap-2 px-3 py-2 rounded-sm transition-all ${isActive ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground border-l-2 border-transparent'}`}>
                  <Hash className="w-4 h-4" />
                  <span className="truncate text-sm">{room.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Voice Channels */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2 text-xs font-display text-muted-foreground uppercase tracking-widest group">
            <span className="flex items-center gap-1"><ChevronDown className="w-3 h-3" /> Voice Comms</span>
            {canManageRooms && (
               <button onClick={() => {setNewRoomType("voice"); setIsCreateOpen(true);}} className="opacity-0 group-hover:opacity-100 hover:text-primary transition-opacity">
                 <Plus className="w-3 h-3" />
               </button>
            )}
          </div>
          <div className="space-y-1">
            {voiceRooms.map(room => {
              const isActive = location === `/chat/${room.id}`;
              return (
                <Link key={room.id} href={`/chat/${room.id}`} onClick={onSelect} className={`flex items-center gap-2 px-3 py-2 rounded-sm transition-all ${isActive ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground border-l-2 border-transparent'}`}>
                  <Mic className="w-4 h-4" />
                  <span className="truncate text-sm">{room.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Create Room Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-card border border-primary/30 hud-border">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-widest text-primary glow-text">Initialize New Relay</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateRoom} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground">Relay Designation</label>
              <Input 
                value={newRoomName} 
                onChange={(e) => setNewRoomName(e.target.value)} 
                className="bg-background border-border focus-visible:ring-primary focus-visible:border-primary font-mono"
                placeholder="e.g. ALPHA-BASE-01"
              />
            </div>
            <Button type="submit" disabled={createRoom.isPending} className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-display tracking-widest uppercase">
              {createRoom.isPending ? "Constructing..." : "Establish Relay"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* User Profile Area */}
      <div className="p-4 border-t border-border/50 bg-black/20 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center border border-border">
              <span className="text-xs font-bold text-muted-foreground">{user?.username.substring(0,2).toUpperCase()}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-foreground leading-tight">{user?.username}</span>
              <span className="text-[10px] text-primary font-mono">ID: {user?.numericId.toString().padStart(6, '0')}</span>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => logoutMutation.mutate()} className="text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
