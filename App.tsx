import React, { useState, useRef } from 'react';
import { AppMode, AnalysisStatus, UserContext, Language } from './types';
import { analyzeImage } from './services/geminiService';
import CameraCapture from './components/CameraCapture';
import ResultView from './components/ResultView';
import FortuneForm from './components/FortuneForm';
import ParticleBackground from './components/ParticleBackground';
import FeedbackModal from './components/FeedbackModal';
import { getT } from './translations';
import { 
    FaceIcon, 
    DnaIcon, 
    ScissorsIcon, 
    CompassIcon,
    LogoIcon,
    MessageSquareIcon,
    RefreshIcon,
    ChevronLeftIcon
} from './components/Icons';

function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<string>('');
  const [userContext, setUserContext] = useState<UserContext>({});
  const [capturedImage, setCapturedImage] = useState<string>('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [lang, setLang] = useState<Language>('zh');
  
  const t = getT(lang);

  // 3D Carousel State
  const [activeIndex, setActiveIndex] = useState(0);

  // Touch Handling State
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Config Features dynamically based on language
  const FEATURES = [
    {
        id: 'SYS_01',
        mode: AppMode.HAIR,
        title: t.SYS_01_TITLE,
        sub: 'HAIR SCAN',
        desc: t.SYS_01_DESC,
        icon: <DnaIcon />,
        color: 'cyan',
        btnText: t.SYS_01_BTN
    },
    {
        id: 'SYS_02',
        mode: AppMode.SKIN,
        title: t.SYS_02_TITLE,
        sub: 'DERMA AI',
        desc: t.SYS_02_DESC,
        icon: <FaceIcon />,
        color: 'rose',
        btnText: t.SYS_02_BTN
    },
    {
        id: 'SYS_03',
        mode: AppMode.HAIRSTYLE,
        title: t.SYS_03_TITLE,
        sub: 'STYLE GEN',
        desc: t.SYS_03_DESC,
        icon: <ScissorsIcon />,
        color: 'emerald',
        btnText: t.SYS_03_BTN
    },
    {
        id: 'SYS_04',
        mode: AppMode.FORTUNE,
        title: t.SYS_04_TITLE,
        sub: 'FATE DECODE',
        desc: t.SYS_04_DESC,
        icon: <CompassIcon />,
        color: 'amber',
        btnText: t.SYS_04_BTN
    }
  ];

  // 1. 核心流程：开始分析
  const startAnalysis = async (selectedMode: AppMode, context?: UserContext) => {
    setStatus(AnalysisStatus.ANALYZING);
    try {
      const text = await analyzeImage(capturedImage, selectedMode, context || userContext, lang);
      setResult(text);
      setStatus(AnalysisStatus.RESULT);
    } catch (e) {
      console.error(e);
      setResult(e instanceof Error ? e.message : (lang === 'en' ? "Connection interrupted, please retry." : "抱歉，系统信号连接微弱，分析中断，请重试。"));
      setStatus(AnalysisStatus.ERROR); 
    }
  };

  // 2. 用户在菜单点击功能卡片
  const handleModeSelect = (selectedMode: AppMode) => {
    setMode(selectedMode);
    
    if (selectedMode === AppMode.FORTUNE) {
      // 运势模式需要额外信息
      setStatus(AnalysisStatus.IDLE); 
    } else {
      // 其他模式直接分析
      startAnalysis(selectedMode);
    }
  };

  // 3. 运势表单提交
  const handleFortuneDetailsSubmit = (data: UserContext) => {
    setUserContext(data);
    startAnalysis(AppMode.FORTUNE, data);
  };

  // 4. 重置/重拍/重试
  const handleRetake = () => {
    setCapturedImage('');
    setResult('');
    setMode(AppMode.HOME);
    setStatus(AnalysisStatus.IDLE);
  };

  const handleBackToMenu = () => {
    setMode(AppMode.HOME);
    setStatus(AnalysisStatus.IDLE);
    setResult('');
  };
  
  const handleRetry = () => {
      startAnalysis(mode);
  };

  const toggleLanguage = () => {
      setLang(prev => prev === 'zh' ? 'en' : 'zh');
  };

  // 3D Navigation Logic
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
    
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const goToSlide = (index: number) => {
    setActiveIndex(index);
  };

  const nextSlide = () => {
    if (activeIndex < FEATURES.length - 1) {
      goToSlide(activeIndex + 1);
    }
  };

  const prevSlide = () => {
    if (activeIndex > 0) {
      goToSlide(activeIndex - 1);
    }
  };

  const handleCardClick = (index: number) => {
      if (index !== activeIndex) {
          goToSlide(index);
      }
      // If index === activeIndex, do nothing (user should click the button)
  };

  // --- Renders ---

  // 1. 强制先拍照
  if (!capturedImage) {
    return (
      <div className="h-screen w-screen bg-black font-tech">
        <CameraCapture 
          onCapture={setCapturedImage} 
          onBack={() => {}} 
          instructionText="采集面部数据" 
          lang={lang}
        />
      </div>
    );
  }

  // 2. 加载中
  if (status === AnalysisStatus.ANALYZING) {
    let loadingText = t.processing;
    let subText = t.processingSub;
    if (mode === AppMode.HAIRSTYLE) {
        loadingText = t.processingHair;
        subText = t.processingHairSub;
    }
    if (mode === AppMode.FORTUNE) {
        loadingText = t.processingFortune;
        subText = t.processingFortuneSub;
    }

    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#020617] text-white relative overflow-hidden font-tech">
        <ParticleBackground />
        <div className="z-10 flex flex-col items-center p-6 text-center">
            <div className="relative w-32 h-32 mb-12 flex items-center justify-center">
                <div className="absolute inset-0 border border-cyan-500/20 rounded-full animate-[spin_4s_linear_infinite]"></div>
                <div className="absolute inset-0 border-t border-cyan-500/60 rounded-full animate-[spin_3s_linear_infinite]"></div>
                <div className="absolute inset-4 border border-blue-500/20 rounded-full animate-[spin_3s_linear_infinite_reverse]"></div>
                <div className="relative z-10 text-cyan-300 animate-pulse">
                    <LogoIcon className="w-12 h-12" />
                </div>
            </div>
            <h2 className="text-2xl font-tech font-bold tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 to-blue-400 mb-2">
                PROCESSING
            </h2>
            <div className="flex flex-col items-center gap-2">
                <div className="h-0.5 w-12 bg-cyan-500/50"></div>
                <p className="text-cyan-100 text-lg font-medium">{loadingText}</p>
                <p className="text-cyan-500/60 text-xs font-mono-tech uppercase tracking-widest">{subText}</p>
            </div>
        </div>
      </div>
    );
  }

  // 3. 错误页
  if (status === AnalysisStatus.ERROR) {
      return (
        <div className="h-screen w-screen bg-black flex flex-col items-center justify-center p-6 text-center font-tech relative overflow-hidden">
             <div className="relative z-10 bg-[#1e293b]/80 backdrop-blur-md p-8 rounded-3xl border border-red-500/20 shadow-[0_0_50px_rgba(220,38,38,0.2)] max-w-sm w-full">
                 <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20 text-red-400">
                    <RefreshIcon />
                 </div>
                 <h3 className="text-xl font-bold text-white mb-3">{t.errorTitle}</h3>
                 <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                     {result}
                 </p>
                 <div className="flex flex-col gap-3">
                     <button onClick={handleRetry} className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3.5 rounded-xl transition-all">
                         {t.errorRetry}
                     </button>
                     <button onClick={handleBackToMenu} className="w-full bg-white/5 hover:bg-white/10 text-white/60 font-medium py-3.5 rounded-xl">
                         {t.errorBack}
                     </button>
                 </div>
             </div>
        </div>
      );
  }

  // 4. 结果页
  if (status === AnalysisStatus.RESULT) {
    return (
      <div className="h-screen w-screen bg-black relative font-tech">
        <ResultView 
          result={result} 
          mode={mode} 
          onReset={handleBackToMenu} 
          onRegenerate={() => startAnalysis(mode)}
          imageSrc={capturedImage} 
          lang={lang}
        />
      </div>
    );
  }

  // 5. 运势表单
  if (mode === AppMode.FORTUNE && status === AnalysisStatus.IDLE) {
    return (
      <div className="h-screen w-screen bg-[#020617] font-tech">
        <FortuneForm onSubmit={handleFortuneDetailsSubmit} onCancel={handleBackToMenu} lang={lang} />
      </div>
    );
  }

  // 6. 3D Card Menu (Main Dashboard)
  return (
    <div className="h-screen w-screen bg-[#020617] overflow-hidden text-white relative flex flex-col font-tech">
      <style>{`
         .perspective-1000 { perspective: 1000px; }
         .transform-style-3d { transform-style: preserve-3d; }
      `}</style>

      {/* Backgrounds */}
      <div className="absolute inset-0 bg-tech-grid opacity-30 pointer-events-none"></div>
      <ParticleBackground />
      <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[90vw] h-[90vw] bg-blue-900/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[70vw] h-[70vw] bg-cyan-900/5 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/4"></div>
      </div>

      <div className="relative w-full h-full flex flex-col z-10 pb-8 max-w-lg mx-auto">
        
        {/* Header */}
        <header className="pt-8 pb-4 px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <LogoIcon className="w-8 h-8 text-cyan-400" />
                <div>
                    <h1 className="text-lg font-bold tracking-widest text-white uppercase">
                        {t.appTitle} <span className="text-cyan-400">{t.appSubtitle}</span>
                    </h1>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                {/* Language Switch */}
                <button 
                  onClick={toggleLanguage} 
                  className="px-3 py-1 rounded-full border border-white/20 bg-white/5 text-xs font-mono font-bold hover:bg-white/10 transition-colors"
                >
                    {lang === 'zh' ? 'EN' : '中'}
                </button>

                <button onClick={handleRetake} className="w-10 h-10 rounded-full border border-white/20 p-0.5 relative group overflow-hidden">
                    <img src={capturedImage} alt="User" className="w-full h-full object-cover rounded-full opacity-80 group-hover:opacity-100 transition-opacity" />
                </button>
            </div>
        </header>

        {/* --- 3D DECK AREA --- */}
        <div 
            className="flex-1 flex flex-col justify-center items-center relative perspective-1000 overflow-visible"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Navigation Arrows */}
            <div className="absolute w-full px-4 top-1/2 -translate-y-1/2 flex justify-between z-50 pointer-events-none">
                <button 
                    onClick={prevSlide}
                    disabled={activeIndex === 0}
                    className={`w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 text-white shadow-lg pointer-events-auto transition-all ${activeIndex === 0 ? 'opacity-0 scale-75' : 'hover:bg-white/20 hover:scale-105'}`}
                >
                    <ChevronLeftIcon />
                </button>
                <button 
                    onClick={nextSlide}
                    disabled={activeIndex === FEATURES.length - 1}
                    className={`w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 text-white shadow-lg pointer-events-auto transition-all ${activeIndex === FEATURES.length - 1 ? 'opacity-0 scale-75' : 'hover:bg-white/20 hover:scale-105'}`}
                >
                    <div className="rotate-180 transform"><ChevronLeftIcon /></div>
                </button>
            </div>

            {/* Cards Container */}
            <div className="relative w-full h-[55vh] flex justify-center items-center transform-style-3d">
                {FEATURES.map((feature, index) => {
                    const offset = index - activeIndex;
                    const isActive = offset === 0;
                    const absOffset = Math.abs(offset);
                    
                    // Card Visual Params
                    const translateX = offset * 60; 
                    const translateZ = absOffset * -100; 
                    const rotateY = offset * 25; 
                    const scale = isActive ? 1.05 : Math.max(0.8, 1 - absOffset * 0.1);
                    const opacity = isActive ? 1 : Math.max(0.4, 1 - absOffset * 0.3);
                    const zIndex = 100 - absOffset;
                    
                    if (absOffset > 2) return null;

                    const getColorClasses = (color: string) => {
                        switch(color) {
                            case 'cyan': return { text: 'text-cyan-500', bg: 'bg-cyan-500', btn: 'bg-cyan-600 hover:bg-cyan-500', shadow: 'shadow-cyan-500/30' };
                            case 'rose': return { text: 'text-rose-500', bg: 'bg-rose-500', btn: 'bg-rose-600 hover:bg-rose-500', shadow: 'shadow-rose-500/30' };
                            case 'emerald': return { text: 'text-emerald-500', bg: 'bg-emerald-500', btn: 'bg-emerald-600 hover:bg-emerald-500', shadow: 'shadow-emerald-500/30' };
                            case 'amber': return { text: 'text-amber-500', bg: 'bg-amber-500', btn: 'bg-amber-600 hover:bg-amber-500', shadow: 'shadow-amber-500/30' };
                            default: return { text: 'text-slate-500', bg: 'bg-slate-500', btn: 'bg-slate-600', shadow: 'shadow-slate-500/30' };
                        }
                    };
                    const colors = getColorClasses(feature.color);

                    return (
                        <div 
                            key={feature.id}
                            onClick={() => handleCardClick(index)}
                            className="absolute w-[70%] aspect-[3/4] cursor-pointer transition-all duration-500 ease-out"
                            style={{
                                transform: `translateX(${translateX}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                                zIndex: zIndex,
                                opacity: opacity,
                            }}
                        >
                             {/* Single Face Card */}
                             <div className="absolute inset-0 bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] border border-white/10 flex flex-col items-center p-6 overflow-hidden">
                                     {/* Decorative Blobs */}
                                     <div className={`absolute top-0 right-0 w-32 h-32 ${colors.bg} opacity-5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2`}></div>
                                     <div className={`absolute bottom-0 left-0 w-24 h-24 ${colors.bg} opacity-5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2`}></div>

                                     {/* Icon */}
                                     <div className={`w-20 h-20 rounded-full ${colors.bg} bg-opacity-10 flex items-center justify-center mt-2 mb-4 transition-transform duration-500 ${isActive ? 'scale-110' : 'scale-100'}`}>
                                         <div className={`w-10 h-10 ${colors.text}`}>
                                            {React.cloneElement(feature.icon as React.ReactElement, { strokeWidth: 2 })}
                                         </div>
                                     </div>

                                     {/* Title & Sub */}
                                     <h2 className="text-2xl font-bold text-slate-800 tracking-tight text-center">{feature.title}</h2>
                                     <p className="text-[10px] font-mono font-medium tracking-[0.3em] uppercase text-slate-400 mb-4">{feature.sub}</p>
                                     
                                     {/* Description */}
                                     <p className="text-sm text-slate-500 text-center leading-relaxed mb-auto px-1 line-clamp-3">
                                        {feature.desc}
                                     </p>

                                     {/* Action Button */}
                                     <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleModeSelect(feature.mode);
                                        }}
                                        className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transform transition-all active:scale-95 flex items-center justify-center gap-2 mt-4 ${colors.btn} ${colors.shadow}`}
                                    >
                                        <span>{feature.btnText}</span>
                                    </button>
                                </div>
                        </div>
                    );
                })}
            </div>

            {/* Pagination Indicators */}
            <div className="absolute bottom-6 flex gap-2 z-20">
                {FEATURES.map((_, idx) => (
                    <button 
                        key={idx}
                        onClick={() => goToSlide(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeIndex ? 'w-8 bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'w-2 bg-white/20 hover:bg-white/40'}`}
                    />
                ))}
            </div>
        </div>
        
        {/* Footer feedback */}
        <div className="text-center pb-2 px-6">
            <button onClick={() => setShowFeedback(true)} className="text-xs text-slate-600 hover:text-cyan-400 transition-colors flex items-center justify-center gap-2 mx-auto">
                <MessageSquareIcon />
                <span>{t.feedback}</span>
            </button>
        </div>
      </div>

      <FeedbackModal isOpen={showFeedback} onClose={() => setShowFeedback(false)} lang={lang} />
    </div>
  );
}

export default App;