import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { IndianRupee, PieChart, TrendingUp, Calendar as CalendarIcon, Users } from 'lucide-react';
import { motion } from 'framer-motion';

export const Reports: React.FC = () => {
  const [donations, setDonations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'donations'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
      setDonations(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Compute stats
  const totalCollection = donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const totalDonations = donations.length;
  
  const cashTotal = donations.filter(d => d.method === 'CASH').reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const upiTotal = donations.filter(d => d.method === 'UPI').reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const otherTotal = totalCollection - (cashTotal + upiTotal);

  // Group by Date for Daily Collection
  const dailyCollection = donations.reduce((acc, d) => {
    const dateStr = d.date ? new Date(d.date).toLocaleDateString() : (d.createdAt?.toDate()?.toLocaleDateString() || 'Unknown');
    acc[dateStr] = (acc[dateStr] || 0) + (Number(d.amount) || 0);
    return acc;
  }, {} as Record<string, number>);



  if (isLoading) {
    return <div className="text-center py-20 text-muted-foreground">Loading reports...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Financial Reports</h1>
        <p className="text-muted-foreground">Detailed breakdown of festival collections.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass p-4 rounded-xl border border-border/50">
          <div className="flex items-center gap-3 text-muted-foreground mb-2">
            <IndianRupee size={18} className="text-primary" />
            <span className="font-medium">Total Collection</span>
          </div>
          <p className="text-2xl font-bold text-foreground">₹ {totalCollection.toLocaleString()}</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass p-4 rounded-xl border border-border/50">
          <div className="flex items-center gap-3 text-muted-foreground mb-2">
            <Users size={18} className="text-blue-400" />
            <span className="font-medium">Total Donations</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalDonations}</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass p-6 rounded-xl border border-border/50 col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="text-primary" size={20} />
            <h2 className="text-xl font-bold">Payment Methods</h2>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Cash</span>
                <span className="font-bold">₹ {cashTotal.toLocaleString()}</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-2">
                <div className="bg-green-400 h-2 rounded-full" style={{ width: `${totalCollection ? (cashTotal/totalCollection)*100 : 0}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>UPI</span>
                <span className="font-bold">₹ {upiTotal.toLocaleString()}</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-2">
                <div className="bg-blue-400 h-2 rounded-full" style={{ width: `${totalCollection ? (upiTotal/totalCollection)*100 : 0}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Other (Bank)</span>
                <span className="font-bold">₹ {otherTotal.toLocaleString()}</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-2">
                <div className="bg-orange-400 h-2 rounded-full" style={{ width: `${totalCollection ? (otherTotal/totalCollection)*100 : 0}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass p-6 rounded-xl border border-border/50 col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="text-primary" size={20} />
            <h2 className="text-xl font-bold">Daily Collection</h2>
          </div>
          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
            {Object.entries(dailyCollection).sort((a,b) => new Date(b[0]).getTime() - new Date(a[0]).getTime()).map(([date, amount]) => (
              <div key={date} className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CalendarIcon size={14} />
                  <span>{date}</span>
                </div>
                <span className="font-bold text-foreground">₹ {(amount as number).toLocaleString()}</span>
              </div>
            ))}
            {Object.keys(dailyCollection).length === 0 && (
              <p className="text-muted-foreground text-center py-4">No data available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
