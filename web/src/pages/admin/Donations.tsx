import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { Search, Plus, IndianRupee, Download, Trash, Edit2, Filter, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { exportToExcel, exportToPDF } from '../../lib/exportUtils';

export const Donations: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [donations, setDonations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Filter state
  const [filterMethod, setFilterMethod] = useState('ALL');
  const [filterDate, setFilterDate] = useState('');
  const [filterMinAmount, setFilterMinAmount] = useState('');
  const [filterMaxAmount, setFilterMaxAmount] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  const [formData, setFormData] = useState({
    donorName: '', amount: '', method: 'CASH', notes: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'donations'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(d => {
        data.push({ id: d.id, ...d.data() });
      });
      setDonations(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentEditId(null);
    setFormData({ donorName: '', amount: '', method: 'CASH', notes: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (donation: any) => {
    setIsEditMode(true);
    setCurrentEditId(donation.id);
    setFormData({
      donorName: donation.donorName || '',
      amount: donation.amount ? donation.amount.toString() : '',
      method: donation.method || 'CASH',
      notes: donation.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(formData.amount);
    if (amountNum <= 0) {
      alert("Amount must be greater than 0");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditMode && currentEditId) {
        await updateDoc(doc(db, 'donations', currentEditId), {
          donorName: formData.donorName,
          amount: amountNum,
          method: formData.method,
          notes: formData.notes,
          updatedAt: serverTimestamp(),
          updatedBy: user?.name || 'Unknown'
        });
      } else {
        await addDoc(collection(db, 'donations'), {
          donorName: formData.donorName,
          amount: amountNum,
          method: formData.method,
          notes: formData.notes,
          date: new Date().toISOString(),
          createdAt: serverTimestamp(),
          createdBy: user?.name || 'Unknown'
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving document: ", error);
      alert("Failed to save donation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this donation?")) {
      await deleteDoc(doc(db, 'donations', id));
    }
  };

  const clearFilters = () => {
    setFilterMethod('ALL');
    setFilterDate('');
    setFilterMinAmount('');
    setFilterMaxAmount('');
    setSearchTerm('');
  };

  const filtered = donations.filter(d => {
    // Search
    const matchesSearch = 
      d.donorName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      d.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Method
    const matchesMethod = filterMethod === 'ALL' || d.method === filterMethod;
    
    // Date
    let matchesDate = true;
    if (filterDate && d.date) {
      const dDate = new Date(d.date).toISOString().split('T')[0];
      matchesDate = dDate === filterDate;
    }

    // Amount Range
    let matchesMin = true;
    let matchesMax = true;
    if (filterMinAmount) matchesMin = (d.amount || 0) >= Number(filterMinAmount);
    if (filterMaxAmount) matchesMax = (d.amount || 0) <= Number(filterMaxAmount);

    return matchesSearch && matchesMethod && matchesDate && matchesMin && matchesMax;
  });

  const prepareExportData = () => {
    const columns = ['Donor Name', 'Amount (₹)', 'Method', 'Notes', 'Date', 'Created By'];
    const data = filtered.map(d => [
      d.donorName, d.amount, d.method, d.notes, new Date(d.date || d.createdAt?.toDate()).toLocaleDateString(), d.createdBy || 'Unknown'
    ]);
    const total = filtered.reduce((sum, d) => sum + (d.amount || 0), 0);
    data.push(['TOTAL', total, '', '', '', '']);
    return { columns, data };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Donations</h1>
          <p className="text-muted-foreground">Manage and track all donations in real-time.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => exportToExcel({ title: 'Donations Report', filename: 'RR_Youth_Donations', ...prepareExportData() })}
            className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
          >
            <Download size={16} /> Excel
          </button>
          <button 
            onClick={() => exportToPDF({ title: 'Donations Report', filename: 'RR_Youth_Donations', ...prepareExportData() })}
            className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
          >
            <Download size={16} /> PDF
          </button>
          <button 
            onClick={openAddModal}
            className="bg-primary text-primary-foreground flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 shadow-[0_0_15px_rgba(255,153,0,0.3)]"
          >
            <Plus size={16} /> Add Donation
          </button>
        </div>
      </div>

      <div className="glass rounded-xl p-4 border border-border/50">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Search by name or notes..."
              className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border ${showFilters ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border text-foreground'}`}
          >
            <Filter size={16} /> Filters
          </button>
        </div>

        {/* Extended Filters */}
        {showFilters && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-4 pt-4 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Method</label>
              <select value={filterMethod} onChange={e => setFilterMethod(e.target.value)} className="w-full bg-background border border-border rounded-lg p-2 text-sm">
                <option value="ALL">All Methods</option>
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Date</label>
              <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="w-full bg-background border border-border rounded-lg p-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Min Amount (₹)</label>
              <input type="number" value={filterMinAmount} onChange={e => setFilterMinAmount(e.target.value)} className="w-full bg-background border border-border rounded-lg p-2 text-sm" placeholder="e.g. 500" />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Max Amount (₹)</label>
              <div className="flex gap-2">
                <input type="number" value={filterMaxAmount} onChange={e => setFilterMaxAmount(e.target.value)} className="w-full bg-background border border-border rounded-lg p-2 text-sm" placeholder="e.g. 5000" />
                <button onClick={clearFilters} className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20" title="Clear Filters">
                  <X size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="glass rounded-xl overflow-hidden border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">Donor Name</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Method</th>
                <th className="px-6 py-4 font-medium hidden md:table-cell">Notes</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No donations found matching criteria.</td>
                </tr>
              ) : (
                filtered.map((d: any) => (
                  <motion.tr 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    key={d.id} 
                    className="border-b border-border/50 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4 text-foreground font-medium">{d.donorName}</td>
                    <td className="px-6 py-4 font-semibold text-green-400 flex items-center">
                      <IndianRupee size={14} className="mr-1" />
                      {d.amount?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4"><span className="px-2 py-1 bg-white/10 rounded text-xs">{d.method}</span></td>
                    <td className="px-6 py-4 text-muted-foreground hidden md:table-cell max-w-[200px] truncate" title={d.notes}>{d.notes || '-'}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {d.date ? new Date(d.date).toLocaleDateString() : (d.createdAt?.toDate()?.toLocaleDateString() || '-')}
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button onClick={() => openEditModal(d)} className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-primary"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(d.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-400"><Trash size={16} /></button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-background border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-foreground">{isEditMode ? 'Edit Donation' : 'Add Donation'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Donor Name</label>
                <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.donorName} onChange={e => setFormData({...formData, donorName: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Amount (₹)</label>
                  <input required type="number" min="1" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Method</label>
                  <select className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.method} onChange={e => setFormData({...formData, method: e.target.value})}>
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Notes</label>
                <textarea className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold shadow-[0_0_10px_rgba(255,153,0,0.3)]">
                  {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Add Donation')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
