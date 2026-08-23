import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Link } from 'react-router-dom';
import { 
  Users, Activity, Plus, IndianRupee, PieChart, Landmark
} from 'lucide-react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { motion } from 'framer-motion';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { isGaneshMode } = useTheme();

  const [stats, setStats] = useState({
    totalDonations: 0,
    totalAmount: 0,
    cashAmount: 0,
    upiAmount: 0,
    otherAmount: 0,
    uniqueDonors: 0
  });

  const [recentDonations, setRecentDonations] = useState<any[]>([]);

  useEffect(() => {
    // Listen for donations to compute stats
    const qDonations = query(collection(db, 'donations'), orderBy('createdAt', 'desc'));
    const unsubDonations = onSnapshot(qDonations, (snapshot) => {
      let count = 0;
      let amount = 0;
      let cash = 0;
      let upi = 0;
      let other = 0;
      const donors = new Set<string>();
      
      const recent: any[] = [];

      snapshot.forEach(doc => {
        const data = doc.data();
        const amt = Number(data.amount) || 0;
        
        count++;
        amount += amt;
        
        if (data.method === 'CASH') cash += amt;
        else if (data.method === 'UPI') upi += amt;
        else other += amt;

        if (data.donorName) {
          donors.add(data.donorName.trim().toLowerCase());
        }

        if (recent.length < 5) {
          recent.push({ id: doc.id, ...data });
        }
      });

      setStats({
        totalDonations: count,
        totalAmount: amount,
        cashAmount: cash,
        upiAmount: upi,
        otherAmount: other,
        uniqueDonors: donors.size
      });
      setRecentDonations(recent);
    });

    return () => {
      unsubDonations();
    };
  }, []);

  return (
    <div className="space-y-8 pb-10">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden glass border border-primary/20 shadow-[0_0_30px_rgba(255,153,0,0.15)] p-8 md:p-12 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6">
        {isGaneshMode && (
          <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-60 pointer-events-none" />
        )}
        <div className="z-10 relative">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground mb-2">
              Welcome back, <span className="text-primary">{user?.name?.split(' ')[0] || 'Admin'}</span>
            </h1>
            <p className="text-muted-foreground text-lg">Committee Dashboard</p>
          </motion.div>
        </div>
        <div className="z-10 bg-primary/10 rounded-2xl p-4 border border-primary/20">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-3xl font-devanagari font-bold shadow-lg">
            ॐ
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <motion.div whileHover={{ y: -5 }} className="glass p-5 rounded-2xl border border-border/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><IndianRupee size={64}/></div>
          <p className="text-sm font-medium text-muted-foreground mb-1 relative z-10">Total Amount</p>
          <h3 className="text-3xl font-bold text-green-400 relative z-10">₹ {stats.totalAmount.toLocaleString()}</h3>
        </motion.div>
        
        <motion.div whileHover={{ y: -5 }} className="glass p-5 rounded-2xl border border-border/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Activity size={64}/></div>
          <p className="text-sm font-medium text-muted-foreground mb-1 relative z-10">Total Donations</p>
          <h3 className="text-3xl font-bold text-foreground relative z-10">{stats.totalDonations}</h3>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass p-5 rounded-2xl border border-border/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Users size={64}/></div>
          <p className="text-sm font-medium text-muted-foreground mb-1 relative z-10">Unique Donors</p>
          <h3 className="text-3xl font-bold text-blue-400 relative z-10">{stats.uniqueDonors}</h3>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass p-5 rounded-2xl border border-border/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><PieChart size={64}/></div>
          <p className="text-sm font-medium text-muted-foreground mb-1 relative z-10">Cash Collection</p>
          <h3 className="text-3xl font-bold text-orange-400 relative z-10">₹ {stats.cashAmount.toLocaleString()}</h3>
        </motion.div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass p-4 rounded-xl border border-border/50 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/20 text-blue-400 rounded-lg"><Activity size={24} /></div>
            <div>
              <p className="text-sm text-muted-foreground">UPI Collection</p>
              <p className="text-xl font-bold">₹ {stats.upiAmount.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="glass p-4 rounded-xl border border-border/50 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500/20 text-purple-400 rounded-lg"><Landmark size={24} /></div>
            <div>
              <p className="text-sm text-muted-foreground">Bank/Other Collection</p>
              <p className="text-xl font-bold">₹ {stats.otherAmount.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Quick Actions */}
        <div className="glass p-6 rounded-2xl border border-border/50 flex flex-col h-full">
          <h3 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
            <Plus size={20} className="text-primary"/> Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3 flex-1">
            <Link to="/admin/donations" className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-primary/10 hover:border-primary/50 transition-all border border-border/50 text-center">
              <IndianRupee size={24} className="text-primary mb-1" />
              <span className="text-sm font-medium">Add Donation</span>
            </Link>
            <Link to="/admin/donors" className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-primary/10 hover:border-primary/50 transition-all border border-border/50 text-center">
              <Users size={24} className="text-blue-400 mb-1" />
              <span className="text-sm font-medium">View Donors</span>
            </Link>
            <Link to="/admin/reports" className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-primary/10 hover:border-primary/50 transition-all border border-border/50 text-center col-span-2">
              <PieChart size={24} className="text-orange-400 mb-1" />
              <span className="text-sm font-medium">Financial Reports</span>
            </Link>
          </div>
        </div>

        {/* Recent Donations */}
        <div className="glass p-6 rounded-2xl border border-border/50 col-span-1 lg:col-span-2 flex flex-col h-full">
          <h3 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
            <Activity size={20} className="text-primary"/> Recent Donations
          </h3>
          <div className="space-y-4 flex-1">
            {recentDonations.length > 0 ? (
              recentDonations.map((d) => (
                <div key={d.id} className="flex items-start justify-between p-3 hover:bg-white/5 rounded-xl transition-colors border border-transparent hover:border-border/50">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                      <IndianRupee size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{d.donorName}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Method: {d.method}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-400">₹ {d.amount?.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.date ? new Date(d.date).toLocaleDateString() : 'Just now'}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-10 opacity-50">
                <Activity size={32} className="mb-3 text-muted-foreground"/>
                <p className="text-sm text-muted-foreground">No recent donations.</p>
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-border/50 text-center">
            <Link to="/admin/donations" className="text-sm text-primary hover:underline">View All Donations</Link>
          </div>
        </div>
      </div>
    </div>
  );
};
