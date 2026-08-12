import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  Plus,
  Search,
  MessageSquare,
  Trash2,
  Bookmark,
  Share2,
  ShieldCheck,
  Tag,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Eye,
  CheckCircle,
  User,
  Zap,
  Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/common/Modal';
import { CardSkeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Toast } from '../components/common/Toast';
import api from '../services/api';

export const MarketplacePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [condition, setCondition] = useState('All');
  const [search, setSearch] = useState('');

  const [savedItems, setSavedItems] = useState(new Set());
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [toast, setToast] = useState(null);

  const fallbackProduct = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80';
  const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';
  const fallbackChair = 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80';
  const calculatorImg = 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=800&auto=format&fit=crop&q=80';

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Books',
    condition: 'Like New',
    imageUrl: '',
  });

  const categories = ['All', 'Books', 'Electronics', 'Furniture', 'Accessories', 'Calculators'];
  const conditions = ['All', 'Brand New', 'Like New', 'Good', 'Fair'];

  useEffect(() => {
    fetchListings();
  }, [category, condition, search]);

  useEffect(() => {
    const selectedItemId = location.state?.selectedItemId;
    if (selectedItemId && listings.length > 0) {
      const match = listings.find((item) => item._id === selectedItemId);
      if (match) {
        setSelectedItem(match);
        setActiveImageIdx(0);
      }
    }
  }, [location.state, listings]);

  useEffect(() => {
    if (selectedItem) {
      setActiveImageIdx(0);
    }
  }, [selectedItem?._id]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/marketplace?category=${category}&condition=${condition}&search=${search}`);
      setListings(res.data.listings || []);
    } catch (err) {
      console.error('Failed to fetch marketplace:', err);
    } finally {
      setLoading(false);
    }
  };

  const getItemImage = (item) => {
    if (!item) return fallbackProduct;
    if (item.title?.includes('TI-84') || item.category === 'Calculators') {
      return calculatorImg;
    }
    if (item.title?.includes('Chair')) {
      return fallbackChair;
    }
    return item.images?.[0] || fallbackProduct;
  };

  const handleToggleSave = (itemId, e) => {
    if (e) e.stopPropagation();
    setSavedItems((prev) => {
      const updated = new Set(prev);
      if (updated.has(itemId)) {
        updated.delete(itemId);
        setToast({ message: 'Removed from saved wishlist', type: 'info' });
      } else {
        updated.add(itemId);
        setToast({ message: 'Saved to your marketplace wishlist!', type: 'success' });
      }
      return updated;
    });
  };

  const handleShareItem = async (item, e) => {
    if (e) e.stopPropagation();
    const targetItem = item || selectedItem;
    const shareUrl = `${window.location.origin}/marketplace`;
    const shareTitle = `UniVerse Marketplace: ${targetItem?.title || 'Listing'}`;
    const shareText = `Check out "${targetItem?.title}" for $${targetItem?.price} on UniVerse Campus Marketplace!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setToast({ message: `Listing shared successfully!`, type: 'success' });
        return;
      } catch (err) {
        // Fallback to clipboard if share dialog is dismissed
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setToast({ message: `Share link copied for "${targetItem?.title || 'Listing'}"!`, type: 'success' });
    } catch (err) {
      setToast({ message: `Listing link ready to share: ${shareUrl}`, type: 'info' });
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.description) {
      setToast({ message: 'Please enter title, price, and description', type: 'error' });
      return;
    }

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        category: formData.category,
        condition: formData.condition,
        images: [formData.imageUrl || fallbackProduct],
      };

      await api.post('/marketplace', payload);
      setToast({ message: 'Listing published to Campus Marketplace!', type: 'success' });
      setIsAddOpen(false);
      setFormData({ title: '', description: '', price: '', category: 'Books', condition: 'Like New', imageUrl: '' });
      fetchListings();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to create listing', type: 'error' });
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.delete(`/marketplace/${listingId}`);
      setToast({ message: 'Listing deleted successfully', type: 'success' });
      setSelectedItem(null);
      fetchListings();
    } catch (err) {
      setToast({ message: 'Failed to delete listing', type: 'error' });
    }
  };

  const handleContactSeller = (sellerId) => {
    setSelectedItem(null);
    navigate('/chat', { state: { targetUserId: sellerId } });
  };

  const itemGallery = useMemo(() => {
    if (!selectedItem) return [];
    if (selectedItem.images && selectedItem.images.length > 0) {
      return selectedItem.images;
    }
    return [getItemImage(selectedItem)];
  }, [selectedItem]);

  const similarListings = selectedItem
    ? listings.filter((l) => l._id !== selectedItem._id).slice(0, 4)
    : [];

  return (
    <div className="pb-12 space-y-4 pt-2">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            Marketplace
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Browse items...
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl shadow-lg shadow-brand-500/20 flex items-center gap-2 text-xs transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" /> Add Listing
        </button>
      </div>

      {/* Top Category Pills Row & Search Bar */}
      <div className="space-y-3">
        <div className="flex overflow-x-auto pb-1 gap-2 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                category === cat
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                  : 'bg-white dark:bg-[#0f1422] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat === 'All' ? 'All' : cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Main Page Layout: Left Filter Sidebar + Right Listings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Filter Sidebar */}
        <div className="lg:col-span-3 space-y-6 p-4 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm sticky top-20 self-start">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-purple-500" /> Categories
            </h3>
            <div className="space-y-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    category === cat
                      ? 'bg-purple-600/10 text-purple-400 font-bold border border-purple-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{cat === 'All' ? 'All Categories' : cat}</span>
                  <span className="w-2 h-2 rounded-full bg-purple-500/40" />
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Condition</h3>
            <div className="space-y-1.5">
              {conditions.map((cond) => (
                <button
                  key={cond}
                  onClick={() => setCondition(cond)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    condition === cond
                      ? 'bg-purple-600/10 text-purple-400 font-bold border border-purple-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{cond === 'All' ? 'All Conditions' : cond}</span>
                  <span className="text-[10px] text-slate-500">Filter</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Listings Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <CardSkeleton count={6} />
          ) : listings.length === 0 ? (
            <EmptyState title="No marketplace listings found" description="Be the first student to post an item in this category!" actionLabel="Add Listing" onAction={() => setIsAddOpen(true)} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {listings.map((item) => {
                const isSaved = savedItems.has(item._id);
                const displayImg = getItemImage(item);
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={item._id}
                    onClick={() => {
                      setSelectedItem(item);
                      setActiveImageIdx(0);
                    }}
                    className="group p-3.5 rounded-2xl bg-white dark:bg-[#0f1422] border border-slate-200 dark:border-slate-800/80 shadow-sm hover:shadow-2xl cursor-pointer transition-all card-hover flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="relative overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-900 aspect-video">
                        <img
                          src={displayImg}
                          onError={(e) => { e.target.src = fallbackProduct; }}
                          alt=""
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 bg-slate-950/80 text-white backdrop-blur-md rounded-lg text-xs font-black">
                          ${item.price}
                        </span>
                        <button
                          onClick={(e) => handleToggleSave(item._id, e)}
                          className={`absolute top-2.5 left-2.5 p-1.5 rounded-lg backdrop-blur-md transition-colors ${
                            isSaved ? 'bg-rose-500 text-white' : 'bg-slate-950/60 text-white hover:bg-slate-950/90'
                          }`}
                          title={isSaved ? 'Remove Bookmark' : 'Save Item'}
                        >
                          <Bookmark className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{item.category}</span>
                          <span className="text-emerald-500 font-extrabold">• {item.condition}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-purple-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">{item.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 dark:border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <img
                          src={item.seller?.avatar || fallbackAvatar}
                          onError={(e) => { e.target.src = fallbackAvatar; }}
                          alt=""
                          className="w-5 h-5 rounded-full object-cover shrink-0"
                        />
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate max-w-[90px]">
                          {item.seller?.fullName?.split(' ')[0]}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-purple-400 group-hover:translate-x-0.5 transition-transform">
                        Inspect Item →
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Item Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Publish Marketplace Listing">
        <form onSubmit={handleCreateListing} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Item Title *</label>
            <input
              type="text"
              placeholder="e.g. TI-84 Plus CE Graphing Calculator"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 bg-[#181d2e] border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Price ($) *</label>
              <input
                type="number"
                placeholder="45"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#181d2e] border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#181d2e] border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="Books">Books</option>
                <option value="Electronics">Electronics</option>
                <option value="Furniture">Furniture</option>
                <option value="Accessories">Accessories</option>
                <option value="Calculators">Calculators</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Condition</label>
              <select
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#181d2e] border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="Brand New">Brand New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Photo Image URL</label>
              <input
                type="text"
                placeholder="https://images.unsplash.com/..."
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#181d2e] border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Description *</label>
            <textarea
              rows={3}
              placeholder="Describe condition, reason for selling, and campus pickup location..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 bg-[#181d2e] border border-slate-700/80 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs shadow-md transition-all"
          >
            Publish Listing
          </button>
        </form>
      </Modal>

      {/* 100% PURE DARK SAAS PRODUCT DETAIL MODAL (Matching Reference Image Pixel-for-Pixel) */}
      {selectedItem && (
        <Modal
          isOpen={!!selectedItem}
          onClose={() => setSelectedItem(null)}
          title={selectedItem.title}
          maxWidth="max-w-5xl"
        >
          <div className="space-y-6">
            
            {/* UPPER 2-COLUMN GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* LEFT COLUMN: Large Image + Thumbnail Carousel */}
              <div className="lg:col-span-6 space-y-3">
                {/* Large Main Image Box */}
                <div className="relative overflow-hidden rounded-2xl bg-slate-900 aspect-square w-full group border border-slate-800">
                  <img
                    src={itemGallery[activeImageIdx] || getItemImage(selectedItem)}
                    onError={(e) => { e.target.src = fallbackProduct; }}
                    alt=""
                    className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Share & Bookmark Floating Overlays */}
                  <div className="absolute top-3 right-3 flex gap-2">
                    <button
                      onClick={(e) => handleShareItem(selectedItem, e)}
                      className="p-2 rounded-xl bg-slate-950/80 text-white hover:bg-slate-950 backdrop-blur-md transition-all shadow-md border border-white/10"
                      title="Share Listing"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleToggleSave(selectedItem._id, e)}
                      className={`p-2 rounded-xl backdrop-blur-md transition-all shadow-md ${
                        savedItems.has(selectedItem._id) ? 'bg-rose-500 text-white' : 'bg-slate-950/80 text-white hover:bg-slate-950 border border-white/10'
                      }`}
                      title="Save Item"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>

                {/* Thumbnail Carousel Bar */}
                {itemGallery.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveImageIdx((prev) => (prev > 0 ? prev - 1 : itemGallery.length - 1))}
                      className="p-2 rounded-xl bg-[#181d2e] text-slate-300 hover:text-white hover:bg-slate-800 transition-colors border border-slate-700/60 shrink-0"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <div className="flex-1 grid grid-cols-4 gap-2">
                      {itemGallery.map((imgUrl, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveImageIdx(idx)}
                          className={`relative rounded-xl overflow-hidden aspect-square w-full border-2 transition-all ${
                            activeImageIdx === idx
                              ? 'border-purple-500 scale-105 shadow-md shadow-purple-500/30'
                              : 'border-slate-800 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            onError={(e) => { e.target.src = fallbackProduct; }}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setActiveImageIdx((prev) => (prev < itemGallery.length - 1 ? prev + 1 : 0))}
                      className="p-2 rounded-xl bg-[#181d2e] text-slate-300 hover:text-white hover:bg-slate-800 transition-colors border border-slate-700/60 shrink-0"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: Badges, Price, 6-Box Grid, Description & Seller Card */}
              <div className="lg:col-span-6 space-y-4">
                
                {/* Badges & Large White Price */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40">
                      {selectedItem.category}
                    </span>
                    <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {selectedItem.condition}
                    </span>
                  </div>
                  {/* Crisp White Price Text */}
                  <h2 className="text-4xl font-black text-white tracking-tight mt-1">${selectedItem.price}</h2>
                </div>

                {/* 6-Box Information Grid */}
                <div className="p-3.5 rounded-2xl bg-[#181d2e] border border-slate-700/80 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Condition</span>
                    <p className="font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> {selectedItem.condition}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Category</span>
                    <p className="font-bold text-white mt-0.5">📖 {selectedItem.category}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Posted on</span>
                    <p className="font-bold text-white mt-0.5">📅 May 10, 2025</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Location</span>
                    <p className="font-bold text-white mt-0.5">📍 2.3 km away</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Availability</span>
                    <p className="font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> In Stock
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Views</span>
                    <p className="font-bold text-white mt-0.5">👁️ 128</p>
                  </div>
                </div>

                {/* ITEM DESCRIPTION Box */}
                <div>
                  <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">ITEM DESCRIPTION</h4>
                  <p className="text-xs text-slate-200 leading-relaxed p-3.5 rounded-2xl bg-[#181d2e] border border-slate-700/80">
                    {selectedItem.description}
                  </p>
                </div>

                {/* SELLER INFORMATION Card */}
                <div>
                  <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">SELLER INFORMATION</h4>
                  <div className="p-3.5 rounded-2xl bg-[#181d2e] border border-slate-700/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedItem.seller?.avatar || fallbackAvatar}
                        onError={(e) => { e.target.src = fallbackAvatar; }}
                        alt=""
                        className="w-11 h-11 rounded-full object-cover border-2 border-purple-500/50 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-white">{selectedItem.seller?.fullName}</h4>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" title="Verified Campus Student" />
                        </div>
                        <p className="text-[11px] text-slate-400">{selectedItem.seller?.department} • {selectedItem.seller?.year}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-purple-400" /> Response time: within a few hours
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate('/directory')}
                      className="px-3.5 py-1.5 bg-[#252a3d] border border-purple-500/50 text-purple-300 hover:bg-purple-600 hover:text-white font-bold rounded-xl text-xs transition-all shrink-0"
                    >
                      View Profile
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* MIDDLE ACTION BUTTONS BAR (3 Pure Dark & Gradient Buttons) */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={(e) => handleToggleSave(selectedItem._id, e)}
                className={`flex-1 py-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 border ${
                  savedItems.has(selectedItem._id)
                    ? 'bg-rose-500 text-white border-rose-500'
                    : 'bg-[#181d2e] text-slate-200 border-slate-700/80 hover:bg-slate-800'
                }`}
              >
                <Bookmark className="w-4 h-4 fill-current" /> {savedItems.has(selectedItem._id) ? 'Saved Listing' : 'Save Listing'}
              </button>

              {user?._id !== selectedItem.seller?._id && (
                <button
                  onClick={() => handleContactSeller(selectedItem.seller?._id)}
                  className="flex-[2] py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-xs shadow-lg shadow-purple-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" /> Contact Seller via Socket Chat
                </button>
              )}

              <button
                onClick={(e) => handleShareItem(selectedItem, e)}
                className="flex-1 py-3 bg-[#181d2e] text-slate-200 hover:bg-slate-800 rounded-2xl text-xs font-bold border border-slate-700/80 transition-all flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" /> Share Listing
              </button>
            </div>

            {/* BOTTOM SECTION: Similar Listings Grid */}
            {similarListings.length > 0 && (
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-500" /> Similar Listings
                  </h4>
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="text-xs font-bold text-purple-400 hover:text-purple-300"
                  >
                    View All →
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {similarListings.map((sim) => {
                    const simImg = getItemImage(sim);
                    return (
                      <div
                        key={sim._id}
                        onClick={() => {
                          setSelectedItem(sim);
                          setActiveImageIdx(0);
                        }}
                        className="group p-2.5 rounded-2xl bg-[#181d2e] border border-slate-700/80 hover:border-purple-500/50 cursor-pointer transition-all space-y-2"
                      >
                        <div className="relative overflow-hidden rounded-xl aspect-video bg-slate-900">
                          <img
                            src={simImg}
                            onError={(e) => { e.target.src = fallbackChair; }}
                            alt=""
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute top-1.5 right-1.5 px-2 py-0.5 bg-slate-950/80 text-white rounded text-[10px] font-black">
                            ${sim.price}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-white truncate group-hover:text-purple-400">{sim.title}</p>
                        <p className="text-[10px] font-semibold text-emerald-400">• {sim.condition}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </Modal>
      )}
    </div>
  );
};
