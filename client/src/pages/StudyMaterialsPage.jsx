import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BookOpen, Plus, Search, Download, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/common/Modal';
import { AIAssistantModal } from '../components/ai/AIAssistantModal';
import { CardSkeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Toast } from '../components/common/Toast';
import api from '../services/api';

export const StudyMaterialsPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [semester, setSemester] = useState('All');
  const [search, setSearch] = useState('');

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [toast, setToast] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    category: 'Notes',
    semester: 'Semester 1',
    description: '',
  });

  const categories = ['All', 'Notes', 'PDFs', 'Assignments', 'Previous Papers', 'Lab Manuals'];

  useEffect(() => {
    fetchMaterials();
  }, [category, semester, search]);

  useEffect(() => {
    const selectedNoteId = location.state?.selectedNoteId;
    if (selectedNoteId && materials.length > 0) {
      const match = materials.find((n) => n._id === selectedNoteId);
      if (match) setSelectedNote(match);
    }
  }, [location.state, materials]);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/study?category=${category}&semester=${semester}&search=${search}`);
      setMaterials(res.data.materials || []);
    } catch (err) {
      console.error('Failed to fetch study materials:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.subject) {
      setToast({ message: 'Please enter note title and subject', type: 'error' });
      return;
    }

    try {
      await api.post('/study', formData);
      setToast({ message: 'Note uploaded & AI Study Kit generated!', type: 'success' });
      setIsUploadOpen(false);
      setFormData({ title: '', subject: '', category: 'Notes', semester: 'Semester 1', description: '' });
      fetchMaterials();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to upload material', type: 'error' });
    }
  };

  const handleDownload = async (materialId, fileUrl) => {
    try {
      await api.post(`/study/${materialId}/download`);
      setMaterials(prev => prev.map(m => m._id === materialId ? { ...m, downloads: m.downloads + 1 } : m));
      window.open(fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '_blank');
      setToast({ message: 'Download initiated!', type: 'success' });
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const handleDelete = async (materialId) => {
    if (!window.confirm('Delete this study resource?')) return;
    try {
      await api.delete(`/study/${materialId}`);
      setToast({ message: 'Material deleted', type: 'success' });
      fetchMaterials();
    } catch (err) {
      setToast({ message: 'Failed to delete material', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen pb-16 space-y-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-emerald-500" /> Study Materials Repository
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access lecture notes, lab manuals, and exam guides enriched with instant AI flashcards and quizzes.
          </p>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="px-5 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-2xl shadow-lg shadow-brand-500/25 flex items-center gap-2 text-sm transition-all"
        >
          <Plus className="w-5 h-5" /> Upload Notes
        </button>
      </div>

      {/* Category Pills & Filters */}
      <div className="space-y-4">
        <div className="flex overflow-x-auto pb-2 gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                category === cat
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/25'
                  : 'bg-white dark:bg-[#121624] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by subject, note title, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
            />
          </div>

          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="All">All Semesters</option>
            {[...Array(8)].map((_, i) => (
              <option key={i} value={`Semester ${i + 1}`}>
                Semester {i + 1}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : materials.length === 0 ? (
        <EmptyState title="No study materials found" description="Upload notes to start generating AI study kits!" actionLabel="Upload Note" onAction={() => setIsUploadOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map((note) => (
            <div
              key={note._id}
              className="p-6 rounded-3xl bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500/50 hover:shadow-xl transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-500">
                    {note.category}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">{note.semester}</span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">{note.title}</h3>
                  <p className="text-xs font-semibold text-brand-500 mt-0.5">{note.subject}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">{note.description}</p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <img src={note.uploadedBy?.avatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                    <span>{note.uploadedBy?.fullName?.split(' ')[0]}</span>
                  </div>
                  <span className="flex items-center gap-1 font-semibold">
                    <Download className="w-3.5 h-3.5 text-slate-400" /> {note.downloads}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedNote(note)}
                    className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 animate-pulse" /> AI Study Assistant
                  </button>

                  <button
                    onClick={() => handleDownload(note._id, note.fileUrl)}
                    className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
                    title="Download Note PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  {(user?._id === note.uploadedBy?._id || user?.role === 'admin') && (
                    <button
                      onClick={() => handleDelete(note._id)}
                      className="p-2 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-colors"
                      title="Delete Note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Note Modal */}
      <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Upload Study Material">
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Title *</label>
            <input
              type="text"
              placeholder="e.g. Operating Systems System Calls & Kernel Notes"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Subject *</label>
              <input
                type="text"
                placeholder="Operating Systems"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
              >
                <option value="Notes">Notes</option>
                <option value="PDFs">PDFs</option>
                <option value="Assignments">Assignments</option>
                <option value="Previous Papers">Previous Papers</option>
                <option value="Lab Manuals">Lab Manuals</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Academic Semester</label>
            <select
              value={formData.semester}
              onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
            >
              {[...Array(8)].map((_, i) => (
                <option key={i} value={`Semester ${i + 1}`}>
                  Semester {i + 1}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Description</label>
            <textarea
              rows={3}
              placeholder="Provide a brief summary of concepts covered in this document..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5" /> Upload & Generate AI Flashcards
          </button>
        </form>
      </Modal>

      {/* AI Assistant Modal */}
      {selectedNote && (
        <AIAssistantModal
          isOpen={!!selectedNote}
          onClose={() => setSelectedNote(null)}
          note={selectedNote}
        />
      )}
    </div>
  );
};
