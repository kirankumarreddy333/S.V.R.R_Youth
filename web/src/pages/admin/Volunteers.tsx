import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Search, Plus, Trash, Edit2, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { exportToExcel, exportToPDF } from '../../lib/exportUtils';

export const Volunteers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '', mobile: '', village: 'Ramanapalli', role: 'General', responsibility: '', availability: 'Full Time', status: 'Active', notes: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'volunteers'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(d => {
        data.push({ id: d.id, ...d.data() });
      });
      setVolunteers(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentEditId(null);
    setFormData({ name: '', mobile: '', village: 'Ramanapalli', role: 'General', responsibility: '', availability: 'Full Time', status: 'Active', notes: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (volunteer: any) => {
    setIsEditMode(true);
    setCurrentEditId(volunteer.id);
    setFormData({
      name: volunteer.name || '',
      mobile: volunteer.mobile || '',
      village: volunteer.village || 'Ramanapalli',
      role: volunteer.role || 'General',
      responsibility: volunteer.responsibility || '',
      availability: volunteer.availability || 'Full Time',
      status: volunteer.status || 'Active',
      notes: volunteer.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (isEditMode && currentEditId) {
        await updateDoc(doc(db, 'volunteers', currentEditId), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'volunteers'), {
          ...formData,
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving document: ", error);
      alert("Failed to save volunteer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this volunteer?")) {
      await deleteDoc(doc(db, 'volunteers', id));
    }
  };

  const filtered = volunteers.filter(v => 
    v.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    v.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const prepareExportData = () => {
    const columns = ['Name', 'Mobile', 'Village', 'Role', 'Responsibility', 'Availability', 'Status'];
    const data = filtered.map(v => [
      v.name, v.mobile, v.village, v.role, v.responsibility, v.availability, v.status
    ]);
    return { columns, data };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Volunteers</h1>
          <p className="text-muted-foreground">Manage event volunteers and their responsibilities.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportToExcel({ title: 'Volunteers List', filename: 'RR_Youth_Volunteers', ...prepareExportData() })} className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10">
            <Download size={16} /> Excel
          </button>
          <button onClick={() => exportToPDF({ title: 'Volunteers List', filename: 'RR_Youth_Volunteers', ...prepareExportData() })} className="glass flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10">
            <Download size={16} /> PDF
          </button>
          <button onClick={openAddModal} className="bg-primary text-primary-foreground flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 shadow-[0_0_15px_rgba(255,153,0,0.3)]">
            <Plus size={16} /> Add Volunteer
          </button>
        </div>
      </div>

      <div className="glass rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between border border-border/50">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input type="text" placeholder="Search by name or role..." className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
      </div>

      <div className="glass rounded-xl overflow-hidden border border-border/50">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Mobile</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium hidden md:table-cell">Responsibility</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No volunteers found.</td></tr>
              ) : (
                filtered.map((v: any) => (
                  <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={v.id} className="border-b border-border/50 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-foreground font-medium">{v.name}</td>
                    <td className="px-6 py-4 text-muted-foreground">{v.mobile}</td>
                    <td className="px-6 py-4"><span className="px-2 py-1 bg-white/10 rounded text-xs">{v.role}</span></td>
                    <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">{v.responsibility || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs ${v.status === 'Active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>{v.status}</span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button onClick={() => openEditModal(v)} className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-primary"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(v.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-400"><Trash size={16} /></button>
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
            <h2 className="text-xl font-bold mb-4 text-foreground">{isEditMode ? 'Edit Volunteer' : 'Add Volunteer'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Name</label>
                  <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Mobile</label>
                  <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Village</label>
                  <input type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.village} onChange={e => setFormData({...formData, village: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Role</label>
                  <input type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Responsibility</label>
                <input type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.responsibility} onChange={e => setFormData({...formData, responsibility: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Availability</label>
                  <select className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.availability} onChange={e => setFormData({...formData, availability: e.target.value})}>
                    <option value="Full Time">Full Time</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Weekends Only">Weekends Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Status</label>
                  <select className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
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
                  {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Add Volunteer')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
