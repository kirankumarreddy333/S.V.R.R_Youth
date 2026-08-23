import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Search, Plus, IndianRupee, Download, Trash, Edit2, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { exportToExcel, exportToPDF } from '../../lib/exportUtils';
import { FileUploader } from '../../components/FileUploader';

export const Expenses: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expenses, setExpenses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [newExpense, setNewExpense] = useState({
    category: 'Decoration', description: '', amount: '', paidTo: '', method: 'CASH', notes: '', billUrl: ''
  });

  const categories = ['Decoration', 'Ganesh Idol', 'Electrical', 'Food', 'Annadanam', 'Transportation', 'Pooja Materials', 'Miscellaneous'];

  useEffect(() => {
    const q = query(collection(db, 'expenses'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(d => {
        data.push({ id: d.id, ...d.data() });
      });
      setExpenses(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentEditId(null);
    setNewExpense({ category: 'Decoration', description: '', amount: '', paidTo: '', method: 'CASH', notes: '', billUrl: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (expense: any) => {
    setIsEditMode(true);
    setCurrentEditId(expense.id);
    setNewExpense({
      category: expense.category || 'Decoration',
      description: expense.description || '',
      amount: expense.amount ? expense.amount.toString() : '',
      paidTo: expense.paidTo || '',
      method: expense.method || 'CASH',
      notes: expense.notes || '',
      billUrl: expense.billUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        category: newExpense.category,
        description: newExpense.description,
        amount: Number(newExpense.amount),
        paidTo: newExpense.paidTo,
        method: newExpense.method,
        notes: newExpense.notes,
        billUrl: newExpense.billUrl,
      };

      if (isEditMode && currentEditId) {
        await updateDoc(doc(db, 'expenses', currentEditId), {
          ...payload,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'expenses'), {
          ...payload,
          date: new Date().toISOString(),
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving document: ", error);
      alert("Failed to save expense. Check connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this expense record?")) {
      await deleteDoc(doc(db, 'expenses', id));
    }
  };

  const filtered = expenses.filter(e => 
    e.description?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.paidTo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const prepareExportData = () => {
    const columns = ['Category', 'Description', 'Amount (₹)', 'Paid To', 'Method', 'Date'];
    const data = filtered.map(e => [
      e.category, e.description, e.amount, e.paidTo, e.method, e.date ? new Date(e.date).toLocaleDateString() : ''
    ]);
    const total = filtered.reduce((sum, e) => sum + (e.amount || 0), 0);
    data.push(['', 'TOTAL', total, '', '', '']);
    return { columns, data };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Expenses</h1>
          <p className="text-muted-foreground">Manage event expenditures.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => exportToExcel({ title: 'Expenses Report', filename: 'RR_Youth_Expenses', ...prepareExportData() })}
            className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
          >
            <Download size={16} /> Excel
          </button>
          <button 
            onClick={() => exportToPDF({ title: 'Expenses Report', filename: 'RR_Youth_Expenses', ...prepareExportData() })}
            className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10"
          >
            <Download size={16} /> PDF
          </button>
          <button 
            onClick={openAddModal}
            className="bg-destructive text-destructive-foreground flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-destructive/90 shadow-[0_0_15px_rgba(255,50,50,0.3)]"
          >
            <Plus size={16} /> Add Expense
          </button>
        </div>
      </div>

      <div className="glass rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between border border-border/50">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            placeholder="Search by description or category..."
            className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-destructive"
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
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Description</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Paid To</th>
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
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No expenses found.</td>
                </tr>
              ) : (
                filtered.map((e: any) => (
                  <motion.tr 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    key={e.id} 
                    className="border-b border-border/50 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4"><span className="px-2 py-1 bg-white/10 rounded text-xs font-medium">{e.category}</span></td>
                    <td className="px-6 py-4 text-foreground font-medium">{e.description}</td>
                    <td className="px-6 py-4 font-semibold text-red-400 flex items-center">
                      <IndianRupee size={14} className="mr-1" />
                      {e.amount?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{e.paidTo}</td>
                    <td className="px-6 py-4 text-muted-foreground">{e.date ? new Date(e.date).toLocaleDateString() : ''}</td>
                    <td className="px-6 py-4 text-right flex justify-end gap-1">
                      {e.billUrl && (
                        <a href={e.billUrl} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-blue-400">
                          <FileText size={16} />
                        </a>
                      )}
                      <button onClick={() => openEditModal(e)} className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-primary"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(e.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-400"><Trash size={16} /></button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-background border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-foreground">{isEditMode ? 'Edit Expense' : 'Add Expense'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Category</label>
                <select className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-destructive" value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value})}>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Description</label>
                <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-destructive text-foreground" value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Amount (₹)</label>
                  <input required type="number" min="1" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-destructive text-foreground" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Method</label>
                  <select className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-destructive text-foreground" value={newExpense.method} onChange={e => setNewExpense({...newExpense, method: e.target.value})}>
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Paid To</label>
                <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-destructive text-foreground" value={newExpense.paidTo} onChange={e => setNewExpense({...newExpense, paidTo: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Notes</label>
                <textarea className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-destructive text-foreground" value={newExpense.notes} onChange={e => setNewExpense({...newExpense, notes: e.target.value})}></textarea>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Upload Bill (Optional)</label>
                <FileUploader path="expenses" onUploadComplete={(url) => setNewExpense({...newExpense, billUrl: url})} />
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm text-foreground">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-lg bg-destructive hover:bg-destructive/90 text-destructive-foreground text-sm font-bold shadow-[0_0_10px_rgba(255,50,50,0.3)]">
                  {isSubmitting ? 'Saving...' : 'Save Expense'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
