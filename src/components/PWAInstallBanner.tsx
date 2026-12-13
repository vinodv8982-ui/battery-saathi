import React, { useState } from 'react';
import { Download, Smartphone, Check, X, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  return (
    <>
      {/* Top Banner on Mobile */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white px-4 py-2.5 shadow-md flex items-center justify-between gap-3 text-xs z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-extrabold block text-sm leading-tight">
              मोबाइल में इंस्टॉल करें
            </span>
            <span className="text-[11px] text-white/90">
              बिना ब्राउज़र के सीधे होमस्क्रीन से खोलें
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isInstallable ? (
            <button
              onClick={install}
              className="px-3 py-1.5 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>इंस्टॉल करें</span>
            </button>
          ) : (
            <button
              onClick={() => setShowGuide(true)}
              className="px-3 py-1.5 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>इंस्टॉल विधि</span>
            </button>
          )}

          <button
            onClick={() => setDismissed(true)}
            className="p-1 rounded-lg hover:bg-white/10 text-white/80"
            title="बंद करें"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Guide Dialog if browser needs 3-dot menu or iOS */}
      {showGuide && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-5 w-full max-w-sm text-slate-800 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2.5">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-base text-slate-900">
                  फोन में ऐप कैसे जोड़ें
                </h3>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-900 block mb-1">
                  Android Chrome के लिए:
                </span>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Chrome के ऊपर दाएँ कोने में <strong>3 बिंदु (⋮)</strong> पर टैप करें।</li>
                  <li>सूची में <strong>"Add to Home screen"</strong> या <strong>"Install app"</strong> चुनें।</li>
                  <li><strong>"Add" / "Install"</strong> पर टैप करें। ऐप आपके फोन में ऐप की तरह आ जाएगा!</li>
                </ol>
              </div>

              {isIOS && (
                <div className="p-3 bg-sky-50 rounded-xl border border-sky-200">
                  <span className="font-bold text-sky-900 block mb-1">
                    iPhone / Safari के लिए:
                  </span>
                  <ol className="list-decimal pl-4 space-y-1">
                    <li>नीचे <strong>Share (⎋)</strong> बटन दबाएँ।</li>
                    <li>नीचे स्क्रॉल करके <strong>"Add to Home Screen"</strong> चुनें।</li>
                  </ol>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs"
            >
              समझ गया (Close)
            </button>
          </div>
        </div>
      )}
    </>
  );
};
