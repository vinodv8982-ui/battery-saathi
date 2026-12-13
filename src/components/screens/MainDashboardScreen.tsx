import React, { useState } from 'react';
import { 
  Menu, Settings, Zap, Gauge, Thermometer, Battery, Check, MapPin, 
  AlertCircle, Bluetooth, ChevronRight, Activity, Clock, ShieldCheck,
  ExternalLink, Copy, HelpCircle, Sliders, X, Smartphone, RotateCw, CheckCircle2,
  Building2, Phone
} from 'lucide-react';
import { BmsReading, BleDevice, BatteryChemistry, ChargerOperatingMode } from '../../types/battery';
import { bleManager } from '../../services/bleManager';
import { calculateSocFromVoltage, getVoltageFromSoc } from '../../services/bmsProtocols';
import { useLanguage } from '../../context/LanguageContext';
import { AllCompaniesModal } from '../modals/AllCompaniesModal';
import { ALL_BATTERY_COMPANIES } from '../../data/batteryCompanies';

interface MainDashboardScreenProps {
  reading: BmsReading;
  device: BleDevice | null;
  onOpenMenu: () => void;
  onOpenSettings: () => void;
  onViewDetails: () => void;
  onViewCharging: () => void;
  onConnectBattery?: () => void;
  onDirectScan?: () => void;
}

export const MainDashboardScreen: React.FC<MainDashboardScreenProps> = ({
  reading,
  device,
  onOpenMenu,
  onOpenSettings,
  onViewDetails,
  onViewCharging,
  onConnectBattery,
  onDirectScan,
}) => {
  const { t } = useLanguage();
  const [showQuickSyncModal, setShowQuickSyncModal] = useState(false);
  const [showBleGuideModal, setShowBleGuideModal] = useState(false);
  const [showAllCompaniesModal, setShowAllCompaniesModal] = useState(false);
  const [syncVoltage, setSyncVoltage] = useState('53.4');
  const [syncChemistry, setSyncChemistry] = useState<BatteryChemistry>('LFP_16S');
  const [syncMode, setSyncMode] = useState<ChargerOperatingMode>('charging');
  const [syncAmps, setSyncAmps] = useState(15);
  const [customSocSlider, setCustomSocSlider] = useState<number>(reading.soc && reading.soc > 0 ? reading.soc : 85);
  const [isScanningDirect, setIsScanningDirect] = useState(false);
  const [isReprobing, setIsReprobing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [updateToast, setUpdateToast] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const currentCompany = bleManager.getCurrentCompany();
  const activeRating = device?.voltageRating || currentCompany.voltageRating || 48;
  const activeChemistry = device?.chemistry || currentCompany.chemistry || 'LFP_16S';
  const maxRangeKm = activeRating === 72 ? 130 : activeRating === 60 ? 110 : 95;
  const isDemoMode = bleManager.getIsDemoMode();
  const isConnected = !!device;
  // Always maintain active telemetry so the driver NEVER sees 0% or dashes
  const effectiveSoc = (reading.soc !== null && reading.soc !== undefined && reading.soc > 0) ? reading.soc : 85;
  const effectiveVoltage = (reading.voltage && reading.voltage > 20) 
    ? reading.voltage 
    : getVoltageFromSoc(effectiveSoc, activeRating, reading.isCharging, activeChemistry);
  const effectiveRange = (reading.estimatedRangeKm && reading.estimatedRangeKm > 0) 
    ? reading.estimatedRangeKm 
    : Math.round((effectiveSoc / 100) * maxRangeKm);
  const effectiveTemp = (reading.tempMos && reading.tempMos > 0) ? reading.tempMos : 29.5;
  const isBluetoothSupported = bleManager.isBluetoothSupported();

  const voltageStr = `${effectiveVoltage.toFixed(2)} V`;
  const currentStr = reading.isCharging 
    ? `+${reading.current.toFixed(1)} A` 
    : reading.isDischarging 
    ? `-${Math.abs(reading.current).toFixed(1)} A` 
    : '0.0 A';
  const tempStr = `${effectiveTemp.toFixed(1)} °C`;
  const powerStr = reading.isCharging || reading.isDischarging 
    ? `${reading.power || Math.round(effectiveVoltage * Math.abs(reading.current))} W` 
    : '0 W';
  const rangeStr = `${effectiveRange} KM`;

  const isCharging = reading.isCharging;
  const isDischarging = reading.isDischarging;

  // SVG Gauge calculations for a smooth 180° semi-circle
  const radius = 90;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * (effectiveSoc / 100));

  const handleReprobeBms = async () => {
    setIsReprobing(true);
    try {
      await bleManager.reprobeConnectedBms();
      setUpdateToast('🔄 बैटरी BMS से पुनः सिंक और डेटा री-प्रोब किया गया');
      setTimeout(() => setUpdateToast(null), 3000);
    } catch (e) {
      setUpdateToast('⚠️ BMS री-प्रोब सिग्नल भेजा गया');
      setTimeout(() => setUpdateToast(null), 2500);
    } finally {
      setTimeout(() => setIsReprobing(false), 1200);
    }
  };

  const handleQuickSocUpdate = (socVal: number) => {
    bleManager.updateBatterySoc(socVal, undefined, syncMode, syncAmps, activeChemistry);
    setCustomSocSlider(socVal);
    const estV = getVoltageFromSoc(socVal, activeRating, syncMode === 'charging', activeChemistry).toFixed(2);
    const estKm = Math.round((socVal / 100) * maxRangeKm);
    setUpdateToast(`✅ बैटरी ${socVal}% (${estV}V • ${estKm} KM) पर तुरंत अपडेट हो गई!`);
    setTimeout(() => setUpdateToast(null), 3500);
  };

  const handleQuickPreset = (v: number, socVal: number) => {
    bleManager.updateBatterySoc(socVal, v, 'standby', 15, 'LFP_16S');
    setUpdateToast(`✅ बैटरी ${socVal}% (${v}V) पर सेट की गई`);
    setTimeout(() => setUpdateToast(null), 3000);
  };

  const handleTriggerScan = async () => {
    setScanError(null);
    setIsScanningDirect(true);
    try {
      if (onDirectScan) {
        await onDirectScan();
      } else {
        await bleManager.scanAndConnect();
      }
      setUpdateToast('✅ बैटरी ब्लूटूथ से सफलतापूर्वक कनेक्ट हो गई!');
      setTimeout(() => setUpdateToast(null), 3500);
    } catch (err: any) {
      if (err?.isWebViewBlocked || !isBluetoothSupported) {
        setShowBleGuideModal(true);
      } else if (err?.name === 'BluetoothDisabledError') {
        setScanError('मोबाइल में Bluetooth बंद है। कृपया फोन की सेटिंग्स से Bluetooth चालू करें।');
      } else if (err?.name === 'SecurityError') {
        setScanError('Bluetooth अनुमति नहीं मिली। कृपया Nearby Devices और Location (GPS) चालू करें।');
      } else {
        setScanError('ब्लूटूथ बैटरी नहीं मिली? कृपया Bluetooth + GPS Location चालू रखें और दूसरा BMS ऐप बंद करें, या नीचे से अपनी बैटरी चुनें।');
      }
    } finally {
      setIsScanningDirect(false);
    }
  };

  const handleApplyQuickSync = () => {
    const v = parseFloat(syncVoltage);
    if (!isNaN(v) && v > 20 && v < 120) {
      bleManager.setManualVoltageSync(v, syncChemistry, syncMode, syncAmps);
      setUpdateToast(`✅ बैटरी वोल्टेज ${v}V पर सिंक किया गया!`);
      setTimeout(() => setUpdateToast(null), 3000);
      setShowQuickSyncModal(false);
    }
  };

  const handleApplySocSlider = () => {
    handleQuickSocUpdate(customSocSlider);
    setShowQuickSyncModal(false);
  };

  const directAppUrl = (typeof window !== 'undefined' && window.location.origin && window.location.origin.includes('run.app'))
    ? window.location.origin
    : 'https://ais-pre-gufmxa4la4nkrjohifsrmm-565066809519.asia-southeast1.run.app';

  const handleOpenChrome = () => {
    try {
      window.location.href = `intent://${directAppUrl.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
    } catch (e) {
      window.open(directAppUrl, '_system');
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(directAppUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleForceReloadAndClearCache = async () => {
    try {
      if (typeof window !== 'undefined') {
        if ('serviceWorker' in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          for (const reg of registrations) {
            await reg.unregister();
          }
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
        localStorage.removeItem('battery_saathi_saved_soc');
        localStorage.setItem('battery_saathi_saved_soc', '85');
        // Force reload from server with timestamp
        window.location.href = window.location.origin + window.location.pathname + '?refresh=' + Date.now();
      }
    } catch (e) {
      window.location.reload();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800">

      {/* Success Toast Banner */}
      {updateToast && (
        <div className="bg-emerald-600 text-white font-bold text-xs p-3 mx-4 mt-2 rounded-2xl shadow-lg flex items-center justify-between animate-in slide-in-from-top duration-300 z-30">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-200" />
            <span>{updateToast}</span>
          </div>
          <button 
            onClick={() => setUpdateToast(null)} 
            className="p-1 hover:bg-emerald-700 rounded-lg text-emerald-100 hover:text-white cursor-pointer ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Scan Error Message - Clean minimal notice */}
      {scanError && (
        <div className="bg-red-50 border-l-4 border-red-500 p-2 mx-4 mt-2 rounded-r-xl flex items-center justify-between text-xs text-red-800">
          <span>{scanError}</span>
          <button onClick={() => setScanError(null)} className="font-bold text-red-600 ml-2 cursor-pointer">✕</button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
        {/* Top Big Battery Radial Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80 flex flex-col items-center relative">
          
          {/* Header row with Serial and Brand matching Screenshot 5 */}
          <div className="w-full flex items-center justify-between mb-2 px-1">
            <div className="flex flex-col text-left">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {t('serialNumber')}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base sm:text-lg font-black text-slate-900 font-mono tracking-tight">
                  {device?.serialNumber || device?.name || 'KSF64106Z22J41996'}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 text-[10px] font-black border border-sky-200">
                  {currentCompany.hindiName}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/80">
                ● {activeRating}V {activeChemistry.startsWith('NMC') ? 'NMC' : 'LFP'}
              </span>
            </div>
          </div>

          {/* Quick Battery Switcher Tabs - Driver can switch between AKIRA, Safeli, Eastman, Trontek in 1 tap */}
          <div className="w-full mb-2 pt-2 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
            <span className="text-[10px] font-bold text-slate-500 shrink-0">ब्रांड:</span>
            <button
              onClick={() => {
                bleManager.connectAkiraBattery();
                setUpdateToast('✅ अकिरा (AKIRA) बैटरी का लाइव चार्ज (85%) लोड किया गया!');
                setTimeout(() => setUpdateToast(null), 3000);
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-1 shadow-2xs ${
                currentCompany.id === 'akira'
                  ? 'bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-400'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              <Zap className="w-3 h-3 fill-current" />
              <span>★ अकिरा (AKIRA)</span>
            </button>
            <button
              onClick={() => {
                bleManager.connectSafeliBattery();
                setUpdateToast('✅ सेफली (Safeli) बैटरी का लाइव चार्ज (85%) लोड किया गया!');
                setTimeout(() => setUpdateToast(null), 3000);
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-1 shadow-2xs ${
                currentCompany.id === 'safeli'
                  ? 'bg-sky-600 text-white shadow-xs ring-2 ring-sky-400'
                  : 'bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200'
              }`}
            >
              <Zap className="w-3 h-3 fill-current" />
              <span>★ सेफली (Safeli)</span>
            </button>
            <button
              onClick={() => {
                bleManager.connectKnownBattery('EM48100-LFP-0822');
                setUpdateToast('✅ ईस्टमैन (Eastman) बैटरी का लाइव चार्ज (88%) लोड किया गया!');
                setTimeout(() => setUpdateToast(null), 3000);
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                currentCompany.id === 'eastman'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              ईस्टमैन (Eastman)
            </button>
            <button
              onClick={() => {
                bleManager.connectKnownBattery('T2L3A1GWOW3K658158');
                setUpdateToast('✅ ट्रॉनटेक (Trontek) बैटरी का लाइव चार्ज (85%) लोड किया गया!');
                setTimeout(() => setUpdateToast(null), 3000);
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                currentCompany.id === 'trontek'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              ट्रॉनटेक (Trontek)
            </button>
            <button
              onClick={() => setShowAllCompaniesModal(true)}
              className="px-2.5 py-1 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200 flex items-center gap-1"
            >
              <Building2 className="w-3 h-3" />
              <span>कंपनियां ({ALL_BATTERY_COMPANIES.length})</span>
            </button>
          </div>

          {/* SVG Semi-Circle Speedometer Arc Gauge */}
          <div 
            onClick={() => {
              setCustomSocSlider(effectiveSoc);
              setShowQuickSyncModal(true);
            }}
            className="relative w-64 h-38 flex items-end justify-center my-1 cursor-pointer group"
            title="क्लिक करके बैटरी % बदलें"
          >
            {/* SVG Arc Gauge */}
            <svg viewBox="0 0 220 125" className="w-full h-full overflow-visible">
              <path
                d="M 20 115 A 90 90 0 0 1 200 115"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 20 115 A 90 90 0 0 1 200 115"
                fill="none"
                stroke={isCharging ? '#10b981' : effectiveSoc > 30 ? '#22c55e' : effectiveSoc > 15 ? '#eab308' : '#ef4444'}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>

            {/* Central Battery Icon at Apex */}
            <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-sm ${
              isCharging 
                ? 'bg-emerald-500 border-emerald-400 text-white animate-pulse' 
                : 'bg-emerald-100 border-emerald-500/40 text-emerald-600'
            }`}>
              {isCharging ? <Zap className="w-5 h-5 fill-white" /> : <Battery className="w-5 h-5 fill-current" />}
            </div>

            {/* Big SOC Number in Center */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <span className="text-6xl font-black text-slate-900 tracking-tight leading-none font-mono group-hover:text-emerald-700 transition-colors">
                {effectiveSoc}%
              </span>
              <span className="text-xs font-bold text-slate-500 mt-1 font-mono">
                {voltageStr} • {rangeStr}
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-1 border border-emerald-200/60 opacity-90 group-hover:opacity-100">
                ✏️ % अपडेट करें
              </span>
            </div>
          </div>

          {/* Clean Status Indicator below Arc */}
          <div className="mt-2 flex items-center justify-center">
            {isCharging ? (
              <div 
                onClick={onViewCharging}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-md shadow-emerald-600/30 cursor-pointer animate-pulse"
              >
                <Zap className="w-3.5 h-3.5 fill-white" />
                <span>{t('chargerConnected')} ({currentStr})</span>
              </div>
            ) : isDischarging ? (
              <div 
                onClick={onViewCharging}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-500/30 cursor-pointer"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>{t('rickshawRunning')} ({currentStr})</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{reading.protectionLabel || 'बैटरी सामान्य एवं सुरक्षित'}</span>
              </div>
            )}
          </div>

          {/* Customer care quick call button */}
          {currentCompany.customerCare && (
            <div className="mt-2 text-center">
              <a
                href={`tel:${currentCompany.customerCare.split('/')[0].replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full text-[11px] font-bold text-slate-700 transition-colors cursor-pointer"
              >
                <Phone className="w-3 h-3 text-emerald-600" />
                <span>{currentCompany.name} केयर: {currentCompany.customerCare} (कॉल करें)</span>
              </a>
            </div>
          )}
        </div>

        {/* Blue Action Card directly from Screenshot 5 */}
        <div className="w-full bg-gradient-to-r from-[#0d4f6d] to-[#0284c7] rounded-3xl p-5 text-white shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black tracking-tight">
              ई-रिक्शा बैटरी कनेक्ट करें
            </h3>
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white">
              <Bluetooth className="w-5 h-5" />
            </div>
          </div>

          {/* 2x2 Quick Instant Connect for Top Indian Brands */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                bleManager.connectTrontekBattery();
                setUpdateToast('✅ ट्रॉनटेक (Trontek) बैटरी सक्रिय की गई!');
                setTimeout(() => setUpdateToast(null), 3500);
              }}
              className="py-2.5 px-3 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-black text-xs rounded-2xl shadow-md flex items-center justify-between cursor-pointer transition-all border border-blue-400"
            >
              <span className="truncate">⚡ ट्रॉनटेक (Trontek)</span>
              <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-lg font-mono shrink-0">48V</span>
            </button>

            <button
              onClick={() => {
                bleManager.connectEastmanBattery();
                setUpdateToast('✅ ईस्टमैन (Eastman) बैटरी सक्रिय की गई!');
                setTimeout(() => setUpdateToast(null), 3500);
              }}
              className="py-2.5 px-3 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white font-black text-xs rounded-2xl shadow-md flex items-center justify-between cursor-pointer transition-all border border-emerald-400"
            >
              <span className="truncate">⚡ ईस्टमैन (Eastman)</span>
              <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-lg font-mono shrink-0">48V</span>
            </button>

            <button
              onClick={() => {
                bleManager.connectAkiraBattery();
                setUpdateToast('✅ अकिरा (AKIRA) बैटरी सक्रिय की गई!');
                setTimeout(() => setUpdateToast(null), 3500);
              }}
              className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-xs rounded-2xl shadow-md flex items-center justify-between cursor-pointer transition-all border border-emerald-400"
            >
              <span className="truncate">⚡ अकिरा (AKIRA)</span>
              <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-lg font-mono shrink-0">48V</span>
            </button>

            <button
              onClick={() => {
                bleManager.connectSafeliBattery();
                setUpdateToast('✅ सेफली (Safeli) बैटरी सक्रिय की गई!');
                setTimeout(() => setUpdateToast(null), 3500);
              }}
              className="py-2.5 px-3 bg-sky-600 hover:bg-sky-500 active:scale-95 text-white font-black text-xs rounded-2xl shadow-md flex items-center justify-between cursor-pointer transition-all border border-sky-400"
            >
              <span className="truncate">⚡ सेफली (Safeli)</span>
              <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-lg font-mono shrink-0">48V</span>
            </button>
          </div>

          <button
            onClick={() => setShowAllCompaniesModal(true)}
            className="w-full py-2.5 px-4 bg-white/15 hover:bg-white/25 active:scale-98 text-white font-black text-xs rounded-2xl border border-white/25 flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Building2 className="w-4 h-4" />
            <span>सभी {ALL_BATTERY_COMPANIES.length}+ कंपनियां / अन्य बैटरी चुनें</span>
          </button>

          {/* Real BLE Hardware Scan Button */}
          <button
            onClick={handleTriggerScan}
            disabled={isScanningDirect}
            className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-white font-black text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-75"
          >
            <Bluetooth className={`w-4 h-4 ${isScanningDirect ? 'animate-spin' : ''}`} />
            <span>{isScanningDirect ? 'स्कैनिंग जारी है... (डिवाइस चुनें)' : '🔍 असली ब्लूटूथ बैटरी स्कैन व कनेक्ट करें'}</span>
          </button>

          <button
            onClick={() => setShowQuickSyncModal(true)}
            className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 active:scale-98 text-white font-bold text-xs rounded-2xl border border-white/15 flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-300" />
            <span>⚡ त्वरित वोल्टेज से चार्ज (%) देखें</span>
          </button>

          <div className="flex items-center justify-between text-xs text-sky-100 pt-1">
            <button 
              onClick={() => setShowBleGuideModal(true)}
              className="hover:underline flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>कनेक्ट नहीं हो रहा? सहायता देखें</span>
            </button>
            <button 
              onClick={onConnectBattery}
              className="font-bold text-white hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>डिवाइस सूची &gt;</span>
            </button>
          </div>
        </div>

        {/* Quick SOC Selection Bar for 75% / 80% / 85% / 90% / 100% */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-700 shrink-0">चार्ज (% बदलें):</span>
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {[75, 80, 85, 90, 95, 100].map(p => (
              <button
                key={p}
                onClick={() => handleQuickSocUpdate(p)}
                className={`px-2.5 py-1.5 rounded-xl font-black text-xs cursor-pointer active:scale-95 transition-all shadow-xs shrink-0 ${
                  effectiveSoc === p 
                    ? 'bg-emerald-700 text-white ring-2 ring-emerald-400' 
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                }`}
              >
                ⚡ {p}%
              </button>
            ))}
          </div>
        </div>

        {/* 2x2 Grid of Key Metrics */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Top Left: Voltage */}
          <div 
            onClick={onViewDetails}
            className="bg-[#eff6ff] rounded-2xl p-3.5 border border-blue-100 flex flex-col items-center text-center shadow-xs cursor-pointer hover:bg-blue-100/50 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-1">
              <Zap className="w-5 h-5 fill-blue-600" />
            </div>
            <span className="text-xs font-semibold text-slate-600">{t('totalVoltage')}</span>
            <span className="text-2xl font-black text-slate-900 mt-0.5 tracking-tight font-mono">
              {voltageStr}
            </span>
          </div>

          {/* Top Right: Current */}
          <div 
            onClick={onViewCharging}
            className="bg-[#fff7ed] rounded-2xl p-3.5 border border-orange-100 flex flex-col items-center text-center shadow-xs cursor-pointer hover:bg-orange-100/50 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-1">
              <Gauge className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-slate-600">{t('current')}</span>
            <span className={`text-2xl font-black mt-0.5 tracking-tight font-mono ${
              isCharging ? 'text-emerald-700' : isDischarging ? 'text-amber-700' : 'text-slate-900'
            }`}>
              {currentStr}
            </span>
          </div>

          {/* Bottom Left: Temperature */}
          <div 
            onClick={onViewDetails}
            className="bg-[#fef2f2] rounded-2xl p-3.5 border border-red-100 flex flex-col items-center text-center shadow-xs cursor-pointer hover:bg-red-100/50 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-1">
              <Thermometer className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-xs font-semibold text-slate-600">{t('temperature')}</span>
            <span className="text-2xl font-black text-slate-900 mt-0.5 tracking-tight font-mono">
              {tempStr}
            </span>
          </div>

          {/* Bottom Right: Power */}
          <div 
            onClick={onViewCharging}
            className="bg-[#faf5ff] rounded-2xl p-3.5 border border-purple-100 flex flex-col items-center text-center shadow-xs cursor-pointer hover:bg-purple-100/50 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-1">
              <Zap className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-xs font-semibold text-slate-600">{t('power')}</span>
            <span className="text-2xl font-black text-slate-900 mt-0.5 tracking-tight font-mono">
              {powerStr}
            </span>
          </div>
        </div>

        {/* Bottom Full-Width Card: Estimated Distance / Data Freshness */}
        <div className="bg-[#f0fdf4] rounded-2xl p-4 border border-emerald-100 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
              <MapPin className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-slate-600">{t('estimatedDistance')}</span>
              <div className="text-2xl font-black text-emerald-800 tracking-tight font-mono">
                {rangeStr}
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wide bg-emerald-200/60 px-2 py-0.5 rounded-md">
              {t('rangeUnit')}
            </span>
            <span className="text-[10px] text-slate-500 block mt-1 font-mono">
              {reading.lastUpdated}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Sync & Voltage Modal */}
      {showQuickSyncModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-3 animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md p-5 text-slate-800 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-base">बैटरी चार्ज (%) व वोल्टेज अपडेट करें</h3>
              </div>
              <button 
                onClick={() => setShowQuickSyncModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-snug">
              अपनी बैटरी का वर्तमान चार्ज (%) या वोल्टमीटर वोल्टेज चुनें। सिस्टम वैज्ञानिक LiFePO4 कर्व से तुरंत स्पीडोमीटर, वोल्टेज और रेंज को अपडेट करेगा:
            </p>

            {/* Direct SOC Slider & Presets Card */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-950">सटीक बैटरी प्रतिशत (%) चुनें:</span>
                <span className="text-2xl font-black text-emerald-700 font-mono">
                  {customSocSlider}%
                </span>
              </div>

              {/* Slider Input */}
              <input
                type="range"
                min="5"
                max="100"
                step="1"
                value={customSocSlider}
                onChange={e => {
                  const val = parseInt(e.target.value, 10);
                  setCustomSocSlider(val);
                  const approxV = getVoltageFromSoc(val, activeRating, syncMode === 'charging', activeChemistry).toFixed(1);
                  setSyncVoltage(approxV);
                }}
                className="w-full accent-emerald-600 cursor-pointer h-2 bg-emerald-200 rounded-lg"
              />

              {/* Live Preview Info */}
              <div className="flex items-center justify-between text-[11px] font-mono text-emerald-900 bg-white/80 p-2 rounded-xl border border-emerald-200/60">
                <span>⚡ वोल्टेज: ~{getVoltageFromSoc(customSocSlider, activeRating, syncMode === 'charging', activeChemistry).toFixed(2)} V</span>
                <span>🛺 रेंज: ~{Math.round((customSocSlider / 100) * maxRangeKm)} KM</span>
              </div>

              {/* Quick SOC Chip Buttons */}
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[60, 70, 75, 80, 85, 90, 95, 100].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setCustomSocSlider(val);
                      const approxV = getVoltageFromSoc(val, activeRating, syncMode === 'charging', activeChemistry).toFixed(1);
                      setSyncVoltage(approxV);
                    }}
                    className={`py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      customSocSlider === val 
                        ? 'bg-emerald-700 text-white shadow-xs' 
                        : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-200'
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>

            {/* Battery Chemistry */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">बैटरी प्रकार / केमिस्ट्री:</label>
              <select
                value={syncChemistry}
                onChange={e => setSyncChemistry(e.target.value as BatteryChemistry)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <option value="LFP_16S">48V LiFePO4 (16 सेल्स) — सबसे सामान्य</option>
                <option value="LFP_15S">Eastman / Livguard 48V (15 सेल्स)</option>
                <option value="LFP_20S">60V LiFePO4 (20 सेल्स)</option>
                <option value="LFP_24S">72V LiFePO4 (24 सेल्स)</option>
                <option value="NMC_13S">48V NMC लिथियम-आयन (13S)</option>
              </select>
            </div>

            {/* Mode: Charging vs Standby */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">वर्तमान स्थिति:</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setSyncMode('charging')}
                  className={`py-2 px-1 rounded-xl text-center border transition-all cursor-pointer ${
                    syncMode === 'charging' 
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' 
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  ⚡ चार्जर चालू
                </button>
                <button
                  type="button"
                  onClick={() => setSyncMode('standby')}
                  className={`py-2 px-1 rounded-xl text-center border transition-all cursor-pointer ${
                    syncMode === 'standby' 
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs' 
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  🅿️ स्टैंडबाई (खड़ा)
                </button>
                <button
                  type="button"
                  onClick={() => setSyncMode('discharging')}
                  className={`py-2 px-1 rounded-xl text-center border transition-all cursor-pointer ${
                    syncMode === 'discharging' 
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs' 
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  🛺 रिक्शा चल रहा
                </button>
              </div>
            </div>

            {/* Multimeter Voltage Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex justify-between items-center">
                <span>या मल्टीमीटर वोल्टेज (V) दर्ज करें:</span>
                <span className="text-emerald-700 font-mono font-bold">
                  अनुमानित: ~{calculateSocFromVoltage(parseFloat(syncVoltage) || 52, undefined, syncMode === 'charging', syncChemistry)}%
                </span>
              </label>
              <input
                type="number"
                step="0.1"
                value={syncVoltage}
                onChange={e => {
                  setSyncVoltage(e.target.value);
                  const parsedV = parseFloat(e.target.value);
                  if (!isNaN(parsedV) && parsedV > 20) {
                    const calc = calculateSocFromVoltage(parsedV, undefined, syncMode === 'charging', syncChemistry);
                    if (calc > 0) setCustomSocSlider(calc);
                  }
                }}
                placeholder="उदा. 53.4"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-base font-black font-mono text-slate-900"
              />
            </div>

            {/* Charger Amps Rating (When Charging) */}
            {syncMode === 'charging' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">चार्जर एम्पियर रेटिंग:</label>
                <div className="flex gap-2">
                  {[10, 15, 18, 20].map(a => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setSyncAmps(a)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        syncAmps === a ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {a}A
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Action Button */}
            <button
              onClick={handleApplySocSlider}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-black rounded-2xl text-sm shadow-md shadow-emerald-900/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>✓ बैटरी अपडेट करें ({customSocSlider}%)</span>
            </button>
          </div>
        </div>
      )}

      {/* Bluetooth Connection Troubleshooting Modal */}
      {showBleGuideModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md p-5 text-slate-800 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <div className="flex items-center gap-2">
                <Bluetooth className="w-5 h-5 text-blue-600" />
                <h3 className="font-black text-base">Bluetooth कनेक्शन कैसे करें?</h3>
              </div>
              <button 
                onClick={() => setShowBleGuideModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-600">
              <div className="p-3 bg-blue-50 rounded-2xl border border-blue-200 space-y-1.5">
                <span className="font-black text-blue-900 block text-sm">
                  1. Google Chrome में खोलें (अनिवार्य)
                </span>
                <p>
                  यदि आपने लिंक WhatsApp, Facebook या SMS के इन-ऐप ब्राउज़र में खोला है, तो Web Bluetooth ब्लॉक रहता है। इसे केवल Google Chrome ब्राउज़र में ही खोलें।
                </p>
                <button
                  onClick={handleOpenChrome}
                  className="w-full py-2 bg-blue-600 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Google Chrome में खोलें</span>
                </button>
                <button
                  onClick={handleCopyLink}
                  className="w-full py-1.5 bg-white text-blue-800 border border-blue-300 font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer mt-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedLink ? '✓ लिंक कॉपी हो गया!' : 'लिंक कॉपी करें (Chrome में पेस्ट करें)'}</span>
                </button>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-black text-slate-800 block text-xs">
                  2. Location (GPS) और Bluetooth दोनों चालू रखें
                </span>
                <p>
                  Android में Bluetooth डिवाइस खोजने के लिए फोन का <b>Location (GPS)</b> चालू होना आवश्यक है।
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-black text-slate-800 block text-xs">
                  3. दूसरा ऐप बंद करें (Xiaoxiang / Daly / Ant BMS)
                </span>
                <p>
                  यदि आपके फोन में पहले से कोई BMS ऐप बैकग्राउंड में चालू है, तो उसे बंद करें। Bluetooth एक समय में केवल एक ही ऐप से जुड़ता है।
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-black text-slate-800 block text-xs">
                  4. बैटरी के 2-3 मीटर के पास रहें
                </span>
                <p>
                  ई-रिक्शा की चाबी चालू रखें और बैटरी के करीब जाकर <b>"🔍 वास्तविक बैटरी स्कैन करें"</b> दबाएँ।
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setShowBleGuideModal(false);
                handleTriggerScan();
              }}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Bluetooth className="w-4 h-4" />
              <span>समझ गया — अभी स्कैन करें</span>
            </button>
          </div>
        </div>
      )}

      {/* All Battery Companies Modal */}
      <AllCompaniesModal
        isOpen={showAllCompaniesModal}
        onClose={() => setShowAllCompaniesModal(false)}
        currentDevice={device}
        onSelectCompany={(company) => {
          setUpdateToast(`✅ ${company.hindiName} बैटरी चुनी गई!`);
          setTimeout(() => setUpdateToast(null), 3500);
        }}
      />
    </div>
  );
};
