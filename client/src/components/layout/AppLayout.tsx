import { ReactNode, useState } from "react";
import Sidebar from "./Sidebar";
import RightSidebar from "./RightSidebar";
import { useWebSocket } from "@/hooks/use-websocket";
import { Wifi, WifiOff, Menu, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { connected } = useWebSocket();
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);

  return (
    <div className="h-screen w-full flex flex-col bg-background text-foreground relative overflow-hidden">
      {/* HUD Scanline Effect */}
      <div className="scanline" />
      
      {/* Top Header / Status Bar */}
      <header className="h-12 border-b border-border bg-black/50 backdrop-blur flex items-center justify-between px-4 md:px-6 z-20 relative">
        <div className="flex items-center gap-2 md:gap-3">
          <Sheet open={leftOpen} onOpenChange={setLeftOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 bg-background border-r border-border">
              <Sidebar onSelect={() => setLeftOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center bg-primary/20 border border-primary text-primary font-bold font-display rounded-sm text-sm md:text-base">
            DLS
          </div>
          <h1 className="text-sm md:xl font-display glow-text text-primary tracking-widest uppercase m-0 truncate">
            Comm-Link
          </h1>
        </div>

        <div className="flex items-center gap-2 md:gap-4 text-[10px] md:text-xs font-mono text-muted-foreground uppercase tracking-widest">
          <span className="flex items-center gap-1 md:gap-2">
            {connected ? (
              <span className="text-primary flex items-center gap-1"><Wifi className="w-3 h-3" /> <span className="hidden sm:inline">Online</span></span>
            ) : (
              <span className="text-destructive flex items-center gap-1"><WifiOff className="w-3 h-3" /> <span className="hidden sm:inline">Offline</span></span>
            )}
          </span>
          <span className="hidden md:inline-block border-l border-border pl-4">System Nominal</span>
          
          <Sheet open={rightOpen} onOpenChange={setRightOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Users className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="p-0 w-72 bg-background border-l border-border">
              <RightSidebar />
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 flex overflow-hidden z-10">
        <div className="hidden md:block">
          <Sidebar />
        </div>
        <main className="flex-1 relative flex flex-col bg-black/20 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,85,0,0.02)_0%,rgba(0,0,0,0)_80%)] pointer-events-none" />
          {children}
        </main>
        <div className="hidden md:block">
          <RightSidebar />
        </div>
      </div>
    </div>
  );
}
