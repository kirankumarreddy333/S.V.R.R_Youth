import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Search, Plus, Trash, Edit2, Download, IndianRupee, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { exportToExcel, exportToPDF } from '../../lib/exportUtils';
import { FileUploader } from '../../components/FileUploader';

export const Sponsors: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sponsors, setSponsors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '', contactPerson: '', mobile: '', amount: '', sponsorshipType: 'Gold', date: new Date().toISOString().split('T')[0], logoUrl: '', notes: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'sponsors'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(d => {
        data.push({ id: d.id, ...d.data() });
      });
      setSponsors(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentEditId(null);
    setFormData({ name: '', contactPerson: '', mobile: '', amount: '', sponsorshipType: 'Gold', date: new Date().toISOString().split('T')[0], logoUrl: '', notes: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (sponsor: any) => {
    setIsEditMode(true);
    setCurrentEditId(sponsor.id);
    setFormData({
      name: sponsor.name || '',
      contactPerson: sponsor.contactPerson || '',
      mobile: sponsor.mobile || '',
      amount: sponsor.amount ? sponsor.amount.toString() : '',
      sponsorshipType: sponsor.sponsorshipType || 'Gold',
      date: sponsor.date || new Date().toISOString().split('T')[0],
      logoUrl: sponsor.logoUrl || '',
      notes: sponsor.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        amount: Number(formData.amount)
      };

      if (isEditMode && currentEditId) {
        await updateDoc(doc(db, 'sponsors', currentEditId), {
          ...payload,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'sponsors'), {
          ...payload,
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving document: ", error);
      alert("Failed to save sponsor.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this sponsor?")) {
      await deleteDoc(doc(db, 'sponsors', id));
    }
  };

  const filtered = sponsors.filter(s => 
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.sponsorshipType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const prepareExportData = () => {
    const columns = ['Sponsor Name', 'Contact Person', 'Mobile', 'Type', 'Amount (₹)', 'Date'];
    const data = filtered.map(s => [
      s.name, s.contactPerson, s.mobile, s.sponsorshipType, s.amount, s.date
    ]);
    const total = filtered.reduce((sum, s) => sum + (s.amount || 0), 0);
    data.push(['', '', '', 'TOTAL', total, '']);
    return { columns, data };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Sponsors</h1>
          <p className="text-muted-foreground">Manage event sponsors and their contributions.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportToExcel({ title: 'Sponsors Report', filename: 'RR_Youth_Sponsors', ...prepareExportData() })} className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10">
            <Download size={16} /> Excel
          </button>
          <button onClick={() => exportToPDF({ title: 'Sponsors Report', filename: 'RR_Youth_Sponsors', ...prepareExportData() })} className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10">
            <Download size={16} /> PDF
          </button>
          <button onClick={openAddModal} className="bg-[#FF9933] text-white flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#FF9933]/90 shadow-[0_0_15px_rgba(255,153,51,0.3)]">
            <Plus size={16} /> Add Sponsor
          </button>
        </div>
      </div>

      <div className="glass rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between border border-border/50">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input type="text" placeholder="Search by sponsor name or type..." className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#FF9933]" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
      </div>

      <div className="glass rounded-xl overflow-hidden border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">Sponsor</th>
                <th className="px-6 py-4 font-medium">Contact</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium hidden md:table-cell">Date</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No sponsors found.</td></tr>
              ) : (
                filtered.map((s: any) => (
                  <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={s.id} className="border-b border-border/50 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {s.logoUrl ? (
                          <img src={s.logoUrl} alt="Logo" className="w-8 h-8 rounded-full object-cover border border-white/20" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20"><ImageIcon size={14} className="text-muted-foreground" /></div>
                        )}
                        <span className="font-medium text-foreground">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="text-sm">{s.contactPerson}</div>
                      <div className="text-xs">{s.mobile}</div>
                    </td>
                    <td className="px-6 py-4"><span className="px-2 py-1 bg-white/10 rounded text-xs">{s.sponsorshipType}</span></td>
                    <td className="px-6 py-4 font-semibold text-green-400 flex items-center h-16">
                      <IndianRupee size={14} className="mr-1" />
                      {s.amount?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">{s.date}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEditModal(s)} className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-[#FF9933]"><Edit2 size={16} /></button>
                        <button onClick={() => handleDelete(s.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-400"><Trash size={16} /></button>
                      </div>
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
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-background border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-foreground">{isEditMode ? 'Edit Sponsor' : 'Add Sponsor'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Sponsor Name / Company</label>
                <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-[#FF9933] text-foreground" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Contact Person</label>
                  <input type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-[#FF9933] text-foreground" value={formData.contactPerson} onChange={e => setFormData({...formData, contactPerson: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Mobile</label>
                  <input type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-[#FF9933] text-foreground" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Amount (₹)</label>
                  <input required type="number" min="1" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-[#FF9933] text-foreground" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Type</label>
                  <select className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-[#FF9933] text-foreground" value={formData.sponsorshipType} onChange={e => setFormData({...formData, sponsorshipType: e.target.value})}>
                    <option value="Title Sponsor">Title Sponsor</option>
                    <option value="Platinum">Platinum</option>
                    <option value="Gold">Gold</option>
                    <option value="Silver">Silver</option>
                    <option value="In-Kind">In-Kind</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Date</label>
                <input type="date" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-[#FF9933] text-foreground" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Logo / Image</label>
                <FileUploader path="sponsors" onUploadComplete={(url) => setFormData({...formData, logoUrl: url})} />
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Notes</label>
                <textarea className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-[#FF9933] text-foreground" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-lg bg-[#FF9933] hover:bg-[#FF9933]/90 text-white text-sm font-bold shadow-[0_0_10px_rgba(255,153,51,0.3)]">
                  {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Add Sponsor')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
