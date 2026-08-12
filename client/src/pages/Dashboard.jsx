import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ShoppingBag,
  Calendar,
  Users,
  ArrowRight,
  Plus,
  Clock,
  Download,
  ShieldCheck,
  UserPlus,
  FileText,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Toast } from '../components/common/Toast';
import api from '../services/api';

export const Dashboard = () => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [marketplace, setMarketplace] = useState([]);
  const [studyMaterials, setStudyMaterials] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';
  const fallbackProduct = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80';
  const fallbackEvent = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';
  const fallbackChair = 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80';

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [evtRes, mktRes, stdRes, usrRes] = await Promise.all([
          api.get('/events?limit=3'),
          api.get('/marketplace?limit=4'),
          api.get('/study?limit=4'),
          api.get('/users/students?limit=4'),
        ]);

        setEvents(evtRes.data.events || []);
        setMarketplace(mktRes.data.listings || []);
        setStudyMaterials(stdRes.data.materials || []);
        setStudents(usrRes.data.students || []);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleConnect = async (studentId, studentName) => {
    try {
      await api.post(`/users/connect/${studentId}`);
      setToast({ message: `Connection request sent to ${studentName}!`, type: 'success' });
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Connection request sent!', type: 'info' });
    }
  };

  const getItemImage = (item) => {
    if (!item) return fallbackProduct;
    if (item.title?.includes('TI-84') || item.category === 'Calculators') {
      return 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=800&auto=format&fit=crop&q=80';
    }
    if (item.title?.includes('Chair')) {
      return fallbackChair;
    }
    return item.images?.[0] || fallbackProduct;
  };

  return (
    <div className="pb-12 space-y-6 pt-2">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.fullName?.split(' ')[0]}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
            {user?.department} • {user?.year} • {user?.university}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/marketplace')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Post Item
          </button>
          <button
            onClick={() => navigate('/study')}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs transition-colors border border-slate-200 dark:border-slate-700"
          >
            Upload Notes
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Online Peers</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <p className="text-xl font-black text-slate-900 dark:text-white">{onlineUsers.length || 12}</p>
            </div>
          </div>
          <Users className="w-5 h-5 text-slate-400" />
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Study Resources</span>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">35 Available</p>
          </div>
          <BookOpen className="w-5 h-5 text-slate-400" />
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Marketplace Items</span>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">20 Active</p>
          </div>
          <ShoppingBag className="w-5 h-5 text-slate-400" />
        </div>
      </div>

      {/* ROW 1: Recent Study Materials (8 cols) & Suggested Peers (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left: Study Materials */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between h-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent Study Materials</h2>
            <Link to="/study" className="text-xs text-indigo-400 font-semibold hover:underline flex items-center gap-1">
              View Repository <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden h-[248px] flex flex-col justify-between">
            {studyMaterials.map((note) => (
              <div key={note._id} className="p-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">{note.title}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {note.subject} • {note.semester}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] text-slate-400 hidden sm:inline flex items-center gap-1">
                    <Download className="w-3 h-3 text-purple-400" /> {note.downloads}
                  </span>
                  <button
                    onClick={() => navigate('/study')}
                    className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold rounded-lg transition-colors"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Suggested Peers */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between h-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Suggested Peers</h2>
            <Link to="/directory" className="text-xs text-indigo-400 font-semibold hover:underline">
              View All
            </Link>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-2 h-[248px] flex flex-col justify-between">
            {students.map((student) => (
              <div
                key={student._id}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-[#181d2e] border border-slate-100 dark:border-slate-800/80"
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={student.avatar || fallbackAvatar}
                    onError={(e) => { e.target.src = fallbackAvatar; }}
                    alt=""
                    className="w-7 h-7 rounded-full object-cover shrink-0 border border-purple-500/30"
                  />
                  <div className="truncate max-w-[120px]">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">{student.fullName}</h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{student.department}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleConnect(student._id, student.fullName)}
                  className="px-2 py-0.5 text-xs font-bold text-purple-400 bg-purple-600/10 hover:bg-purple-600 hover:text-white rounded-lg border border-purple-500/20 transition-all shrink-0"
                >
                  Connect
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ROW 2: Campus Marketplace (8 cols) & Recent Activity (4 cols) - ALIGNED PERFECTLY IN SAME ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left: Campus Marketplace */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between h-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Campus Marketplace</h2>
            <Link to="/marketplace" className="text-xs text-indigo-400 font-semibold hover:underline flex items-center gap-1">
              Browse Marketplace <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {marketplace.map((item) => (
              <div
                key={item._id}
                onClick={() => navigate('/marketplace')}
                className="group p-3 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-indigo-500/50 cursor-pointer transition-all space-y-2"
              >
                <div className="relative overflow-hidden rounded-xl aspect-video bg-slate-900">
                  <img
                    src={getItemImage(item)}
                    onError={(e) => { e.target.src = fallbackProduct; }}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-1.5 right-1.5 px-2 py-0.5 bg-slate-950/80 text-white rounded text-[10px] font-black">
                    ${item.price}
                  </span>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-400 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-[10px] font-semibold text-emerald-400 mt-0.5">• {item.condition}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recent Activity - EXACTLY ALIGNED WITH CAMPUS MARKETPLACE */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between h-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent Activity</h2>
            <span className="text-xs text-slate-400 font-medium">Live Feed</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-2 h-[178px] flex flex-col justify-between">
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#181d2e] border border-slate-100 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-300">
                <span className="font-bold text-white">Alex Rivera</span> added <span className="text-indigo-400 font-semibold">Data Structures Notes</span>
              </p>
              <span className="text-[9px] text-slate-500 block mt-0.5">10 mins ago</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#181d2e] border border-slate-100 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-300">
                <span className="font-bold text-white">Sophia Lin</span> listed <span className="text-indigo-400 font-semibold">TI-84 Calculator</span>
              </p>
              <span className="text-[9px] text-slate-500 block mt-0.5">35 mins ago</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#181d2e] border border-slate-100 dark:border-slate-800/80">
              <p className="text-[11px] text-slate-300">
                <span className="font-bold text-white">Dr. Sarah Jenkins</span> scheduled <span className="text-indigo-400 font-semibold">Campus Hackathon 2026</span>
              </p>
              <span className="text-[9px] text-slate-500 block mt-0.5">2 hours ago</span>
            </div>
          </div>
        </div>

      </div>

      {/* ROW 3: Upcoming Campus Events */}
      <div className="space-y-3">
        <div className="flex items-center justify-between h-6">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Upcoming Campus Events</h2>
          <Link to="/events" className="text-xs text-indigo-400 font-semibold hover:underline flex items-center gap-1">
            View Calendar <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {events.map((evt) => (
            <div
              key={evt._id}
              onClick={() => navigate('/events')}
              className="p-3 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-indigo-500/50 cursor-pointer transition-all space-y-2"
            >
              <img
                src={evt.image || fallbackEvent}
                onError={(e) => { e.target.src = fallbackEvent; }}
                alt=""
                className="w-full h-24 rounded-xl object-cover"
              />
              <div>
                <span className="text-[9px] font-bold text-indigo-400 uppercase">{evt.category}</span>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">{evt.title}</h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-purple-400" /> {evt.time}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
