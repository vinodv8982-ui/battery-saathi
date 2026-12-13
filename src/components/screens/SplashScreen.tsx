import React from 'react';
import { ArrowRight } from 'lucide-react';
import { AppLogo } from '../AppLogo';

interface SplashScreenProps {
  onStart: () => void;
  onScanBle?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onStart, onScanBle }) => {
  return (
    <div className="relative flex flex-col justify-between w-full h-full min-h-0 px-6 py-6 text-white overflow-y-auto bg-gradient-to-b from-[#03261e] via-[#05372c] to-[#021813]">
      {/* Subtle radial ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top spacer */}
      <div className="pt-2 text-center">
        <span className="inline-block px-3 py-1 text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 rounded-full tracking-wider uppercase">
          बैटरी साथी • E-Rickshaw Edition
        </span>
      </div>

      {/* Central Illustration matching Image 1 */}
      <div className="flex flex-col items-center justify-center my-auto">
        <div className="relative flex items-center justify-center p-4">
          <AppLogo size="hero" showBadge={false} />
        </div>

        {/* Title & Tagline matching Image 1 */}
        <div className="mt-6 text-center space-y-1.5">
          <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-sm font-sans">
            E-Rickshaw
          </h1>
          <h2 className="text-3xl font-black text-amber-300 tracking-wide drop-shadow-md">
            Battery Monitor
          </h2>

          <p className="pt-3 text-base font-medium text-emerald-100/90 leading-relaxed max-w-[260px] mx-auto">
            अपनी बैटरी की स्थिति <br />
            <span className="font-semibold text-white">अब हमेशा आपके साथ</span>
          </p>
        </div>
      </div>

      {/* Bottom CTA Buttons */}
      <div className="w-full pt-4 pb-2 space-y-2.5">
        <button
          onClick={onStart}
          className="w-full group relative flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-black text-lg shadow-xl shadow-emerald-900/40 active:scale-[0.98] transition-all cursor-pointer border border-emerald-300/30"
        >
          <span>शुरू करें</span>
          <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
        </button>

        {onScanBle && (
          <button
            onClick={onScanBle}
            className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-emerald-200 text-xs font-bold border border-white/15 cursor-pointer transition-colors"
          >
            🔍 Bluetooth बैटरी खोजें
          </button>
        )}

        <p className="text-center text-xs text-emerald-200/60 mt-1 font-medium">
          सही चार्ज | सुरक्षित सफर
        </p>
      </div>
    </div>
  );
};
