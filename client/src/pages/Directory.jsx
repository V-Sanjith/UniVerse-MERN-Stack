import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Users, UserPlus, MessageSquare, Mail, Award, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { CardSkeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Toast } from '../components/common/Toast';
import api from '../services/api';

export const Directory = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [year, setYear] = useState('All');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';

  useEffect(() => {
    fetchStudents();
  }, [search, department, year]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users/students?search=${search}&department=${department}&year=${year}`);
      setStudents(res.data.students || []);
    } catch (err) {
      console.error('Failed to fetch student directory:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (studentId, studentName) => {
    try {
      await api.post(`/users/connect/${studentId}`);
      setToast({ message: `Connection established with ${studentName}!`, type: 'success' });
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Connection updated!', type: 'info' });
    }
  };

  const handleMessage = (studentId) => {
    navigate('/chat', { state: { targetUserId: studentId } });
  };

  return (
    <div className="min-h-screen pb-16 space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <Users className="w-7 h-7 text-brand-500" /> Student Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Discover peers, research collaborators, and project partners across all university faculties.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search students by name, email, bio, or skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="All">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Business & Finance">Business & Finance</option>
            <option value="Biotechnology">Biotechnology</option>
            <option value="Data Science">Data Science</option>
            <option value="Design & Media">Design & Media</option>
          </select>

          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="All">All Years</option>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
            <option value="Graduate">Graduate</option>
          </select>
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : students.length === 0 ? (
        <EmptyState title="No students found" description="Try broadening your department or search filters." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {students.map((student) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={student._id}
              className="p-5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition-all card-hover space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  <img
                    src={student.avatar || fallbackAvatar}
                    onError={(e) => { e.target.src = fallbackAvatar; }}
                    alt=""
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-brand-500/30 shrink-0"
                  />
                  <div className="flex-1 truncate">
                    <div className="flex items-center gap-1">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{student.fullName}</h3>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" title="Verified Student" />
                    </div>
                    <p className="text-xs font-semibold text-brand-500 mt-0.5">{student.department}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{student.year} • {student.university}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 italic leading-relaxed">
                  "{student.bio || 'Passionate student exploring tech, innovation, and campus community.'}"
                </p>

                {/* Skill Pills */}
                {student.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {student.skills.slice(0, 3).map((skill, i) => (
                      <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={() => setSelectedStudent(student)}
                  className="flex-1 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all"
                >
                  View Profile
                </button>
                <button
                  onClick={() => handleConnect(student._id, student.fullName)}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-brand-500/10 text-brand-500 hover:bg-brand-500 hover:text-white rounded-xl transition-all flex items-center gap-1"
                  title="Send Connection Request"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Connect
                </button>
                <button
                  onClick={() => handleMessage(student._id)}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-purple-500/10 text-purple-500 hover:bg-purple-500 hover:text-white rounded-xl transition-all flex items-center gap-1"
                  title="Direct Message"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Student Profile Modal Drawer */}
      {selectedStudent && (
        <Modal
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          title="Student Profile Details"
          maxWidth="max-w-xl"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <img
                src={selectedStudent.avatar || fallbackAvatar}
                onError={(e) => { e.target.src = fallbackAvatar; }}
                alt=""
                className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-500/50 shrink-0"
              />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{selectedStudent.fullName}</h3>
                <p className="text-xs font-semibold text-brand-500">{selectedStudent.department} • {selectedStudent.year}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> {selectedStudent.email}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Biography & Overview</h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                {selectedStudent.bio || 'Passionate student exploring tech, innovation, and campus community.'}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Skills & Specializations</h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedStudent.skills?.map((sk, idx) => (
                  <span key={idx} className="px-2.5 py-1 text-xs font-bold rounded-lg bg-brand-500/10 text-brand-500 border border-brand-500/20">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => {
                  handleConnect(selectedStudent._id, selectedStudent.fullName);
                  setSelectedStudent(null);
                }}
                className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 text-xs"
              >
                <UserPlus className="w-4 h-4" /> Connect Student
              </button>
              <button
                onClick={() => {
                  setSelectedStudent(null);
                  handleMessage(selectedStudent._id);
                }}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 text-xs"
              >
                <MessageSquare className="w-4 h-4" /> Send Direct Message
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
