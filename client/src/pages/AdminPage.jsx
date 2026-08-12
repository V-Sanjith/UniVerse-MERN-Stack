import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, ShoppingBag, BookOpen, Calendar, Trash2, UserCheck, Activity, AlertTriangle, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CardSkeleton } from '../components/common/Skeleton';
import { Toast } from '../components/common/Toast';
import api from '../services/api';

export const AdminPage = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);

  const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.stats || {});
      setUsersList(usersRes.data || []);
    } catch (err) {
      console.error('Failed to fetch admin console data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRole = async (targetUserId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'student' : 'admin';
    try {
      await api.put(`/admin/users/${targetUserId}/role`, { role: newRole });
      setToast({ message: `User role updated to ${newRole}`, type: 'success' });
      fetchAdminData();
    } catch (err) {
      setToast({ message: 'Failed to update user role', type: 'error' });
    }
  };

  const handleDeleteUser = async (targetUserId) => {
    if (!window.confirm('Delete user account and all associated data?')) return;
    try {
      await api.delete(`/admin/users/${targetUserId}`);
      setToast({ message: 'User account removed by administrator', type: 'success' });
      fetchAdminData();
    } catch (err) {
      setToast({ message: 'Failed to remove user', type: 'error' });
    }
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.department?.toLowerCase().includes(search.toLowerCase())
  );

  if (user?.role !== 'admin') {
    return (
      <div className="p-12 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p className="text-xs text-slate-400">Admin privileges required to access the moderation console.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <Shield className="w-7 h-7 text-purple-500" /> Admin Moderation Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            System analytics, user role moderation, and platform oversight.
          </p>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Total Registered Students</p>
          <p className="text-2xl sm:text-3xl font-black text-brand-500">{stats?.totalStudents || 0}</p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Active Online Users</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-500">{stats?.activeUsers || 0}</p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Marketplace Listings</p>
          <p className="text-2xl sm:text-3xl font-black text-purple-500">{stats?.totalListings || 0}</p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Study Materials</p>
          <p className="text-2xl sm:text-3xl font-black text-amber-500">{stats?.totalMaterials || 0}</p>
        </div>
      </div>

      {/* Users Management Table Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-500" /> User Accounts & Role Moderation ({filteredUsers.length})
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search user name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-100 dark:bg-slate-900/80 text-[10px] font-extrabold uppercase text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Department & Year</th>
                <th className="p-3">Role</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredUsers.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                  <td className="p-3 flex items-center gap-3">
                    <img
                      src={u.avatar || fallbackAvatar}
                      onError={(e) => { e.target.src = fallbackAvatar; }}
                      alt=""
                      className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
                    />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{u.fullName}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</p>
                    </div>
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{u.department}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{u.year}</p>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded uppercase ${
                      u.role === 'admin' ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20' : 'bg-brand-500/10 text-brand-500 border border-brand-500/20'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => handleToggleRole(u._id, u.role)}
                      className="px-2.5 py-1 bg-brand-500/10 text-brand-500 hover:bg-brand-500 hover:text-white text-xs font-bold rounded-lg transition-all"
                    >
                      Make {u.role === 'admin' ? 'Student' : 'Admin'}
                    </button>
                    {u._id !== user._id && (
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        className="p-1 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition-all"
                        title="Delete User Account"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
