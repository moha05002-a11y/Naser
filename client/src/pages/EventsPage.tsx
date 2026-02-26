import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useEvents, useCreateEvent, useAttendEvent } from "@/hooks/use-events";
import { formatDistanceToNow, isPast } from "date-fns";
import { Calendar, Users, MapPin, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";

export default function EventsPage() {
  const { data: events = [] } = useEvents();
  const { data: user } = useAuth();
  const createEvent = useCreateEvent();
  const attendEvent = useAttendEvent();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", eventDate: "" });

  const isAdmin = user?.role === 'owner' || user?.role === 'admin';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createEvent.mutate(
      { ...formData, eventDate: new Date(formData.eventDate) },
      { onSuccess: () => setIsCreateOpen(false) }
    );
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full overflow-hidden p-6 z-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-primary tracking-widest uppercase glow-text mb-1">Command Events</h1>
            <p className="text-muted-foreground font-mono text-sm uppercase tracking-wide">Coordinate tactical operations and gatherings</p>
          </div>
          {isAdmin && (
            <Button onClick={() => setIsCreateOpen(true)} className="bg-primary hover:bg-primary/80 text-white font-display tracking-widest uppercase hud-border">
              Schedule Operation
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-12">
          {events.map((event: any) => {
            const date = new Date(event.eventDate);
            const past = isPast(date);
            const isAttending = event.attendees?.some((a: any) => a.userId === user?.id);

            return (
              <div key={event.id} className="bg-card border border-border p-5 rounded-sm hud-border group hover:border-primary/50 transition-colors flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-primary/10 border border-primary flex items-center justify-center text-primary rounded-sm">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-foreground uppercase tracking-wide">{event.title}</h3>
                      <div className="flex items-center gap-1 text-xs font-mono text-primary">
                        {past ? <AlertTriangle className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                        {past ? 'Mission Concluded' : `T-Minus ${formatDistanceToNow(date)}`}
                      </div>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-6 flex-1 font-sans border-l-2 border-border pl-3">
                  {event.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
                    <Users className="w-4 h-4" />
                    <span>{event.attendees?.length || 0} Personnel</span>
                  </div>
                  {!past && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => attendEvent.mutate(event.id)}
                      className={`font-display uppercase tracking-widest ${isAttending ? 'bg-primary/20 text-primary border-primary hover:bg-destructive hover:text-white hover:border-destructive' : 'border-border text-foreground hover:bg-primary hover:text-white hover:border-primary'}`}
                    >
                      {isAttending ? <><CheckCircle2 className="w-4 h-4 mr-2" /> Enlisted</> : 'Enlist Now'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="bg-card border border-primary/30 hud-border">
            <DialogHeader>
              <DialogTitle className="font-display uppercase tracking-widest text-primary glow-text text-xl">Schedule Operation</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-muted-foreground">Operation Title</label>
                <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="bg-background border-border font-mono" />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-muted-foreground">Description</label>
                <Input required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="bg-background border-border font-mono" />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-muted-foreground">Execution Date/Time</label>
                <Input required type="datetime-local" value={formData.eventDate} onChange={e => setFormData({...formData, eventDate: e.target.value})} className="bg-background border-border font-mono" />
              </div>
              <Button type="submit" disabled={createEvent.isPending} className="w-full bg-primary hover:bg-primary/80 text-white font-display tracking-widest uppercase mt-4">
                {createEvent.isPending ? "Transmitting..." : "Broadcast Orders"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
