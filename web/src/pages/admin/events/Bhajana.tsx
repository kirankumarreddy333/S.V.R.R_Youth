import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { addEventDoc, updateEventDoc, deleteEventDoc } from '../../../lib/firebaseEvents';
import { useAuth } from '../../../context/AuthContext';
import { exportToExcel } from '../../../lib/exportUtils';
import { Activity, Plus, FileSpreadsheet, Edit, Trash2, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BhajanaEvent } from '../../../types/events';

export const Bhajana: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<BhajanaEvent[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ programName: '', date: '', startTime: '', endTime: '', venue: '', bhajanaGroup: '', coordinator: '', participantsCount: 0, status: 'Upcoming' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'bhajana'), orderBy('date', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BhajanaEvent)));
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setIsSaving(true);
    try {
      if (editingId) {
        await updateEventDoc('bhajana', editingId, formData, user.email);
      } else {
        await addEventDoc('bhajana', formData, user.email);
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
    if (confirm('Are you sure you want to delete this Bhajana event?')) {
      await deleteEventDoc('bhajana', id, user.email);
    }
  };

  const resetForm = () => {
    setFormData({ programName: '', date: '', startTime: '', endTime: '', venue: '', bhajanaGroup: '', coordinator: '', participantsCount: 0, status: 'Upcoming' });
    setEditingId(null);
  };

  const handleExport = () => {
    const data = events.map(e => [e.programName, e.bhajanaGroup, e.date, `${e.startTime} - ${e.endTime}`, e.venue, e.coordinator, e.status]);
    exportToExcel({
      title: 'Bhajana Karikramam',
      filename: 'RRYouth-2026-Bhajana',
      columns: ['Program', 'Group', 'Date', 'Time', 'Venue', 'Coordinator', 'Status'],
      data
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Activity className="text-orange-400" /> Bhajana Karikramam
          </h1>
          <p className="text-muted-foreground">Manage devotion and musical events</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button onClick={handleExport} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-foreground border border-border/50 rounded-lg transition-colors font-medium">
            <FileSpreadsheet size={18} /> Export
          </button>
          <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors font-bold shadow-[0_0_15px_rgba(249,115,22,0.3)]">
            <Plus size={18} /> Add Bhajana
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-border/50">
                <th className="p-4 text-sm font-semibold text-muted-foreground">Program & Group</th>
                <th className="p-4 text-sm font-semibold text-muted-foreground">Schedule</th>
                <th className="p-4 text-sm font-semibold text-muted-foreground">Venue & Coord</th>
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
                      <p className="font-medium text-foreground">{event.programName}</p>
                      <p className="text-xs text-muted-foreground">{event.bhajanaGroup}</p>
                    </td>
                    <td className="p-4 text-sm text-foreground">{event.date} <br/><span className="text-xs text-muted-foreground">{event.startTime} - {event.endTime}</span></td>
                    <td className="p-4 text-sm text-foreground">{event.venue} <br/><span className="text-xs text-muted-foreground">{event.coordinator}</span></td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${event.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>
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
                <h2 className="text-xl font-bold text-foreground">{editingId ? 'Edit Bhajana' : 'Add Bhajana Event'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Program Name</label>
                    <input required type="text" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-orange-500" value={formData.programName} onChange={e => setFormData({...formData, programName: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Bhajana Group</label>
                    <input required type="text" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-orange-500" value={formData.bhajanaGroup} onChange={e => setFormData({...formData, bhajanaGroup: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Date</label>
                    <input required type="date" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-orange-500" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Start</label>
                    <input required type="time" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-orange-500" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">End</label>
                    <input required type="time" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-orange-500" value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Venue</label>
                    <input required type="text" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-orange-500" value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1">Coordinator</label>
                    <input required type="text" className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-orange-500" value={formData.coordinator} onChange={e => setFormData({...formData, coordinator: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Status</label>
                  <select className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-orange-500" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option>Upcoming</option>
                    <option>Ongoing</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </div>
                <div className="pt-4 border-t border-border/50 flex justify-end gap-3 mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg font-medium text-muted-foreground hover:bg-white/5 transition-colors">Cancel</button>
                  <button type="submit" disabled={isSaving} className="px-6 py-2 bg-orange-500 text-white rounded-lg font-bold hover:bg-orange-600 transition-colors flex items-center gap-2">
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
