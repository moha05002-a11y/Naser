import { useUsers } from "@/hooks/use-users";
import { formatDistanceToNow } from "date-fns";
import { User, Activity } from "lucide-react";

export default function RightSidebar() {
  const { data: users = [] } = useUsers();

  const onlineUsers = users.filter(u => u.isOnline);
  const offlineUsers = users.filter(u => !u.isOnline);

  const UserItem = ({ user }: { user: any }) => (
    <div className="flex items-center gap-3 p-2 rounded-sm hover:bg-white/5 transition-colors cursor-default group">
      <div className="relative">
        <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center border border-border group-hover:border-primary/50 transition-colors">
          <span className="text-xs font-bold text-muted-foreground">{user.username.substring(0,2).toUpperCase()}</span>
        </div>
        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background ${user.isOnline ? 'bg-primary shadow-[0_0_8px_rgba(255,85,0,0.8)]' : 'bg-muted-foreground'}`} />
      </div>
      <div className="flex flex-col flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className={`text-sm truncate font-semibold ${user.isOnline ? 'text-foreground' : 'text-muted-foreground'}`}>{user.username}</span>
          <span className="text-[10px] bg-white/5 px-1 rounded text-muted-foreground font-mono">{user.role}</span>
        </div>
        {!user.isOnline && user.lastSeenAt && (
          <span className="text-[10px] text-muted-foreground truncate">
            Last seen {formatDistanceToNow(new Date(user.lastSeenAt), { addSuffix: true })}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <aside className="w-64 flex-shrink-0 border-l border-border bg-card/80 backdrop-blur-md flex flex-col hud-border m-2 ml-0">
      <div className="p-4 border-b border-border/50 flex items-center gap-2">
        <Activity className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-display text-primary uppercase tracking-widest glow-text m-0">Unit Status</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-6">
        <div>
          <h3 className="text-xs font-display text-muted-foreground uppercase tracking-widest px-2 mb-2 flex justify-between">
            <span>Online</span>
            <span className="text-primary">{onlineUsers.length}</span>
          </h3>
          <div className="space-y-1">
            {onlineUsers.map(u => <UserItem key={u.id} user={u} />)}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-display text-muted-foreground uppercase tracking-widest px-2 mb-2 flex justify-between">
            <span>Offline</span>
            <span>{offlineUsers.length}</span>
          </h3>
          <div className="space-y-1 opacity-60">
            {offlineUsers.map(u => <UserItem key={u.id} user={u} />)}
          </div>
        </div>
      </div>
    </aside>
  );
}
