import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Search, Users, IndianRupee, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { exportToExcel } from '../../lib/exportUtils';

interface DonorSummary {
  name: string;
  count: number;
  total: number;
  lastDonationDate: string;
}

export const Donors: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [donors, setDonors] = useState<DonorSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'donations'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const summaryMap = new Map<string, DonorSummary>();
      
      snapshot.forEach(doc => {
        const data = doc.data();
        const name = data.donorName?.trim() || 'Anonymous';
        const amount = Number(data.amount) || 0;
        const dateStr = data.date || data.createdAt?.toDate()?.toISOString() || '';
        
        if (summaryMap.has(name)) {
          const existing = summaryMap.get(name)!;
          existing.count += 1;
          existing.total += amount;
          if (dateStr && (!existing.lastDonationDate || dateStr > existing.lastDonationDate)) {
            existing.lastDonationDate = dateStr;
          }
        } else {
          summaryMap.set(name, {
            name,
            count: 1,
            total: amount,
            lastDonationDate: dateStr
          });
        }
      });
      
      const sortedDonors = Array.from(summaryMap.values()).sort((a, b) => b.total - a.total);
      setDonors(sortedDonors);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filtered = donors.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const prepareExportData = () => {
    const columns = ['Donor Name', 'Total Donations', 'Total Amount (₹)', 'Last Donation Date'];
    const data = filtered.map(d => [
      d.name, d.count, d.total, d.lastDonationDate ? new Date(d.lastDonationDate).toLocaleDateString() : '-'
    ]);
    const grandTotal = filtered.reduce((sum, d) => sum + d.total, 0);
    data.push(['GRAND TOTAL', '', grandTotal, '']);
    return { columns, data };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Donors</h1>
          <p className="text-muted-foreground">Aggregated view of all contributors.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => exportToExcel({ title: 'Donors Report', filename: 'RR_Youth_Donors', ...prepareExportData() })}
            className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
          >
            <Download size={16} /> Export Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="glass p-4 rounded-xl border border-border/50">
          <div className="flex items-center gap-3 text-muted-foreground mb-2">
            <Users size={18} className="text-blue-400" />
            <span className="font-medium">Total Unique Donors</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{donors.length}</p>
        </div>
      </div>

      <div className="glass rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between border border-border/50">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            placeholder="Search donors by name..."
            className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass rounded-xl overflow-hidden border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">Donor Name</th>
                <th className="px-6 py-4 font-medium">Number of Donations</th>
                <th className="px-6 py-4 font-medium">Total Contributed</th>
                <th className="px-6 py-4 font-medium">Last Donation Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">Loading...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">No donors found.</td>
                </tr>
              ) : (
                filtered.map((d: DonorSummary, index: number) => (
                  <motion.tr 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    key={index} 
                    className="border-b border-border/50 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4 text-foreground font-medium">{d.name}</td>
                    <td className="px-6 py-4 text-muted-foreground">{d.count}</td>
                    <td className="px-6 py-4 font-semibold text-green-400 flex items-center">
                      <IndianRupee size={14} className="mr-1" />
                      {d.total.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {d.lastDonationDate ? new Date(d.lastDonationDate).toLocaleDateString() : '-'}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
