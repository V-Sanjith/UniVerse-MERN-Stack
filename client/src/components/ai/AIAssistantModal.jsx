import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BookOpen, ListChecks, HelpCircle, CheckCircle2, RotateCcw, Award } from 'lucide-react';
import { Modal } from '../common/Modal';

export const AIAssistantModal = ({ isOpen, onClose, note }) => {
  const [activeTab, setActiveTab] = useState('summary');
  const [flippedIndex, setFlippedIndex] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    setActiveTab('summary');
    setFlippedIndex(null);
    setQuizAnswers({});
    setShowResults(false);
  }, [note?._id]);

  if (!note) return null;

  const aiKit = note.aiContent || {
    summary: `Comprehensive study guide for ${note.subject} covering key theoretical concepts, formulas, and practical code implementations.`,
    importantTopics: [
      `Foundational Principles of ${note.subject}`,
      `Core Mathematical / Theoretical proofs`,
      `Common Exam Edge cases & problem solving steps`
    ],
    flashcards: [
      { question: `What is the primary objective of ${note.title}?`, answer: `To master fundamental concepts and build practical problem solving skills for ${note.subject}.` },
      { question: `Which core rule must always be checked first?`, answer: `Verify boundary conditions and input state integrity before proceeding.` }
    ],
    quiz: [
      {
        question: `What is the key takeaway from ${note.title}?`,
        options: [`State management theory`, `Core principles of ${note.subject}`, `Legacy hardware specs`, `Optional step`],
        correctIndex: 1,
        explanation: `Understanding this framework provides the foundation for solving complex exercises.`
      }
    ]
  };

  const handleSelectQuizOption = (qIdx, optIdx) => {
    setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    aiKit.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctIndex) score += 1;
    });
    return score;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI Study Assistant" maxWidth="max-w-4xl">
      <div className="space-y-6">
        {/* Header Badge */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-500/10 via-purple-500/10 to-indigo-500/10 border border-brand-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-500/30">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">{note.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">{note.subject} • {note.semester}</p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30">
            Powered by CampusAI
          </span>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800">
          {[
            { id: 'summary', label: 'Summary', icon: BookOpen },
            { id: 'topics', label: 'Key Topics', icon: ListChecks },
            { id: 'flashcards', label: `Flashcards (${aiKit.flashcards?.length || 0})`, icon: RotateCcw },
            { id: 'quiz', label: `Quiz (${aiKit.quiz?.length || 0})`, icon: HelpCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${
                  isActive
                    ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                    : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="py-2">
          {/* Summary Tab */}
          {activeTab === 'summary' && (
            <div className="space-y-4">
              <h5 className="text-sm font-bold uppercase tracking-wider text-slate-400">Executive Summary</h5>
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
                {aiKit.summary}
              </div>
            </div>
          )}

          {/* Topics Tab */}
          {activeTab === 'topics' && (
            <div className="space-y-4">
              <h5 className="text-sm font-bold uppercase tracking-wider text-slate-400">Exam Priority List</h5>
              <div className="space-y-2">
                {aiKit.importantTopics.map((topic, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{topic}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Flashcards Tab */}
          {activeTab === 'flashcards' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Click any card to flip and reveal the answer</span>
                <span>Active Recall Mode</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiKit.flashcards.map((card, i) => {
                  const isFlipped = flippedIndex === i;
                  return (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setFlippedIndex(isFlipped ? null : i)}
                      className={`p-6 rounded-2xl border cursor-pointer min-h-[160px] flex flex-col justify-center transition-all ${
                        isFlipped
                          ? 'bg-brand-600 text-white border-brand-500 shadow-lg shadow-brand-500/20'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white'
                      }`}
                    >
                      <span className="text-xs font-bold uppercase tracking-wider opacity-70 mb-2">
                        {isFlipped ? 'Answer' : `Question ${i + 1}`}
                      </span>
                      <p className="text-sm font-semibold leading-relaxed">
                        {isFlipped ? card.answer : card.question}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quiz Tab */}
          {activeTab === 'quiz' && (
            <div className="space-y-6">
              {!showResults ? (
                <>
                  <div className="space-y-6">
                    {aiKit.quiz.map((q, qIdx) => (
                      <div key={qIdx} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = quizAnswers[qIdx] === optIdx;
                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectQuizOption(qIdx, optIdx)}
                                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                                  isSelected
                                    ? 'bg-brand-600 text-white border-brand-500'
                                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                                }`}
                              >
                                {String.fromCharCode(65 + optIdx)}. {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowResults(true)}
                    disabled={Object.keys(quizAnswers).length < aiKit.quiz.length}
                    className="w-full py-3 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Award className="w-5 h-5" /> Submit & Grade Quiz
                  </button>
                </>
              ) : (
                <div className="py-8 text-center space-y-6">
                  <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                    <Award className="w-10 h-10" />
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-slate-900 dark:text-white">
                      Score: {calculateScore()} / {aiKit.quiz.length}
                    </h4>
                    <p className="text-sm text-slate-400 mt-1">
                      {calculateScore() === aiKit.quiz.length
                        ? 'Mastery Achieved! Perfect score!'
                        : 'Great effort! Review the flashcards to sharpen weak areas.'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setQuizAnswers({});
                      setShowResults(false);
                    }}
                    className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl text-sm transition-all"
                  >
                    Retake Quiz
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
