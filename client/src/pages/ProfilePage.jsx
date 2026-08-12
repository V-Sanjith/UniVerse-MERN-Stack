import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Edit3, Save, ShoppingBag, BookOpen, Shield, CheckCircle2, Sparkles, Building, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../components/common/Toast';
import api from '../services/api';

export const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('about');
  const [toast, setToast] = useState(null);

  const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    department: user?.department || 'Computer Science',
    year: user?.year || '3rd Year',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    phone: user?.phone || '',
    skills: user?.skills?.join(', ') || '',
  });

  const [myListings, setMyListings] = useState([]);
  const [myNotes, setMyNotes] = useState([]);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        department: user.department || 'Computer Science',
        year: user.year || '3rd Year',
        bio: user.bio || '',
        avatar: user.avatar || '',
        phone: user.phone || '',
        skills: user.skills?.join(', ') || '',
      });
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      const [mktRes, stdRes] = await Promise.all([
        api.get('/marketplace'),
        api.get('/study'),
      ]);
      setMyListings(mktRes.data.listings?.filter((l) => (l.seller?._id || l.seller) === user?._id) || []);
      setMyNotes(stdRes.data.materials?.filter((n) => (n.uploadedBy?._id || n.uploadedBy) === user?._id) || []);
    } catch (err) {
      console.error('Error fetching user content:', err);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const skillsArray = formData.skills.split(',').map((s) => s.trim()).filter(Boolean);
      await updateUserProfile({
        ...formData,
        skills: skillsArray,
      });
      setToast({ message: 'Profile updated successfully!', type: 'success' });
      setIsEditing(false);
    } catch (err) {
      setToast({ message: 'Failed to update profile', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen pb-16 space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Profile Hero Card */}
      <div className="rounded-3xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-xl overflow-hidden">
        {/* Cover Banner */}
        <div className="h-36 sm:h-48 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Profile Header Content */}
        <div className="px-6 pb-6 pt-0 relative flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left">
            <img
              src={user?.avatar || fallbackAvatar}
              onError={(e) => { e.target.src = fallbackAvatar; }}
              alt=""
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover border-4 border-white dark:border-[#0f1422] shadow-xl shrink-0 bg-slate-900"
            />
            <div className="space-y-1 mb-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{user?.fullName}</h1>
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded bg-brand-500/10 text-brand-500 border border-brand-500/20">
                  {user?.role}
                </span>
              </div>
              <p className="text-xs font-semibold text-brand-500">{user?.department} • {user?.year}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{user?.university}</p>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 text-xs hover:scale-105"
          >
            <Edit3 className="w-3.5 h-3.5" /> {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>

        <div className="px-6 pb-6 border-t border-slate-100 dark:border-slate-800/80 pt-4">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
            {user?.bio || 'Passionate student exploring tech, innovation, and campus community.'}
          </p>
        </div>
      </div>

      {/* Edit Profile Form Drawer */}
      {isEditing && (
        <motion.form
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSave}
          className="p-6 rounded-3xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-xl space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Edit Academic & Personal Information</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Avatar Image URL</label>
              <input
                type="text"
                value={formData.avatar}
                onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Business & Finance">Business & Finance</option>
                <option value="Biotechnology">Biotechnology</option>
                <option value="Data Science">Data Science</option>
                <option value="Design & Media">Design & Media</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Academic Year</label>
              <select
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Graduate">Graduate</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Skills (comma separated)</label>
            <input
              type="text"
              placeholder="React, Node.js, Python, Figma"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Short Bio</label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> Save Profile Changes
          </button>
        </motion.form>
      )}

      {/* Profile Tabs */}
      <div className="space-y-4">
        <div className="flex border-b border-slate-200 dark:border-slate-800">
          {[
            { id: 'about', label: 'Academic & Skills' },
            { id: 'listings', label: `My Marketplace (${myListings.length})` },
            { id: 'notes', label: `Study Uploads (${myNotes.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 text-xs font-bold border-b-2 transition-all ${
                activeTab === tab.id
                  ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-500" /> Skills & Tech Stack
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {user?.skills?.map((sk, idx) => (
                  <span key={idx} className="px-2.5 py-1 text-xs font-bold rounded-lg bg-brand-500/10 text-brand-500 border border-brand-500/20">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-2 text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Account Summary</h3>
              <p className="text-slate-700 dark:text-slate-300"><strong className="text-slate-400">Email:</strong> {user?.email}</p>
              <p className="text-slate-700 dark:text-slate-300"><strong className="text-slate-400">Role:</strong> {user?.role}</p>
              <p className="text-slate-700 dark:text-slate-300"><strong className="text-slate-400">University:</strong> {user?.university}</p>
            </div>
          </div>
        )}

        {activeTab === 'listings' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {myListings.length === 0 ? (
              <p className="text-xs text-slate-500">No marketplace listings created yet.</p>
            ) : (
              myListings.map((item) => (
                <div key={item._id} className="p-3 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 space-y-2">
                  <img src={item.images?.[0]} alt="" className="w-full h-28 object-cover rounded-xl" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.title}</h4>
                  <p className="text-xs font-extrabold text-brand-500">${item.price}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {myNotes.length === 0 ? (
              <p className="text-xs text-slate-500">No study notes uploaded yet.</p>
            ) : (
              myNotes.map((note) => (
                <div key={note._id} className="p-4 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{note.title}</h4>
                  <p className="text-[11px] text-brand-500 font-semibold">{note.subject}</p>
                  <p className="text-[10px] text-slate-400">{note.downloads} Downloads</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
