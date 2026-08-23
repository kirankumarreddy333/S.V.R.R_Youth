import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Search, Plus, Trash, Edit2, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { FileUploader } from '../../components/FileUploader';

export const PreviousCelebrations: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [celebrations, setCelebrations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    year: new Date().getFullYear().toString(), title: '', description: '', highlight: '', videoLink: '', coverImageUrl: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'previousCelebrations'), orderBy('year', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(d => {
        data.push({ id: d.id, ...d.data() });
      });
      setCelebrations(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentEditId(null);
    setFormData({ year: new Date().getFullYear().toString(), title: '', description: '', highlight: '', videoLink: '', coverImageUrl: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (celebration: any) => {
    setIsEditMode(true);
    setCurrentEditId(celebration.id);
    setFormData({
      year: celebration.year || '',
      title: celebration.title || '',
      description: celebration.description || '',
      highlight: celebration.highlight || '',
      videoLink: celebration.videoLink || '',
      coverImageUrl: celebration.coverImageUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (isEditMode && currentEditId) {
        await updateDoc(doc(db, 'previousCelebrations', currentEditId), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'previousCelebrations'), {
          ...formData,
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving document: ", error);
      alert("Failed to save celebration record.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      await deleteDoc(doc(db, 'previousCelebrations', id));
    }
  };

  const filtered = celebrations.filter(c => 
    c.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.year?.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Previous Celebrations</h1>
          <p className="text-muted-foreground">Manage historical data of RR Youth Ganesh Chaturthi.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={openAddModal} className="bg-primary text-primary-foreground flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 shadow-[0_0_15px_rgba(255,153,0,0.3)]">
            <Plus size={16} /> Add Celebration
          </button>
        </div>
      </div>

      <div className="glass rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between border border-border/50">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input type="text" placeholder="Search by title or year..." className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full text-center py-8 text-muted-foreground">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full text-center py-8 text-muted-foreground">No celebrations found.</div>
        ) : (
          filtered.map((c: any) => (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={c.id} className="glass rounded-xl overflow-hidden border border-border/50 flex flex-col">
              <div className="h-48 w-full bg-white/5 relative">
                {c.coverImageUrl ? (
                  <img src={c.coverImageUrl} alt={c.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <ImageIcon size={48} />
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold text-white border border-white/20">
                  {c.year}
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-foreground mb-2">{c.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{c.description}</p>
                {c.highlight && (
                  <div className="bg-primary/10 text-primary border border-primary/20 rounded-lg p-3 text-sm mb-4">
                    <strong>Highlight:</strong> {c.highlight}
                  </div>
                )}
                <div className="mt-auto pt-4 border-t border-border/50 flex justify-end gap-2">
                  <button onClick={() => openEditModal(c)} className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-primary"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(c.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-400"><Trash size={16} /></button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-background border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-foreground">{isEditMode ? 'Edit Celebration' : 'Add Celebration'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Year</label>
                  <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Title</label>
                  <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Description</label>
                <textarea required className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3}></textarea>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Highlight</label>
                <input type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.highlight} onChange={e => setFormData({...formData, highlight: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Video Link (YouTube etc.)</label>
                <input type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.videoLink} onChange={e => setFormData({...formData, videoLink: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Cover Image</label>
                <FileUploader path="celebrations" onUploadComplete={(url) => setFormData({...formData, coverImageUrl: url})} />
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold shadow-[0_0_10px_rgba(255,153,0,0.3)]">
                  {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Add Celebration')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
