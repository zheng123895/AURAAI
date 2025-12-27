import React from 'react';
import { AppMode, Language } from '../types';
import { ChevronLeftIcon, SparklesIcon, RefreshIcon, ScissorsIcon } from './Icons';
import { getT } from '../translations';

interface ResultViewProps {
  result: string;
  mode: AppMode;
  onReset: () => void;
  onRegenerate?: () => void;
  imageSrc: string;
  lang: Language;
}

const ResultView: React.FC<ResultViewProps> = ({ result, mode, onReset, onRegenerate, imageSrc, lang }) => {
  const t = getT(lang);

  const getGradient = () => {
    switch (mode) {
      case AppMode.HAIR: return "from-indigo-900 to-purple-900";
      case AppMode.SKIN: return "from-rose-900 to-pink-900";
      case AppMode.FORTUNE: return "from-amber-900 to-red-900";
      case AppMode.HAIRSTYLE: return "from-teal-900 to-emerald-900";
      default: return "from-gray-900 to-black";
    }
  };

  const getTitle = () => {
    switch (mode) {
      case AppMode.HAIR: return t.resTitleHair;
      case AppMode.SKIN: return t.resTitleSkin;
      case AppMode.FORTUNE: return t.resTitleFortune;
      case AppMode.HAIRSTYLE: return t.resTitleStyle;
      default: return t.resTitleDefault;
    }
  };

  // Helper to parse bold text like **text** within a string
  const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-bold text-amber-200">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  // Standard Markdown-ish parser for list-based content (Hair/Skin/Fortune)
  const renderStandardContent = (text: string) => {
    return text.split('\n').map((line, index) => {
      // Headlines
      if (line.startsWith('## ')) {
        return <h2 key={index} className="text-xl font-bold text-white mt-8 mb-4 font-serif border-b border-white/10 pb-2">{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('### ')) {
        return <h3 key={index} className="text-lg font-semibold text-white/90 mt-6 mb-3 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-white/60"></span>{line.replace('### ', '')}</h3>;
      }
      
      // Images (Fallback if standard mode has images)
      const imgMatch = line.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (imgMatch) {
        const alt = imgMatch[1];
        const src = imgMatch[2];
        return (
          <div key={index} className="my-4 rounded-xl overflow-hidden border border-white/20 shadow-lg bg-black/20">
             <img src={src} alt={alt} className="w-full h-auto object-contain" />
          </div>
        );
      }

      // Lists
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const content = line.replace(/^[-*] /, '');
        return <li key={index} className="ml-4 mb-2 text-white/80 pl-2 border-l-2 border-white/20">{parseBoldText(content)}</li>;
      }
      if (line.match(/^\d+\. /)) {
         const content = line.replace(/^\d+\. /, '');
         return <li key={index} className="ml-4 mb-2 text-white/80 list-decimal pl-1">{parseBoldText(content)}</li>;
      }

      // Empty lines
      if (line.trim() === '') {
        return <div key={index} className="h-2"></div>;
      }

      // Paragraphs
      return (
        <p key={index} className="mb-2 text-white/80 leading-relaxed">
          {parseBoldText(line)}
        </p>
      );
    });
  };

  // Specialized Renderer for Hairstyle Mode (Split Text and Gallery)
  const renderHairstyleContent = (fullText: string) => {
    // Attempt to split by "## Recommended Styles" or "## 专属发型设计推荐"
    // Using a regex safe split or just checking existence
    const splitKey = lang === 'zh' ? "## 专属发型设计推荐" : "## Recommended Styles";
    const parts = fullText.split(splitKey);

    const diagnosisText = parts[0] || "";
    const galleryText = parts[1] || "";

    const diagnosisContent = renderStandardContent(diagnosisText);

    // Parse Gallery Section
    const galleryItems: {name: string, url: string}[] = [];
    const regex = /### \d+\.\s*(.*?)\n.*?!\[.*?\]\((.*?)\)/gs;
    let match;
    while ((match = regex.exec(galleryText)) !== null) {
      galleryItems.push({
        name: match[1].trim(),
        url: match[2].trim()
      });
    }

    return (
      <div className="flex flex-col gap-6">
        {/* Section 1: Face Analysis & Repair Advice - Compact Style */}
        <div className="prose prose-invert max-w-none text-sm text-white/90 bg-white/5 p-5 rounded-2xl border border-white/5 shadow-inner">
          {diagnosisContent}
        </div>

        {/* Section 2: Hairstyle Grid */}
        {galleryItems.length > 0 && (
          <div className="mt-2">
             <h2 className="text-xl font-bold text-white mb-6 font-serif flex items-center gap-2">
                <SparklesIcon />
                <span>{t.resRecStyles}</span>
             </h2>
             <div className="grid grid-cols-2 gap-4">
               {galleryItems.map((item, idx) => (
                 <div key={idx} className="flex flex-col items-center">
                    <div className="relative w-full rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.3)] border border-white/10 bg-white/5">
                      <img 
                        src={item.url} 
                        alt={item.name} 
                        className="w-full h-auto object-cover block"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-6">
                         <p className="text-sm font-bold text-white text-center">{item.name}</p>
                      </div>
                    </div>
                 </div>
               ))}
             </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`flex flex-col h-full bg-gradient-to-br ${getGradient()} overflow-y-auto`}>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/20 backdrop-blur-md p-4 flex items-center justify-between border-b border-white/10">
        <button onClick={onReset} className="flex items-center text-white/80 hover:text-white">
          <ChevronLeftIcon />
          <span className="ml-1">{t.resBack}</span>
        </button>
        <h1 className="font-serif text-lg font-bold text-white">{getTitle()}</h1>
        <div className="w-6"></div> {/* Spacer */}
      </div>

      <div className="p-6 pb-24">
        {/* Source Image */}
        <div className="flex justify-center mb-6">
          <div className="relative">
             <img src={imageSrc} alt="Analysis Source" className="w-20 h-20 rounded-full object-cover border-2 border-white/20 shadow-lg grayscale opacity-70" />
             <div className="absolute -bottom-1 -right-1 bg-white/10 backdrop-blur-md text-white border border-white/20 p-1 rounded-full">
                <ScissorsIcon />
             </div>
          </div>
        </div>

        {/* Content */}
        <div className={`backdrop-blur-sm rounded-2xl ${mode === AppMode.HAIRSTYLE ? '' : 'bg-white/10 p-6 shadow-xl border border-white/10'}`}>
           {mode === AppMode.HAIRSTYLE 
             ? renderHairstyleContent(result)
             : <div className="prose prose-invert max-w-none">{renderStandardContent(result)}</div>
           }
        </div>
        
        {/* Buttons */}
        <div className="mt-8 flex flex-col gap-3 items-center">
            {mode === AppMode.HAIRSTYLE && onRegenerate && (
                <button 
                    onClick={onRegenerate}
                    className="w-full max-w-xs flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white py-3.5 px-8 rounded-full transition-all font-bold shadow-lg shadow-indigo-900/40 active:scale-95 border border-white/10"
                >
                    <RefreshIcon />
                    <span>{t.resRegen}</span>
                </button>
            )}

            <button 
                onClick={onReset}
                className={`w-full max-w-xs flex items-center justify-center gap-2 py-3 px-8 rounded-full transition-all font-medium backdrop-blur-md border border-white/10 ${
                    mode === AppMode.HAIRSTYLE 
                    ? "bg-white/5 hover:bg-white/10 text-white/70" 
                    : "bg-white/20 hover:bg-white/30 text-white"
                }`}
            >
                <ChevronLeftIcon />
                <span>{t.resHome}</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default ResultView;
