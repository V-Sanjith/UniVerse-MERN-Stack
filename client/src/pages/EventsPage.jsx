import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Plus, Search, MapPin, Clock, Users, Trash2, CheckCircle2, Sparkles, Share2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/common/Modal';
import { CardSkeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Toast } from '../components/common/Toast';
import api from '../services/api';

export const EventsPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [filter, setFilter] = useState('upcoming');
  const [search, setSearch] = useState('');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [toast, setToast] = useState(null);

  const fallbackEvent = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '10:00 AM - 04:00 PM',
    location: '',
    category: 'Tech & Hackathons',
    image: '',
    maxAttendees: 100,
  });

  const categories = ['All', 'Tech & Hackathons', 'Workshops & Seminars', 'Cultural & Art', 'Sports & Fitness', 'Social & Networking'];

  useEffect(() => {
    fetchEvents();
  }, [category, filter, search]);

  useEffect(() => {
    const selectedEventId = location.state?.selectedEventId;
    if (selectedEventId && events.length > 0) {
      const match = events.find((evt) => evt._id === selectedEventId);
      if (match) setSelectedEvent(match);
    }
  }, [location.state, events]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/events?category=${category}&filter=${filter}&search=${search}`);
      setEvents(res.data.events || []);
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.date || !formData.location) {
      setToast({ message: 'Please enter event title, date, and location', type: 'error' });
      return;
    }

    try {
      await api.post('/events', formData);
      setToast({ message: 'Campus event published successfully!', type: 'success' });
      setIsAddOpen(false);
      setFormData({ title: '', description: '', date: '', time: '10:00 AM - 04:00 PM', location: '', category: 'Tech & Hackathons', image: '', maxAttendees: 100 });
      fetchEvents();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to create event', type: 'error' });
    }
  };

  const handleRSVP = async (eventId, e) => {
    if (e) e.stopPropagation();
    try {
      const res = await api.post(`/events/${eventId}/rsvp`);
      setEvents((prev) => prev.map((evt) => (evt._id === eventId ? res.data : evt)));
      if (selectedEvent?._id === eventId) {
        setSelectedEvent(res.data);
      }
      setToast({ message: 'RSVP status updated!', type: 'success' });
    } catch (err) {
      setToast({ message: 'RSVP update failed', type: 'error' });
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Delete this campus event?')) return;
    try {
      await api.delete(`/events/${eventId}`);
      setToast({ message: 'Event deleted successfully', type: 'success' });
      setSelectedEvent(null);
      fetchEvents();
    } catch (err) {
      setToast({ message: 'Failed to delete event', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen pb-16 space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <Calendar className="w-7 h-7 text-amber-500" /> University Events Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Discover campus hackathons, workshops, guest lectures, music festivals, and sports tournaments.
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-lg shadow-brand-500/20 flex items-center gap-2 text-xs transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" /> Host an Event
        </button>
      </div>

      {/* Category Tabs & Search Bar */}
      <div className="space-y-4">
        <div className="flex overflow-x-auto pb-1 gap-2 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                category === cat
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-500/20'
                  : 'bg-white dark:bg-[#0f1422] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="p-3 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search events by title, description, or campus location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilter('upcoming')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                filter === 'upcoming'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setFilter('past')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                filter === 'past'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              Past Events
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : events.length === 0 ? (
        <EmptyState title="No events found" description="Host a new event to get campus students engaged!" actionLabel="Host an Event" onAction={() => setIsAddOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((evt) => {
            const isAttending = evt.attendees?.some((id) => (typeof id === 'object' ? id._id : id) === user?._id);
            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={evt._id}
                onClick={() => setSelectedEvent(evt)}
                className="group p-4 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-xl cursor-pointer transition-all card-hover space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="relative overflow-hidden rounded-xl bg-slate-900 aspect-video">
                    <img
                      src={evt.image || fallbackEvent}
                      onError={(e) => { e.target.src = fallbackEvent; }}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 bg-slate-950/80 text-amber-400 backdrop-blur-md rounded-lg text-[10px] font-black uppercase">
                      {evt.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-500 transition-colors line-clamp-1">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {evt.location}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {evt.time}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-brand-500" /> {evt.attendees?.length || 0} Attending
                  </span>
                  <button
                    onClick={(e) => handleRSVP(evt._id, e)}
                    className={`px-3 py-1 text-xs font-bold rounded-xl transition-all ${
                      isAttending
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-brand-600 text-white hover:bg-brand-500 shadow-sm'
                    }`}
                  >
                    {isAttending ? '✓ Attending' : 'RSVP Now'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Host Event Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Host Campus Event">
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Event Title *</label>
            <input
              type="text"
              placeholder="e.g. AI & Large Language Models Workshop"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Date *</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Time</label>
              <input
                type="text"
                placeholder="02:00 PM - 05:00 PM"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Location *</label>
              <input
                type="text"
                placeholder="Science Block B, Room 204"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
              >
                <option value="Tech & Hackathons">Tech & Hackathons</option>
                <option value="Workshops & Seminars">Workshops & Seminars</option>
                <option value="Cultural & Art">Cultural & Art</option>
                <option value="Sports & Fitness">Sports & Fitness</option>
                <option value="Social & Networking">Social & Networking</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Description *</label>
            <textarea
              rows={3}
              placeholder="Provide event schedule, speaker info, prerequisites, and prizes..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-xs shadow-md transition-all"
          >
            Publish Campus Event
          </button>
        </form>
      </Modal>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <Modal isOpen={!!selectedEvent} onClose={() => setSelectedEvent(null)} title={selectedEvent.title} maxWidth="max-w-2xl">
          <div className="space-y-5">
            <img
              src={selectedEvent.image || fallbackEvent}
              onError={(e) => { e.target.src = fallbackEvent; }}
              alt=""
              className="w-full h-56 object-cover rounded-2xl"
            />

            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
                {selectedEvent.category}
              </span>
              {(user?._id === selectedEvent.organizer?._id || user?.role === 'admin') && (
                <button
                  onClick={() => handleDeleteEvent(selectedEvent._id)}
                  className="px-3 py-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Event
                </button>
              )}
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              {selectedEvent.description}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Location</p>
                <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{selectedEvent.location}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Time</p>
                <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{selectedEvent.time}</p>
              </div>
            </div>

            <button
              onClick={() => handleRSVP(selectedEvent._id)}
              className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-xs shadow-md transition-all"
            >
              Toggle RSVP Attendance
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
