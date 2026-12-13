import React, { useState } from 'react';
import { X, Copy, Check, ExternalLink, Smartphone, Share2, AlertCircle } from 'lucide-react';

interface AppShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppShareModal: React.FC<AppShareModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const activeUrl = (typeof window !== 'undefined' && window.location.origin && window.location.origin.includes('run.app'))
    ? window.location.origin
    : 'https://ais-pre-gufmxa4la4nkrjohifsrmm-565066809519.asia-southeast1.run.app';

  const handleCopy = (url: string = activeUrl) => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleOpenChrome = () => {
    try {
      window.location.href = `intent://${activeUrl.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
    } catch (e) {
      window.open(activeUrl, '_system');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-md flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0d4f6d] to-[#0284c7] text-white p-4.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black">
                ऐप का नया आधिकारिक लिंक
              </h2>
              <p className="text-[11px] text-sky-100">
                Battery Saathi — नवीनतम अपडेट (26+ कंपनियां)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3.5">
          {/* Important note about cached phones */}
          <div className="bg-amber-50 border border-amber-300 p-3 rounded-2xl flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-900 leading-relaxed font-medium">
              <b>कृपया ध्यान दें:</b> यदि आपके फोन में पुराना ऐप (`battery-monitor.ai.studio`) खुल रहा है, तो उसे हटाकर नीचे दिए गए <b>नये लिंक</b> को Google Chrome में खोलें व इंस्टॉल करें।
            </p>
          </div>

          {/* Official Shared Link Card */}
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl space-y-2.5">
            <div className="space-y-1">
              <span className="text-[11px] font-black text-emerald-900 uppercase tracking-wider block">
                ⚡ नया आधिकारिक लाइव लिंक:
              </span>
              <div className="p-2.5 bg-white border border-emerald-300 rounded-xl font-mono text-xs text-emerald-950 break-all select-all font-bold shadow-2xs">
                {activeUrl}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => handleCopy(activeUrl)}
                  className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'कॉपी हो गया!' : '📋 कॉपी करें'}</span>
                </button>
                <button
                  onClick={handleOpenChrome}
                  className="py-2.5 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>🌐 Chrome में खोलें</span>
                </button>
              </div>
            </div>
          </div>

          {/* Step by step install guide */}
          <div className="bg-sky-50 border border-sky-200 p-3 rounded-2xl text-xs text-sky-950 space-y-1">
            <span className="font-bold block">📲 फोन में नया ऐप जोड़ने का तरीका:</span>
            <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-sky-900">
              <li>ऊपर का लिंक कॉपी करके <b>Google Chrome</b> में खोलें।</li>
              <li>Chrome के ऊपर 3 डॉट्स (⋮) पर क्लिक करें।</li>
              <li><b>"Add to Home screen" (होम स्क्रीन पर जोड़ें)</b> दबाएँ।</li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            बंद करें (Close)
          </button>
        </div>

      </div>
    </div>
  );
};
