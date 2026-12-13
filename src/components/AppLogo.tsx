import React from 'react';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showBadge?: boolean;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  showBadge = true,
  className = '',
}) => {
  // Dimensions
  const dimMap = {
    sm: { w: 44, h: 44, rounded: 'rounded-xl', shadow: 'shadow-md' },
    md: { w: 68, h: 68, rounded: 'rounded-2xl', shadow: 'shadow-lg' },
    lg: { w: 120, h: 120, rounded: 'rounded-3xl', shadow: 'shadow-2xl' },
    hero: { w: 220, h: 220, rounded: 'rounded-[36px]', shadow: 'shadow-2xl' },
  };

  const dim = dimMap[size];

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      <div
        className={`relative flex items-center justify-center overflow-hidden border border-emerald-400/40 transition-transform duration-300 hover:scale-105 ${dim.rounded} ${dim.shadow}`}
        style={{
          width: dim.w,
          height: dim.h,
          boxShadow: '0 14px 34px -6px rgba(16, 185, 129, 0.35), inset 0 1px 2px rgba(255, 255, 255, 0.3)',
        }}
      >
        <img
          src="/icon.svg"
          alt="Battery Saathi — Lithium Battery Monitor Logo"
          className="w-full h-full object-contain p-1"
        />
      </div>

      {showBadge && (
        <div className="mt-2 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900/90 border border-emerald-500/30 rounded-full shadow-lg">
            <span className="font-extrabold text-white tracking-wide text-xs">
              Lithium <span className="text-emerald-400">Battery</span> Monitor
            </span>
          </div>
          <p className="text-[11px] font-medium text-emerald-400/90 tracking-wider mt-1">
            सही चार्ज | सुरक्षित सफर
          </p>
        </div>
      )}
    </div>
  );
};
