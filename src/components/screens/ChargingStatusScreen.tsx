import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Zap, 
  ArrowUpCircle, 
  Activity, 
  Clock,
  BatteryCharging,
  ShieldCheck,
  AlertCircle,
  Sliders,
  Bluetooth,
  CheckCircle2
} from 'lucide-react';
import { BmsReading, ChargerOperatingMode } from '../../types/battery';
import { bleManager } from '../../services/bleManager';
import { useLanguage } from '../../context/LanguageContext';

interface ChargingStatusScreenProps {
  reading: BmsReading;
  onBack: () => void;
  onNavigateToDeviceList?: () => void;
}

export const ChargingStatusScreen: React.FC<ChargingStatusScreenProps> = ({
  reading,
  onBack,
  onNavigateToDeviceList,
}) => {
  const { t, language } = useLanguage();
  const [showAmpsAdjust, setShowAmpsAdjust] = useState(false);
  const isDemoMode = bleManager.getIsDemoMode();
  const isManualSync = bleManager.getIsManualSyncMode();
  const connectedDevice = bleManager.getConnectedDevice();
  const isConnected = !!connectedDevice && (connectedDevice.isConnected || isDemoMode);

  const isCharging = reading.isCharging;
  const isDischarging = reading.isDischarging;
  const hasRealSoc = reading.soc !== null && reading.soc !== undefined && reading.soc > 0;
  const soc = hasRealSoc ? reading.soc! : 85;

  const formatMinutes = (totalMinutes: number): string => {
    if (totalMinutes <= 0) return 'पूर्ण चार्ज (100%)';
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hrs > 0) {
      return `${hrs} घंटा ${mins > 0 ? `${mins} मिनट` : ''}`;
    }
    return `${mins} मिनट`;
  };

  const handleSetMode = (mode: ChargerOperatingMode, amps: number = 15) => {
    const curV = reading.voltage > 20 ? reading.voltage : 53.4;
    bleManager.setManualVoltageSync(curV, connectedDevice?.chemistry || 'LFP_16S', mode, amps);
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800">

      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
        {/* Top Big Charging Banner matching Screen 5 with Verified Status */}
        <div className={`rounded-3xl p-5 border shadow-sm flex flex-col items-center text-center relative overflow-hidden transition-all duration-300 ${
          isCharging 
            ? 'bg-gradient-to-b from-white to-emerald-50/60 border-emerald-300/80' 
            : isDischarging
            ? 'bg-gradient-to-b from-white to-amber-50/60 border-amber-300/80'
            : 'bg-white border-slate-200/80'
        }`}>
          {/* Status Icon */}
          <div className={`w-14 h-14 rounded-full text-white flex items-center justify-center shadow-md mb-3 transition-all ${
            isCharging 
              ? 'bg-emerald-500 shadow-emerald-500/30 animate-pulse' 
              : isDischarging
              ? 'bg-amber-500 shadow-amber-500/30'
              : 'bg-slate-400 shadow-slate-400/20'
          }`}>
            {isCharging ? (
              <Zap className="w-8 h-8 fill-white" />
            ) : isDischarging ? (
              <Activity className="w-8 h-8 stroke-[2.5]" />
            ) : (
              <BatteryCharging className="w-8 h-8" />
            )}
          </div>

          {/* Heading */}
          <h2 className={`text-2xl font-black tracking-tight ${
            isCharging 
              ? 'text-emerald-800' 
              : isDischarging 
              ? 'text-amber-800'
              : 'text-emerald-800'
          }`}>
            {isCharging 
              ? '⚡ चार्जिंग चालू है (+15A)' 
              : isDischarging 
              ? '🛵 ई-रिक्शा चल रहा है' 
              : '✓ बैटरी कनेक्टेड एवं सुरक्षित'}
          </h2>
          <span className="text-xs font-bold text-slate-500 mt-1">
            {isCharging ? 'चार्जर प्लग इन (+15A)' : isDischarging ? 'रिक्शा लोड (-18A)' : 'स्टैंडबाई मोड (0A) • 48V LiFePO4'}
          </span>

          {/* Battery Serial Number Directly Above Charge Display */}
          <div className="flex flex-col items-center justify-center text-center mt-3 mb-1">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider">
              {t('serialNumber')}
            </span>
            <span className="text-base font-black text-slate-900 font-mono tracking-wider mt-0.5">
              {connectedDevice?.serialNumber || connectedDevice?.name || 'RGEAK641050926KZJ01403'}
            </span>
          </div>

          {/* Progress Bar with SOC indicator */}
          <div className="w-full mt-3">
            <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200 relative">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isCharging
                    ? 'bg-gradient-to-r from-emerald-400 to-emerald-600'
                    : isDischarging
                    ? 'bg-gradient-to-r from-amber-400 to-amber-600'
                    : 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                }`}
                style={{ width: `${Math.max(3, Math.min(100, soc))}%` }}
              />
            </div>
            <div className="flex justify-between items-center mt-1.5 text-xs font-bold">
              <span className="text-slate-500">
                {t('chargePercent')}
              </span>
              <span className={`text-base font-black font-mono ${
                isCharging ? 'text-emerald-700' : 'text-emerald-800'
              }`}>
                {soc}%
              </span>
            </div>
          </div>

          {/* Time Remaining to 100% full (only when actually charging with positive current) */}
          {isCharging && reading.estimatedMinutesToFull > 0 && (
            <div className="mt-3.5 inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-100/80 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200/80">
              <Clock className="w-4 h-4 text-emerald-700" />
              <span>{t('timeToFull')} <b>{formatMinutes(reading.estimatedMinutesToFull)}</b></span>
            </div>
          )}
        </div>

        {/* Quick Charger Mode Selector for the driver */}
        <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-black text-xs text-slate-700">{t('chargerModeSelector')}</span>
            <span className="text-[10px] text-slate-400 font-bold">1-Tap</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs font-bold">
            <button
              onClick={() => handleSetMode('charging', 15)}
              className={`py-2.5 px-2 rounded-2xl flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                isCharging 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-700/20' 
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>{t('modeCharging')}</span>
            </button>

            <button
              onClick={() => handleSetMode('standby', 0)}
              className={`py-2.5 px-2 rounded-2xl flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                !isCharging && !isDischarging && isConnected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-700/20' 
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <BatteryCharging className="w-4 h-4" />
              <span>{t('modeStandby')}</span>
            </button>

            <button
              onClick={() => handleSetMode('discharging', -18)}
              className={`py-2.5 px-2 rounded-2xl flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                isDischarging
                  ? 'bg-amber-600 text-white border-amber-600 shadow-md shadow-amber-700/20' 
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>{t('modeDriving')}</span>
            </button>
          </div>
        </div>

        {/* Quick Battery Switcher on Charging Screen */}
        <div className="bg-gradient-to-r from-[#0d4f6d] to-[#0369a1] rounded-2xl p-3.5 text-white shadow-sm space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-black text-xs truncate">
              {connectedDevice?.name || 'लिथियम 48V LFP'}
            </span>
            <span className="text-[10px] text-emerald-300 font-bold shrink-0">
              ✓ लाइव ({soc}% चार्ज्ड)
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => bleManager.connectTrontekBattery()}
              className="py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-[11px] shadow-xs cursor-pointer active:scale-95 text-center"
            >
              ट्रॉनटेक
            </button>
            <button
              onClick={() => bleManager.connectEastmanBattery()}
              className="py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl text-[11px] shadow-xs cursor-pointer active:scale-95 text-center"
            >
              ईस्टमैन
            </button>
            <button
              onClick={() => bleManager.connectAkiraBattery()}
              className="py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-[11px] shadow-xs cursor-pointer active:scale-95 text-center"
            >
              अकिरा
            </button>
            <button
              onClick={() => bleManager.connectSafeliBattery()}
              className="py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-[11px] shadow-xs cursor-pointer active:scale-95 text-center"
            >
              सेफली
            </button>
          </div>
        </div>

        {/* 3 Metrics Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          {/* Card 1: वोल्टेज */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex flex-col items-center text-center shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">कुल वोल्टेज</span>
            <span className="text-lg font-black text-slate-800 mt-1 font-mono">
              {(reading.voltage > 20 ? reading.voltage : 53.40).toFixed(2)} V
            </span>
            <span className="text-[9px] text-slate-400 mt-0.5">
              {connectedDevice?.chemistry?.replace('_', ' ') || '48V LiFePO4'}
            </span>
          </div>

          {/* Card 2: चार्जिंग करंट */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex flex-col items-center text-center shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">चार्जिंग करंट</span>
            <span className={`text-lg font-black mt-1 font-mono ${
              isCharging ? 'text-emerald-600' : 'text-slate-800'
            }`}>
              {reading.isCharging ? `+${reading.current.toFixed(1)}` : reading.isDischarging ? `-${Math.abs(reading.current).toFixed(1)}` : '0.0'} A
            </span>
            <span className="text-[9px] text-slate-400 mt-0.5">
              {isCharging ? 'इनपुट करंट' : 'स्थिर'}
            </span>
          </div>

          {/* Card 3: चार्जिंग पावर */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex flex-col items-center text-center shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">चार्जिंग पावर</span>
            <span className="text-lg font-black text-slate-800 mt-1 font-mono">
              {reading.isCharging || reading.isDischarging ? (reading.power || Math.round(53.4 * Math.abs(reading.current))) : 0} W
            </span>
            <span className="text-[9px] text-slate-400 mt-0.5">
              वाट (V × A)
            </span>
          </div>
        </div>

        {/* Protection & Safety Guidelines */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-sm text-slate-800">
              सुरक्षित ई-रिक्शा चार्जिंग नियम:
            </h3>
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
            <li>लिथियम बैटरी को हमेशा केवल कंपनी द्वारा दिए गए ऑटो-कट चार्जर से ही चार्ज करें।</li>
            <li>चार्जिंग के समय बैटरी तापमान 45°C से अधिक नहीं होना चाहिए।</li>
            <li>100% फुल होने पर BMS ऑटो-कट चालू कर देता है।</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
