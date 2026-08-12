import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, ShoppingBag, BookOpen, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import api from '../../services/api';

export const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ students: [], marketplace: [], studyMaterials: [], events: [] });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';
  const fallbackProduct = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80';
  const fallbackEvent = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';

  useEffect(() => {
    const handler = setTimeout(() => {
      if (query.trim()) {
        performSearch(query);
      } else {
        setResults({ students: [], marketplace: [], studyMaterials: [], events: [] });
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  const performSearch = async (q) => {
    setLoading(true);
    try {
      const res = await api.get(`/search?q=${encodeURIComponent(q)}`);
      setResults(res.data);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (path, state = null) => {
    onClose();
    navigate(path, { state });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Global UniVerse Search" maxWidth="max-w-3xl">
      <div className="space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search students, notes, books, events, skills..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full pl-12 pr-10 py-3 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          {loading && <Loader2 className="absolute right-4 top-3.5 w-5 h-5 text-brand-500 animate-spin" />}
        </div>

        {query.trim() === '' ? (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Type to search across the entire UniVerse campus platform...
          </div>
        ) : (
          <div className="space-y-6">
            {/* Students */}
            {results.students?.length > 0 && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  <User className="w-4 h-4 text-brand-500" /> Students ({results.students.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.students.map((student) => (
                    <div
                      key={student._id}
                      onClick={() => handleSelect(`/chat`, { targetUserId: student._id })}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <img
                        src={student.avatar || fallbackAvatar}
                        onError={(e) => { e.target.src = fallbackAvatar; }}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{student.fullName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{student.department} • {student.year}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Marketplace */}
            {results.marketplace?.length > 0 && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  <ShoppingBag className="w-4 h-4 text-indigo-500" /> Marketplace Items ({results.marketplace.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.marketplace.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => handleSelect(`/marketplace`, { selectedItemId: item._id })}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <img
                        src={item.images?.[0] || fallbackProduct}
                        onError={(e) => { e.target.src = fallbackProduct; }}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="truncate">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{item.title}</p>
                        <p className="text-xs font-bold text-brand-500">${item.price} • {item.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Study Materials */}
            {results.studyMaterials?.length > 0 && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  <BookOpen className="w-4 h-4 text-emerald-500" /> Study Notes & Manuals ({results.studyMaterials.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.studyMaterials.map((note) => (
                    <div
                      key={note._id}
                      onClick={() => handleSelect(`/study`, { selectedNoteId: note._id })}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs shrink-0">
                        PDF
                      </div>
                      <div className="truncate">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{note.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{note.subject} • {note.semester}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Events */}
            {results.events?.length > 0 && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  <Calendar className="w-4 h-4 text-amber-500" /> Campus Events ({results.events.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.events.map((evt) => (
                    <div
                      key={evt._id}
                      onClick={() => handleSelect(`/events`, { selectedEventId: evt._id })}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <img
                        src={evt.image || fallbackEvent}
                        onError={(e) => { e.target.src = fallbackEvent; }}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="truncate">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{evt.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{evt.location}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
