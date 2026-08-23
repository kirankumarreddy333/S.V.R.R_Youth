import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sparkles, Calendar, MapPin, Users, Music } from 'lucide-react';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const PublicHome: React.FC = () => {
  const { isGaneshMode, toggleGaneshMode } = useTheme();
  
  // Simple particle system
  const [particles, setParticles] = useState<{x: number, y: number, delay: number}[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Mobile app redirect logic removed as we are separating flutter from web
  }, [navigate]);
  
  useEffect(() => {
    if (isGaneshMode) {
      const newParticles = Array.from({ length: 20 }).map(() => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 5
      }));
      setParticles(newParticles);
    } else {
      setParticles([]);
    }
  }, [isGaneshMode]);

  useEffect(() => {
    // Listen to various collections to show a combined "Upcoming Events" view for the public
    const collections = ['aagamanam', 'annadanam', 'bhajana', 'djEvents'];
    const unsubs = collections.map(colName => {
      const q = query(collection(db, colName), orderBy('date', 'asc'), limit(3));
      return onSnapshot(q, (snapshot) => {
        setUpcomingEvents(prev => {
          // Remove old events from this collection
          let updated = prev.filter(e => e.type !== colName);
          // Add new events
          snapshot.docs.forEach(doc => {
            updated.push({ id: doc.id, type: colName, ...doc.data() });
          });
          // Sort by date
          return updated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 6);
        });
      });
    });

    return () => unsubs.forEach(unsub => unsub());
  }, []);

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'aagamanam': return <MapPin className="text-primary" />;
      case 'annadanam': return <Users className="text-green-400" />;
      case 'bhajana': return <Music className="text-orange-400" />;
      case 'djEvents': return <Music className="text-purple-400" />;
      default: return <Calendar className="text-primary" />;
    }
  };

  const getEventTitle = (event: any) => {
    return event.title || event.eventName || event.programName || `${event.type === 'annadanam' ? 'Maha Annadanam' : 'Event'}`;
  };

  const scrollToPrograms = () => {
    document.getElementById('programs')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">
      {isGaneshMode && <div className="mandala-bg fixed inset-0 opacity-20 pointer-events-none" />}
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">ॐ</div>
          <span className="font-bold text-xl tracking-tight hidden sm:block">RR_Youth</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleGaneshMode} 
            className="p-2 rounded-full hover:bg-white/10 transition-colors flex items-center gap-2 text-sm"
          >
            {isGaneshMode ? <><Sparkles size={16} className="text-primary"/> <span className="hidden sm:inline">Ganesh Mode</span></> : <><Moon size={16}/> <span className="hidden sm:inline">Standard</span></>}
          </button>
          <Link to="/login" className="px-4 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground rounded-full text-sm font-medium transition-all">
            Admin
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-screen text-center">
        
        {isGaneshMode && <div className="divine-glow" />}

        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="particle"
            initial={{ top: `${p.y}vh`, left: `${p.x}vw`, opacity: 0 }}
            animate={{ top: [`${p.y}vh`, `${p.y - 20}vh`], opacity: [0, 0.5, 0] }}
            transition={{ duration: 4, repeat: Infinity, delay: p.delay, ease: "linear" }}
          />
        ))}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="z-10"
        >
          {isGaneshMode && (
            <motion.h2 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 1 }}
              className="text-primary font-devanagari text-2xl md:text-3xl mb-4"
            >
              श्री गणेशाय नमः
            </motion.h2>
          )}

          <div className="inline-block px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary font-medium text-sm md:text-base mb-6 shadow-[0_0_15px_rgba(255,153,0,0.15)]">
            Ramanapalli Village, Nadi Veedhi
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/50">
            Ganesh Chaturthi <span className="text-primary">2026</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 italic">
            "Together We Celebrate. Together We Serve."
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-[0_0_25px_rgba(255,153,0,0.4)]">
              Support Utsav
            </button>
            <button onClick={scrollToPrograms} className="w-full sm:w-auto px-8 py-4 glass border border-border/50 text-foreground rounded-full font-bold text-lg hover:bg-white/10 transition-colors">
              View Programs
            </button>
          </div>
        </motion.div>
      </main>

      {/* Public Programs Section */}
      <section id="programs" className="relative py-24 px-6 max-w-7xl mx-auto z-10 border-t border-border/30">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">Festival Programs</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">Join us in celebrating the 2026 Ganesh Utsav. All are welcome to participate in our events.</p>
        </div>

        {upcomingEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => (
              <motion.div 
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass p-6 rounded-2xl border border-border/50 hover:border-primary/50 transition-colors group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-white/5 rounded-xl group-hover:bg-white/10 transition-colors">
                    {getEventIcon(event.type)}
                  </div>
                  <span className="px-3 py-1 text-xs font-medium bg-white/5 rounded-full border border-border/50">
                    {event.date}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">{getEventTitle(event)}</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {event.time && <p className="flex items-center gap-2"><Calendar size={14}/> {event.time}</p>}
                  {(event.venue || event.location) && <p className="flex items-center gap-2"><MapPin size={14}/> {event.venue || event.location}</p>}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 glass rounded-2xl border border-border/50">
            <Calendar size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-foreground mb-2">Programs Being Scheduled</h3>
            <p className="text-muted-foreground">Check back soon for the official 2026 festival itinerary.</p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="relative border-t border-border/30 py-12 px-6 z-10 bg-background/50 backdrop-blur-md text-center">
        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold mx-auto mb-4 text-2xl font-devanagari">ॐ</div>
        <h3 className="font-bold text-xl text-primary tracking-tight">RRYouth-2026</h3>
        <p className="text-sm text-muted-foreground mt-2 mb-6">Celebrating devotion, unity, culture and community together.</p>
        <p className="text-xs text-muted-foreground/60 uppercase tracking-widest">
          Built with devotion • Powered by technology
        </p>
      </footer>
    </div>
  );
};
