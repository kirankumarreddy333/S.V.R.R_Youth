import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { addEventDoc, updateEventDoc, deleteEventDoc } from '../../../lib/firebaseEvents';
import { useAuth } from '../../../context/AuthContext';
import { exportToExcel } from '../../../lib/exportUtils';
import { Gamepad2, Plus, FileSpreadsheet, Edit, Trash2, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { GameEvent } from '../../../types/events';

export const AatalaPotilu: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ gameName: '', category: '', ageGroup: '', date: '', time: '', venue: '', participantsCount: 0, winner: '', runnerUp: '', coordinator: '', status: 'Upcoming' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'games'), orderBy('date', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GameEvent)));
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setIsSaving(true);
    try {
      if (editingId) {
        await updateEventDoc('games', editingId, formData, user.email);
      } else {
        await addEventDoc('games', formData, user.email);
      }
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      alert('Error saving event');
    }
    setIsSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!user?.email) return;
    if (confirm('Are you sure you want to delete this Game event?')) {
      await deleteEventDoc('games', id, user.email);
    }
  };

  const resetForm = () => {
    setFormData({ gameName: '', category: '', ageGroup: '', date: '', time: '', venue: '', participantsCount: 0, winner: '', runnerUp: '', coordinator: '', status: 'Upcoming' });
    setEditingId(null);
  };

  const handleExport = () => {
    const data = events.map(e => [e.gameName, e.category, e.ageGroup, e.date, e.winner || 'TBD', e.runnerUp || 'TBD', e.status]);
    exportToExcel({
      title: 'Aatala Potilu (Games)',
      filename: 'RRYouth-2026-Games',
      columns: ['Game Name', 'Category', 'Age Group', 'Date', 'Winner', 'Runner Up', 'Status'],
      data
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Gamepad2 className="text-pink-400" /> Aatala Potilu
          </h1>
          <p className="text-muted-foreground">Manage games and competitions</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button onClick={handleExport} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-foreground border border-border/50 rounded-lg transition-colors font-medium">
            <FileSpreadsheet size={18} /> Export
          </button>
          <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors font-bold shadow-[0_0_15px_rgba(236,72,153,0.3)]">
            <Plus size={18} /> Add Game
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-border/50">
                <th className="p-4 text-sm font-semibold text-muted-foreground">Game & Category</th>
                <th className="p-4 text-sm font-semibold text-muted-foreground">Schedule</th>
                <th className="p-4 text-sm font-semibold text-muted-foreground">Results</th>
                <th className="p-4 text-sm font-semibold text-muted-foreground">Status</th>
                <th className="p-4 text-sm font-semibold text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No events found.</td></tr>
              ) : (
                events.map(event => (
                  <tr key={event.id} className="border-b border-border/10 hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <p className="font-medium text-foreground">{event.gameName}</p>
                      <p className="text-xs text-muted-foreground">{event.category} • {event.ageGroup}</p>
                    </td>
                    <td className="p-4 text-sm text-foreground">{event.date} <br/><span className="text-xs text-muted-foreground">{event.time}</span></td>
                    <td className="p-4 text-sm text-foreground">
                      {event.winner ? <span className="text-yellow-500 font-bold">🥇 {event.winner}</span> : <span className="text-muted-foreground italic">TBD</span>}
                      <br/>
                      {event.runnerUp && <span className="text-gray-400 text-xs">🥈 {event.runnerUp}</span>}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${event.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-pink-500/10 text-pink-400 border-pink-500/20'}`}>
                        {event.status}
                      </span>
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button onClick={() => { setFormData(event as any); setEditingId(event.id); setIsModalOpen(true); }} className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground transition-colors"><Edit size={16} /></button>
                      <button onClick={() => handleDelete(event.id)} className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass w-full max-w-lg rounded-2xl border border-border/50 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="flex justify-between items-center p-6 border-b border-border/50">
                <h2 className="text-xl font-bold text-foreground">{editingId ? 'Edit Game' : 'Add Game Event'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Game Name</label>
                  <input required type="text" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-pink-500" value={formData.gameName} onChange={e => setFormData({...formData, gameName: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Category</label>
                    <input required type="text" placeholder="e.g. Indoor, Outdoor" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-pink-500" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Age Group</label>
                    <input required type="text" placeholder="e.g. Kids, Adults" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-pink-500" value={formData.ageGroup} onChange={e => setFormData({...formData, ageGroup: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Date</label>
                    <input required type="date" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-pink-500" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Time</label>
                    <input required type="time" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-pink-500" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Winner</label>
                    <input type="text" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-pink-500" value={formData.winner} onChange={e => setFormData({...formData, winner: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Status</label>
                    <select className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-pink-500" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                      <option>Upcoming</option>
                      <option>Ongoing</option>
                      <option>Completed</option>
                      <option>Cancelled</option>
                    </select>
                  </div>
                </div>
                <div className="pt-4 border-t border-border/50 flex justify-end gap-3 mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg font-medium text-muted-foreground hover:bg-white/5 transition-colors">Cancel</button>
                  <button type="submit" disabled={isSaving} className="px-6 py-2 bg-pink-500 text-white rounded-lg font-bold hover:bg-pink-600 transition-colors flex items-center gap-2">
                    {isSaving ? 'Saving...' : <><Check size={18}/> Save Event</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
