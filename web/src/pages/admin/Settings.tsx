import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LogOut, Key, Server, AlertCircle } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user, logout, updatePassword } = useAuth();
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    setIsUpdating(true);
    setMessage({ type: '', text: '' });
    try {
      await updatePassword(newPassword);
      setMessage({ type: 'success', text: 'Password updated successfully.' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account and system configuration.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Security Section */}
        <div className="glass p-6 rounded-xl border border-border/50">
          <div className="flex items-center gap-2 mb-6">
            <Key className="text-primary" size={24} />
            <h2 className="text-xl font-bold">Security</h2>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            {message.text && (
              <div className={`p-3 rounded-lg text-sm border ${message.type === 'error' ? 'bg-destructive/10 text-destructive-foreground border-destructive/30' : 'bg-green-500/10 text-green-500 border-green-500/30'}`}>
                {message.text}
              </div>
            )}
            
            <div>
              <label className="block text-sm text-muted-foreground mb-1">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full bg-background/50 border border-border rounded-lg p-3 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm text-muted-foreground mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-background/50 border border-border rounded-lg p-3 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdating}
              className="px-4 py-2 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* System Info Section */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-xl border border-border/50">
            <div className="flex items-center gap-2 mb-6">
              <Server className="text-blue-400" size={24} />
              <h2 className="text-xl font-bold">System Status</h2>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                <span className="text-muted-foreground text-sm">Database Connection</span>
                <span className="flex items-center gap-2 text-sm font-medium text-green-400">
                  <div className="w-2 h-2 rounded-full bg-green-400"></div> Connected
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                <span className="text-muted-foreground text-sm">Environment</span>
                <span className="text-sm font-medium text-foreground">Production</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                <span className="text-muted-foreground text-sm">Active Account</span>
                <span className="text-sm font-medium text-primary">{user?.name}</span>
              </div>
            </div>
          </div>

          <div className="glass p-6 rounded-xl border border-destructive/30">
            <div className="flex items-center gap-2 mb-4 text-destructive">
              <AlertCircle size={24} />
              <h2 className="text-xl font-bold">Session</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              You are currently logged in as a shared committee administrator. Make sure to log out when using a public computer.
            </p>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-destructive/10 text-destructive border border-destructive/20 font-bold rounded-lg hover:bg-destructive/20 transition-colors"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
