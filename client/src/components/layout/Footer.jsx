import React from 'react';
import { GraduationCap, Github, Twitter, Linkedin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="w-full bg-slate-100 dark:bg-[#0a0d14] border-t border-slate-200/80 dark:border-slate-800/80 pt-12 pb-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center shadow-md">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-lg font-extrabold bg-gradient-to-r from-brand-600 to-purple-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                UniVerse
              </span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              The next-generation all-in-one university community platform for students, creators, and leaders.
            </p>
          </div>

          {/* Nav Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/directory" className="hover:text-brand-500 transition-colors">Student Directory</Link></li>
              <li><Link to="/marketplace" className="hover:text-brand-500 transition-colors">Campus Marketplace</Link></li>
              <li><Link to="/study" className="hover:text-brand-500 transition-colors">AI Study Assistant</Link></li>
              <li><Link to="/events" className="hover:text-brand-500 transition-colors">University Events</Link></li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">Features</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><span className="hover:text-brand-500 transition-colors cursor-pointer">Socket.io Real-Time Chat</span></li>
              <li><span className="hover:text-brand-500 transition-colors cursor-pointer">Smart Flashcards & Quizzes</span></li>
              <li><span className="hover:text-brand-500 transition-colors cursor-pointer">Admin Moderation Console</span></li>
              <li><span className="hover:text-brand-500 transition-colors cursor-pointer">Peer Connection Requests</span></li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">Connect</h4>
            <div className="flex gap-3">
              <a href="#" className="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-brand-500 dark:hover:text-white transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-brand-500 dark:hover:text-white transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-brand-500 dark:hover:text-white transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800/80 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 dark:text-slate-400 gap-4">
          <p>© 2026 UniVerse Inc. Portfolio Full-Stack Application.</p>
          <p className="flex items-center gap-1">
            Built with MERN Stack <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> React 19 & Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
};
