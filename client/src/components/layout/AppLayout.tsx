import { ReactNode } from "react";
import Sidebar from "./Sidebar";
import RightSidebar from "./RightSidebar";
import { useWebSocket } from "@/hooks/use-websocket";
import { Wifi, WifiOff } from "lucide-react";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { connected } = useWebSocket();

  return (
    <div className="h-screen w-full flex flex-col bg-background text-foreground relative overflow-hidden">
      {/* HUD Scanline Effect */}
      <div className="scanline" />
      
      {/* Top Header / Status Bar */}
      <header className="h-12 border-b border-border bg-black/50 backdrop-blur flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center bg-primary/20 border border-primary text-primary font-bold font-display rounded-sm">
            DLS
          </div>
          <h1 className="text-xl font-display glow-text text-primary tracking-widest uppercase m-0">
            Comm-Link Active
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground uppercase tracking-widest">
          <span className="flex items-center gap-2">
            Signal: {connected ? (
              <span className="text-primary flex items-center gap-1"><Wifi className="w-3 h-3" /> Online</span>
            ) : (
              <span className="text-destructive flex items-center gap-1"><WifiOff className="w-3 h-3" /> Offline</span>
            )}
          </span>
          <span className="hidden md:inline-block border-l border-border pl-4">System Nominal</span>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 flex overflow-hidden z-10">
        <Sidebar />
        <main className="flex-1 relative flex flex-col bg-black/20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,85,0,0.02)_0%,rgba(0,0,0,0)_80%)] pointer-events-none" />
          {children}
        </main>
        <RightSidebar />
      </div>
    </div>
  );
}
