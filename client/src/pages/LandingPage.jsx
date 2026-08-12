import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Sparkles,
  ShoppingBag,
  BookOpen,
  MessageSquare,
  Users,
  Shield,
  ArrowRight,
  ChevronDown,
  Star,
  Globe
} from 'lucide-react';
import { Footer } from '../components/layout/Footer';

export const LandingPage = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const features = [
    {
      title: 'Peer Student Directory',
      desc: 'Connect with students across all departments and academic years based on shared skills, research interests, and projects.',
      icon: Users,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      title: 'Campus Marketplace',
      desc: 'Buy and sell textbooks, electronics, dorm furniture, and calculators directly within your verified campus community.',
      icon: ShoppingBag,
      color: 'from-purple-500 to-pink-600',
    },
    {
      title: 'AI-Powered Study Assistant',
      desc: 'Upload lecture notes and instantly generate executive summaries, exam priority topics, interactive flashcards, and self-test quizzes.',
      icon: Sparkles,
      color: 'from-amber-500 to-brand-600',
    },
    {
      title: 'Real-Time Campus Chat',
      desc: 'Socket.io powered direct messaging with online presence badges, typing indicators, read receipts, and file attachments.',
      icon: MessageSquare,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Events & Club Hub',
      desc: 'Discover upcoming campus hackathons, workshops, music festivals, and sports tournaments with instant RSVP tracking.',
      icon: Globe,
      color: 'from-rose-500 to-orange-600',
    },
    {
      title: 'Admin Moderation',
      desc: 'Enterprise-grade admin panel for campus administrators to oversee student activity, manage roles, and moderate listings.',
      icon: Shield,
      color: 'from-indigo-600 to-cyan-600',
    },
  ];

  const testimonials = [
    {
      quote: 'UniVerse made buying my 3rd year engineering textbooks completely painless. I saved over $300 in my first semester!',
      author: 'Sophia Lin',
      role: 'Computer Science, 3rd Year',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    },
    {
      quote: 'The AI Study Assistant generates flashcards directly from lecture PDFs. It literally cut my midterm prep time in half.',
      author: 'Ethan Hunt',
      role: 'Electrical Engineering, 2nd Year',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    },
    {
      quote: 'Organizing our campus hackathon on UniVerse resulted in over 400 registrants in just 48 hours. Incredible platform.',
      author: 'Mia Takahashi',
      role: 'ACM Club President, 4th Year',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    },
  ];

  const faqs = [
    {
      q: 'How does the AI Study Assistant work?',
      a: 'When you view or upload any study material, UniVerse automatically processes the subject & topics to generate an executive summary, exam priority points, flip flashcards, and multiple-choice self-test quizzes.',
    },
    {
      q: 'Is UniVerse restricted to university students?',
      a: 'Yes, UniVerse is built specifically for verified university students and faculty administrators with official campus credentials.',
    },
    {
      q: 'How do marketplace transactions work?',
      a: 'Students list items directly on UniVerse. Buyers can chat in real-time with sellers using Socket.io to inspect item condition and arrange safe campus pickup.',
    },
    {
      q: 'What real-time features are included in chat?',
      a: 'Chat supports instant Socket.io messaging, live online presence dots, typing status, media sharing, and read receipts.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#080b11] text-slate-900 dark:text-white">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-600/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 text-xs font-semibold uppercase tracking-wider mb-6"
          >
            <Sparkles className="w-4 h-4 text-brand-500" />
            Next-Gen University Operating System
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-tight mb-6"
          >
            Connect, Learn & Thrive on <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-brand-600 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
              One Unified Campus Ecosystem
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed font-normal"
          >
            UniVerse brings together student networking, a peer marketplace, AI study assistants, campus events, and real-time chat into a seamless SaaS experience.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-2xl shadow-xl shadow-brand-500/30 flex items-center justify-center gap-2 text-base transition-all hover:scale-105"
            >
              Get Started Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 bg-slate-200 dark:bg-slate-800/80 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-2xl border border-slate-300 dark:border-slate-700 text-base transition-all"
            >
              Explore Live Demo
            </Link>
          </motion.div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 p-6 rounded-3xl glass-panel shadow-2xl max-w-4xl mx-auto"
          >
            <div>
              <p className="text-3xl font-black text-brand-600 dark:text-brand-400">12,500+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Active Students</p>
            </div>
            <div>
              <p className="text-3xl font-black text-purple-600 dark:text-purple-400">$85,000+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Marketplace Traded</p>
            </div>
            <div>
              <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">3,400+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">AI Study Guides</p>
            </div>
            <div>
              <p className="text-3xl font-black text-amber-600 dark:text-amber-400">99.8%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Satisfaction Rate</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
            Everything You Need for University Success
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Built with modern architecture to deliver a smooth, responsive SaaS product experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="p-8 rounded-3xl bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 shadow-xl hover:border-brand-500/50 transition-all hover:-translate-y-1"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${feat.color} text-white flex items-center justify-center shadow-lg mb-6`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-slate-100 dark:bg-[#0e121d] border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-black tracking-tight mb-3">How UniVerse Works</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Three simple steps to unlock your university network</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 space-y-4">
              <span className="w-10 h-10 rounded-xl bg-brand-600 text-white font-black flex items-center justify-center text-lg">1</span>
              <h3 className="text-lg font-bold">Register & Setup Profile</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Specify your university, department, year, skills, and academic interests.</p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 space-y-4">
              <span className="w-10 h-10 rounded-xl bg-purple-600 text-white font-black flex items-center justify-center text-lg">2</span>
              <h3 className="text-lg font-bold">Discover & Collaborate</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Search peers, trade in the marketplace, and generate AI flashcards from notes.</p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 space-y-4">
              <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black flex items-center justify-center text-lg">3</span>
              <h3 className="text-lg font-bold">Chat & Attend Events</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Engage in real-time Socket.io chats and RSVP to upcoming campus hackathons.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-black mb-3">Loved by Students & Faculty</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Hear from real campus members using UniVerse daily</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div key={idx} className="p-6 rounded-3xl bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 space-y-4 shadow-xl">
              <div className="flex gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 italic">"{t.quote}"</p>
              <div className="flex items-center gap-3 pt-2">
                <img src={t.avatar} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-700" />
                <div>
                  <h4 className="text-sm font-bold">{t.author}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-slate-100 dark:bg-[#0e121d] border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black mb-3">Frequently Asked Questions</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Everything you need to know about the platform</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left font-bold text-slate-900 dark:text-white"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
