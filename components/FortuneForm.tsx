import React, { useState } from 'react';
import { UserContext, Language } from '../types';
import { UserIcon, MapPinIcon } from './Icons';
import { getT } from '../translations';

interface FortuneFormProps {
  onSubmit: (data: UserContext) => void;
  onCancel: () => void;
  lang: Language;
}

const FortuneForm: React.FC<FortuneFormProps> = ({ onSubmit, onCancel, lang }) => {
  const [birthDate, setBirthDate] = useState('');
  const [location, setLocation] = useState('');
  const [loadingLoc, setLoadingLoc] = useState(false);
  const t = getT(lang);

  const handleLocate = () => {
    setLoadingLoc(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setLocation(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
          setLoadingLoc(false);
        },
        (error) => {
          console.error(error);
          setLoadingLoc(false);
          alert(lang === 'zh' ? "无法获取当前位置，请手动输入。" : "Cannot get location, please enter manually.");
        }
      );
    } else {
      setLoadingLoc(false);
      alert(lang === 'zh' ? "浏览器不支持地理位置功能。" : "Geolocation not supported.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ birthDate, location });
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 p-6 pt-20">
      <h2 className="text-3xl font-serif text-amber-100 mb-2">{t.formTitle}</h2>
      <p className="text-slate-400 mb-8">{t.formDesc}</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-amber-200/80 mb-2 text-sm uppercase tracking-wider font-semibold">{t.formDate}</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
               <UserIcon />
            </div>
            <input 
              type="date" 
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full bg-slate-800 text-white border border-slate-700 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-amber-200/80 mb-2 text-sm uppercase tracking-wider font-semibold">{t.formLoc}</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <MapPinIcon />
                </div>
                <input 
                type="text" 
                placeholder={t.formLocPlaceholder}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-slate-800 text-white border border-slate-700 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                />
            </div>
            <button 
                type="button"
                onClick={handleLocate}
                disabled={loadingLoc}
                className="bg-slate-800 border border-slate-700 text-amber-500 p-3 rounded-xl hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
                {loadingLoc ? '...' : <MapPinIcon />}
            </button>
          </div>
        </div>

        <div className="pt-8 flex gap-4">
            <button 
                type="button" 
                onClick={onCancel}
                className="flex-1 py-4 rounded-xl font-semibold text-slate-400 hover:text-white transition-colors"
            >
                {t.formCancel}
            </button>
            <button 
                type="submit"
                className="flex-1 bg-gradient-to-r from-amber-600 to-red-600 py-4 rounded-xl font-bold text-white shadow-lg shadow-amber-900/20 hover:shadow-amber-900/40 transform transition-all active:scale-95"
            >
                {t.formSubmit}
            </button>
        </div>
      </form>
    </div>
  );
};

export default FortuneForm;
