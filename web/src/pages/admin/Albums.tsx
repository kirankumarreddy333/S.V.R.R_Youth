import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Search, Plus, Trash, Edit2, FolderOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { FileUploader } from '../../components/FileUploader';

export const Albums: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [albums, setAlbums] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [selectedAlbum, setSelectedAlbum] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    title: '', description: '', coverUrl: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'albums'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach(d => {
        data.push({ id: d.id, ...d.data() });
      });
      setAlbums(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setCurrentEditId(null);
    setFormData({ title: '', description: '', coverUrl: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (album: any) => {
    setIsEditMode(true);
    setCurrentEditId(album.id);
    setFormData({
      title: album.title || '',
      description: album.description || '',
      coverUrl: album.coverUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (isEditMode && currentEditId) {
        await updateDoc(doc(db, 'albums', currentEditId), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'albums'), {
          ...formData,
          photos: [],
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving document: ", error);
      alert("Failed to save album.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this album? All photos inside will be lost.")) {
      await deleteDoc(doc(db, 'albums', id));
      if (selectedAlbum?.id === id) setSelectedAlbum(null);
    }
  };

  const handleAddPhoto = async (url: string) => {
    if (!selectedAlbum) return;
    try {
      await updateDoc(doc(db, 'albums', selectedAlbum.id), {
        photos: arrayUnion(url)
      });
      // Update local state temporarily
      setSelectedAlbum({ ...selectedAlbum, photos: [...(selectedAlbum.photos || []), url] });
    } catch (error) {
      alert("Failed to add photo");
    }
  };

  const handleDeletePhoto = async (url: string) => {
    if (!selectedAlbum) return;
    if (window.confirm("Remove this photo?")) {
      try {
        await updateDoc(doc(db, 'albums', selectedAlbum.id), {
          photos: arrayRemove(url)
        });
        setSelectedAlbum({ ...selectedAlbum, photos: selectedAlbum.photos.filter((p: string) => p !== url) });
      } catch (error) {
        alert("Failed to remove photo");
      }
    }
  };

  const filtered = albums.filter(a => 
    a.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (selectedAlbum) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <button onClick={() => setSelectedAlbum(null)} className="text-sm text-primary hover:underline mb-2">&larr; Back to Albums</button>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{selectedAlbum.title}</h1>
            <p className="text-muted-foreground">{selectedAlbum.description}</p>
          </div>
        </div>

        <div className="glass p-6 rounded-xl border border-border/50">
          <h2 className="text-lg font-semibold mb-4">Upload New Photo</h2>
          <FileUploader path={`albums/${selectedAlbum.id}`} onUploadComplete={handleAddPhoto} />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {(!selectedAlbum.photos || selectedAlbum.photos.length === 0) ? (
            <div className="col-span-full text-center py-8 text-muted-foreground">No photos in this album yet.</div>
          ) : (
            selectedAlbum.photos.map((photoUrl: string, idx: number) => (
              <div key={idx} className="relative group rounded-xl overflow-hidden aspect-square border border-border/50">
                <img src={photoUrl} alt="Album Photo" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button onClick={() => handleDeletePhoto(photoUrl)} className="p-3 bg-red-500/20 text-red-400 rounded-full hover:bg-red-500/40">
                    <Trash size={20} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Albums & Gallery</h1>
          <p className="text-muted-foreground">Manage event photos and galleries.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={openAddModal} className="bg-primary text-primary-foreground flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 shadow-[0_0_15px_rgba(255,153,0,0.3)]">
            <Plus size={16} /> Create Album
          </button>
        </div>
      </div>

      <div className="glass rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between border border-border/50">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input type="text" placeholder="Search albums..." className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <div className="col-span-full text-center py-8 text-muted-foreground">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full text-center py-8 text-muted-foreground">No albums found.</div>
        ) : (
          filtered.map((a: any) => (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={a.id} className="glass rounded-xl overflow-hidden border border-border/50 group cursor-pointer" onClick={() => setSelectedAlbum(a)}>
              <div className="h-40 w-full bg-white/5 relative">
                {a.coverUrl ? (
                  <img src={a.coverUrl} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-white/5">
                    <FolderOpen size={48} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="font-bold truncate">{a.title}</h3>
                  <p className="text-xs text-white/70">{a.photos?.length || 0} photos</p>
                </div>
              </div>
              <div className="p-3 border-t border-border/50 flex justify-end gap-2 bg-background/50">
                <button onClick={(e) => { e.stopPropagation(); openEditModal(a); }} className="p-1.5 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-primary"><Edit2 size={14} /></button>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(a.id); }} className="p-1.5 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-400"><Trash size={14} /></button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-background border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4 text-foreground">{isEditMode ? 'Edit Album' : 'Create Album'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Album Title</label>
                <input required type="text" className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Description</label>
                <textarea className="w-full bg-white/5 border border-border rounded-lg p-2 focus:ring-primary text-foreground" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Cover Image</label>
                <FileUploader path="albums/covers" onUploadComplete={(url) => setFormData({...formData, coverUrl: url})} />
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold shadow-[0_0_10px_rgba(255,153,0,0.3)]">
                  {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create Album')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
