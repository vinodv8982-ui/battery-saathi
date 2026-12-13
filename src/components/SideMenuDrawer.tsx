import React from 'react';
import { 
  X, 
  Home, 
  Bluetooth, 
  Layers, 
  BatteryCharging, 
  History, 
  Bell, 
  Settings, 
  Terminal, 
  ChevronRight,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { ScreenId } from '../types/battery';
import { AppLogo } from './AppLogo';
import { useLanguage } from '../context/LanguageContext';

interface SideMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  onOpenDiagnostic: () => void;
  onOpenAllCompanies?: () => void;
}

export const SideMenuDrawer: React.FC<SideMenuDrawerProps> = ({
  isOpen,
  onClose,
  currentScreen,
  onSelectScreen,
  onOpenDiagnostic,
  onOpenAllCompanies,
}) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  const menuItems: { id: ScreenId; label: string; icon: any; count?: number }[] = [
    { id: 'dashboard', label: t('tab3'), icon: Home },
    { id: 'device-list', label: t('tab2'), icon: Bluetooth },
    { id: 'details', label: t('tab4'), icon: Layers },
    { id: 'charging', label: t('tab5'), icon: BatteryCharging },
    { id: 'history', label: t('tab6'), icon: History },
    { id: 'alerts', label: t('tab8'), icon: Bell, count: 2 },
    { id: 'settings', label: t('tab7'), icon: Settings },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex animate-in fade-in">
      <div className="w-80 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto">
        {/* Header with App Logo */}
        <div className="p-5 bg-gradient-to-br from-[#0a3a2f] via-[#0d4f6d] to-[#03261e] text-white">
          <div className="flex items-center justify-between mb-3">
            <AppLogo size="sm" showBadge={false} />
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/10 text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <h2 className="text-lg font-black text-white">Battery Saathi</h2>
          <p className="text-xs text-emerald-300 font-medium">{t('tagline')}</p>
        </div>

        {/* Menu Items */}
        <div className="p-3 space-y-1 flex-1 overflow-y-auto">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectScreen(item.id);
                  onClose();
                }}
                className={`w-full px-3.5 py-3 rounded-2xl flex items-center justify-between transition-colors font-bold text-sm ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-2">
                  {item.count && (
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-black">
                      {item.count}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>
            );
          })}

          <div className="pt-3 border-t border-slate-100 mt-2 space-y-2">
            {/* All Companies Modal Trigger */}
            <button
              onClick={() => {
                onClose();
                if (onOpenAllCompanies) {
                  onOpenAllCompanies();
                } else {
                  onSelectScreen('device-list');
                }
              }}
              className="w-full px-3.5 py-3 rounded-2xl flex items-center justify-between bg-sky-50 hover:bg-sky-100 text-sky-900 transition-colors font-bold text-sm border border-sky-200 shadow-2xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <span>सभी बैटरी कंपनियां (26+)</span>
              </div>
              <span className="text-[10px] font-black uppercase text-sky-700 bg-white px-2 py-0.5 rounded-full border border-sky-200">
                ब्रांड्स
              </span>
            </button>

            {/* Direct Diagnostic Tool Button */}
            <button
              onClick={() => {
                onClose();
                onOpenDiagnostic();
              }}
              className="w-full px-3.5 py-3 rounded-2xl flex items-center gap-3 bg-slate-900 text-white hover:bg-slate-800 transition-colors font-bold text-sm shadow-md"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Terminal className="w-4 h-4" />
              </div>
              <span>BMS Raw HEX Debugger</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 text-center text-xs text-slate-500 font-medium bg-slate-50">
          ई-रिक्शा लिथियम बैटरी मॉनिटर • v2.4
        </div>
      </div>

      {/* Outside click area */}
      <div className="flex-1" onClick={onClose} />
    </div>
  );
};
