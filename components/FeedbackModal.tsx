import React, { useState } from 'react';
import { CloseIcon, MessageSquareIcon } from './Icons';
import { Language } from '../types';
import { getT } from '../translations';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, lang }) => {
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const t = getT(lang);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    
    // Simulate API call
    console.log("Feedback submitted:", text);
    
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setText('');
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-sm bg-[#1e293b] rounded-2xl shadow-2xl border border-white/10 p-6 transform transition-all">
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
            <CloseIcon />
        </button>

        {!submitted ? (
            <>
                <div className="flex items-center gap-3 mb-4 text-indigo-400">
                    <MessageSquareIcon />
                    <h3 className="text-xl font-semibold text-white">{t.fbTitle}</h3>
                </div>
                <p className="text-slate-400 text-sm mb-4">
                    {t.fbDesc}
                </p>
                <form onSubmit={handleSubmit}>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none resize-none mb-4"
                        placeholder={t.fbPlaceholder}
                    />
                    <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-xl transition-colors"
                    >
                        {t.fbSubmit}
                    </button>
                </form>
            </>
        ) : (
            <div className="py-8 text-center">
                <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{t.fbThanks}</h3>
                <p className="text-slate-400">{t.fbReceived}</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackModal;
