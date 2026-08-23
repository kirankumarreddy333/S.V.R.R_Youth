import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, IndianRupee, Users, LogOut, Settings, 
  ImageIcon, FileText, UserPlus, Music, 
  Gamepad2, Waves, MapPin, Activity, Moon, Sparkles, Home
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const { isGaneshMode, toggleGaneshMode } = useTheme();

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard, section: 'Overview' },
    
    // Festival specific
    { name: 'Aagamanam', href: '/admin/aagamanam', icon: MapPin, section: 'Festival' },
    { name: 'Annadanam', href: '/admin/annadanam', icon: Users, section: 'Festival' },
    { name: 'Bhajana', href: '/admin/bhajana', icon: Activity, section: 'Festival' },
    { name: 'Aatala Potilu', href: '/admin/games', icon: Gamepad2, section: 'Festival' },
    { name: 'Nimarjanam', href: '/admin/nimarjanam', icon: Waves, section: 'Festival' },
    { name: 'DJ Events', href: '/admin/dj-events', icon: Music, section: 'Festival' },

    // Financial
    { name: 'Donations', href: '/admin/donations', icon: IndianRupee, section: 'Finance' },
    { name: 'Donors', href: '/admin/donors', icon: Users, section: 'Finance' },
    { name: 'Expenses', href: '/admin/expenses', icon: IndianRupee, section: 'Finance' },
    
    // Management
    { name: 'Volunteers', href: '/admin/volunteers', icon: UserPlus, section: 'Management' },
    { name: 'Members', href: '/admin/members', icon: Users, section: 'Management' },
    { name: 'Sponsors', href: '/admin/sponsors', icon: IndianRupee, section: 'Management' },
    { name: 'Prev Celebrations', href: '/admin/previous-celebrations', icon: Sparkles, section: 'Management' },
    { name: 'Albums', href: '/admin/albums', icon: ImageIcon, section: 'Management' },
    { name: 'Reports', href: '/admin/reports', icon: FileText, section: 'Management' },
    { name: 'Settings', href: '/admin/settings', icon: Settings, section: 'Management' },
  ];

  // Group by sections
  const sections = ['Overview', 'Festival', 'Finance', 'Management'];

  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      {isGaneshMode && <div className="mandala-bg opacity-30" />}
      
      {/* Sidebar */}
      <aside className="w-64 glass flex-shrink-0 flex flex-col hidden md:flex border-r border-border/50 z-20">
        <div className="p-6 border-b border-border/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">ॐ</div>
            <div>
              <h2 className="text-xl font-bold text-primary tracking-tight">RRYouth-2026</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Ganesh Utsav Admin</p>
            </div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
          <nav className="px-4 space-y-6">
            {sections.map(section => (
              <div key={section}>
                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {section}
                </h3>
                <div className="space-y-1">
                  {navigation.filter(item => item.section === section).map((item) => {
                    const isActive = location.pathname === item.href || (location.pathname === '/admin' && item.href === '/admin' && location.pathname.length === 6);
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                          isActive
                            ? 'bg-primary text-primary-foreground font-medium shadow-[0_0_15px_rgba(255,153,0,0.2)]'
                            : 'text-muted-foreground hover:bg-white/10 hover:text-foreground'
                        }`}
                      >
                        <item.icon size={18} />
                        <span className="text-sm">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
        
        <div className="p-4 border-t border-border/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-foreground truncate">{user?.name || 'Admin User'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={toggleGaneshMode}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-border/50"
              title="Toggle Theme"
            >
              {isGaneshMode ? <Moon size={14} /> : <Sparkles size={14} className="text-primary" />}
            </button>
            <button
              onClick={logout}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs text-destructive hover:bg-destructive/10 rounded-lg transition-colors border border-destructive/20"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Subtle background effects for premium feel */}
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        
        {/* Mobile Header */}
        <header className="md:hidden glass px-4 py-3 flex items-center justify-between border-b border-border/50 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">ॐ</div>
            <h2 className="text-lg font-bold text-primary">RRYouth</h2>
          </div>
          <Link to="/" className="p-2 bg-white/5 rounded-full"><Home size={18} /></Link>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="max-w-7xl mx-auto min-h-full flex flex-col"
          >
            <Outlet />
          </motion.div>
          
          {/* Footer inside main content area */}
          <footer className="mt-12 pt-6 border-t border-border/30 text-center pb-4">
            <h3 className="font-bold text-lg text-primary tracking-tight">RRYouth-2026</h3>
            <p className="text-xs text-muted-foreground mt-1 mb-3">Celebrating devotion, unity, culture and community together.</p>
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest">
              Built with devotion • Powered by technology
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
};
