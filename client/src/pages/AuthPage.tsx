import { useState } from "react";
import { useLogin, useRegister } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: "", password: "", language: "en" });
  
  const login = useLogin();
  const register = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      login.mutate({ username: formData.username, password: formData.password }, {
        onSuccess: () => setLocation("/chat/1") // Redirect to general room or home
      });
    } else {
      register.mutate(formData, {
        onSuccess: () => setLocation("/chat/1")
      });
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-background text-foreground overflow-hidden font-sans relative">
      {/* Background Effect */}
      <div className="absolute inset-0 z-0">
        {/* Doomsday ruined city landscape from Unsplash */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1506501139174-099022df5260?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-luminosity grayscale" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/20" />
        <div className="scanline" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-16 lg:px-24">
        <div className="mb-12 flex items-center gap-3">
          <div className="w-12 h-12 flex items-center justify-center bg-primary border-2 border-white/20 text-white rounded shadow-[0_0_20px_rgba(255,85,0,0.5)]">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-4xl font-display font-bold uppercase tracking-[0.2em] glow-text text-white">
            Doomsday<span className="text-primary block text-xl">Last Survivors</span>
          </h1>
        </div>

        <div className="bg-card/60 backdrop-blur-md border border-border p-8 rounded-sm hud-border relative">
          <h2 className="text-2xl font-display uppercase tracking-widest text-primary mb-6">
            {isLogin ? "Authentication Protocol" : "Enlistment Protocol"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-mono flex justify-between">
                <span>Callsign</span>
                <span className="text-primary/50">REQ_ID_001</span>
              </label>
              <Input 
                required 
                value={formData.username}
                onChange={e => setFormData({...formData, username: e.target.value})}
                className="bg-black/50 border-border focus-visible:ring-primary focus-visible:border-primary font-mono text-lg h-12"
                placeholder="Enter Callsign..."
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-mono flex justify-between">
                <span>Passcode</span>
                <span className="text-primary/50">SEC_LEVEL_3</span>
              </label>
              <Input 
                required 
                type="password"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                className="bg-black/50 border-border focus-visible:ring-primary focus-visible:border-primary font-mono text-lg h-12"
                placeholder="••••••••"
              />
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-muted-foreground font-mono">Comms Language</label>
                <select 
                  value={formData.language}
                  onChange={e => setFormData({...formData, language: e.target.value})}
                  className="w-full bg-black/50 border border-border rounded-md px-3 h-12 focus:outline-none focus:ring-2 focus:ring-primary font-mono text-foreground"
                >
                  <option value="en">English (Global)</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="zh">Chinese</option>
                  <option value="ru">Russian</option>
                  <option value="ja">Japanese</option>
                </select>
              </div>
            )}

            {(login.error || register.error) && (
              <div className="p-3 border border-destructive/50 bg-destructive/10 text-destructive text-sm font-mono uppercase tracking-wide rounded">
                ERROR: {(login.error || register.error)?.message}
              </div>
            )}

            <Button 
              type="submit" 
              disabled={login.isPending || register.isPending}
              className="w-full h-12 text-lg font-display uppercase tracking-widest glow-box bg-primary hover:bg-primary/90 text-white mt-4"
            >
              {isLogin ? (login.isPending ? "Authenticating..." : "Establish Link") : (register.isPending ? "Registering..." : "Initialize Profile")}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border/50 text-center">
            <button 
              type="button" 
              onClick={() => setIsLogin(!isLogin)}
              className="text-muted-foreground hover:text-primary font-mono text-sm uppercase tracking-widest transition-colors"
            >
              {isLogin ? "Request New Enlistment →" : "Return to Authentication →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
