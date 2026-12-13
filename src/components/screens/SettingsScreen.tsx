import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Languages, 
  Sun, 
  Battery, 
  Smartphone, 
  Info, 
  Headphones, 
  ChevronRight, 
  LogOut,
  X,
  Check,
  Download,
  Image as ImageIcon
} from 'lucide-react';
import { bleManager } from '../../services/bleManager';
import { BleDevice, BatteryChemistry } from '../../types/battery';
import { useLanguage } from '../../context/LanguageContext';

interface SettingsScreenProps {
  onBack: () => void;
  onDisconnect: () => void;
  connectedDevice: BleDevice | null;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onDisconnect,
  connectedDevice,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const [activeModal, setActiveModal] = useState<
    'lang' | 'theme' | 'battery' | 'device' | 'about' | 'help' | 'logo' | null
  >(null);

  const [theme, setTheme] = useState<'लाइट' | 'डार्क'>('लाइट');
  const [batteryChem, setBatteryChem] = useState<BatteryChemistry>(connectedDevice?.chemistry || 'LFP_16S');

  const handleDisconnect = () => {
    bleManager.disconnect();
    onDisconnect();
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800">

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {/* Settings List Container matching Screen 7 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {/* Row 1: भाषा */}
          <div
            onClick={() => setActiveModal('lang')}
            className="px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <Languages className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-base">{t('languageSetting')}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 font-bold text-sm">
              <span>{language === 'hi' ? 'हिंदी' : 'English'}</span>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </div>
          </div>

          {/* Row 2: थीम */}
          <div
            onClick={() => setActiveModal('theme')}
            className="px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <Sun className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-base">थीम</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 font-bold text-sm">
              <span>{theme}</span>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </div>
          </div>

          {/* Row 3: बैटरी प्रकार */}
          <div
            onClick={() => setActiveModal('battery')}
            className="px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Battery className="w-5 h-5 fill-emerald-600" />
              </div>
              <span className="font-bold text-slate-800 text-base">बैटरी प्रकार</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 font-bold text-sm">
              <span>{batteryChem.replace('_', ' ')}</span>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </div>
          </div>

          {/* Row 4: डिवाइस जानकारी */}
          <div
            onClick={() => setActiveModal('device')}
            className="px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-base">डिवाइस जानकारी</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </div>

          {/* Row 4.5: ऐप लोगो (Play Store Icon) */}
          <div
            onClick={() => setActiveModal('logo')}
            className="px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer bg-emerald-50/50"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-slate-800 text-base block">ऐप लोगो (Play Store Icon)</span>
                <span className="text-[11px] text-emerald-700 font-semibold">512x512 High-Res • तैयार</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-xs bg-emerald-100/70 px-2.5 py-1 rounded-full">
              <span>देखें / डाउनलोड</span>
              <ChevronRight className="w-4 h-4 text-emerald-500" />
            </div>
          </div>

          {/* Row 5: ऐप के बारे में */}
          <div
            onClick={() => setActiveModal('about')}
            className="px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <Info className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-base">ऐप के बारे में</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </div>

          {/* Row 6: सहायता / मदद */}
          <div
            onClick={() => setActiveModal('help')}
            className="px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-base">सहायता / मदद</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </div>
        </div>

        {/* Bottom Disconnect Button matching Screen 7 */}
        <div className="pt-4">
          <button
            onClick={handleDisconnect}
            className="w-full py-4 px-6 rounded-2xl bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white font-black text-lg flex items-center justify-center gap-3 shadow-lg shadow-red-600/30 transition-all cursor-pointer"
          >
            <LogOut className="w-6 h-6 stroke-[2.5]" />
            <span>डिवाइस डिस्कनेक्ट करें</span>
          </button>
        </div>
      </div>

      {/* Interactive Modal Sheet for Settings details */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-lg text-slate-900">
                {activeModal === 'lang' && 'भाषा चुनें'}
                {activeModal === 'theme' && 'थीम चुनें'}
                {activeModal === 'battery' && 'बैटरी केमिस्ट्री'}
                {activeModal === 'device' && 'डिवाइस जानकारी'}
                {activeModal === 'logo' && 'ऐप लोगो (Google Play Icon)'}
                {activeModal === 'about' && 'Battery Saathi'}
                {activeModal === 'help' && 'सहायता व हेल्पलाइन'}
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full hover:bg-slate-100"
              >
                <X className="w-6 h-6 text-slate-500" />
              </button>
            </div>

            {/* Modal Body */}
            {activeModal === 'lang' && (
              <div className="space-y-2">
                {[
                  { id: 'hi' as const, label: 'हिंदी (Hindi)' },
                  { id: 'en' as const, label: 'English (अंग्रेज़ी)' },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setLanguage(item.id);
                      setActiveModal(null);
                    }}
                    className={`w-full p-3.5 rounded-2xl flex items-center justify-between border font-bold text-sm transition-all cursor-pointer ${
                      language === item.id
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.label}</span>
                    {language === item.id && <Check className="w-5 h-5 text-emerald-600" />}
                  </button>
                ))}
              </div>
            )}

            {activeModal === 'theme' && (
              <div className="space-y-2">
                {(['लाइट', 'डार्क'] as const).map(item => (
                  <button
                    key={item}
                    onClick={() => {
                      setTheme(item);
                      setActiveModal(null);
                    }}
                    className={`w-full p-3.5 rounded-2xl flex items-center justify-between border font-bold text-sm transition-all cursor-pointer ${
                      theme === item
                        ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-xs'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item === 'लाइट' ? '☀️ लाइट मोड (स्पष्ट दिन के लिए)' : '🌙 डार्क मोड (रात के सफर के लिए)'}</span>
                    {theme === item && <Check className="w-5 h-5 text-amber-600" />}
                  </button>
                ))}
              </div>
            )}

            {activeModal === 'battery' && (
              <div className="space-y-2">
                {[
                  { id: 'LFP_16S' as BatteryChemistry, label: '48V LiFePO4 (16 सेल्स) — सबसे सामान्य' },
                  { id: 'LFP_15S' as BatteryChemistry, label: '48V LiFePO4 (15 सेल्स) — Eastman/Livguard' },
                  { id: 'LFP_20S' as BatteryChemistry, label: '60V LiFePO4 (20 सेल्स) — ई-रिक्शा 60V' },
                  { id: 'LFP_24S' as BatteryChemistry, label: '72V LiFePO4 (24 सेल्स) — ई-लोडर 72V' },
                  { id: 'NMC_13S' as BatteryChemistry, label: '48V NMC लिथियम-आयन (13 सेल्स)' },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setBatteryChem(item.id);
                      const curSoc = bleManager.getCurrentReading().soc || 85;
                      bleManager.updateBatterySoc(curSoc, undefined, 'standby', 15, item.id);
                      setActiveModal(null);
                    }}
                    className={`w-full p-3 rounded-2xl flex items-center justify-between border font-bold text-xs text-left transition-all cursor-pointer ${
                      batteryChem === item.id
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.label}</span>
                    {batteryChem === item.id && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                ))}
              </div>
            )}

            {activeModal === 'device' && (
              <div className="space-y-2 text-sm text-slate-700">
                <div className="flex justify-between py-1 border-b">
                  <span className="font-bold">नाम:</span>
                  <span>{connectedDevice?.name || 'कोई एक्टिव डिवाइस नहीं'}</span>
                </div>
                <div className="flex justify-between py-1 border-b">
                  <span className="font-bold">केमिस्ट्री:</span>
                  <span>{connectedDevice?.chemistry?.replace('_', ' ') || '48V LiFePO4'}</span>
                </div>
                <div className="flex justify-between py-1 border-b">
                  <span className="font-bold">MAC Address:</span>
                  <span className="font-mono text-xs">{connectedDevice?.mac || 'ब्लूटूथ से कनेक्ट करें'}</span>
                </div>
                <div className="flex justify-between py-1 border-b">
                  <span className="font-bold">BMS Protocol:</span>
                  <span>{connectedDevice?.bmsType?.toUpperCase() || 'JBD'} Smart BMS</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="font-bold">Signal (RSSI):</span>
                  <span>{connectedDevice?.rssi || -52} dBm</span>
                </div>
              </div>
            )}

            {activeModal === 'logo' && (
              <div className="space-y-3.5 text-center py-1">
                <div className="relative mx-auto w-36 h-36 rounded-3xl overflow-hidden border-2 border-emerald-500/50 shadow-xl shadow-emerald-950/20">
                  <img
                    src="/src/assets/images/battery_saathi_logo_1792697478012.jpg"
                    alt="Battery Saathi 3D App Icon"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-slate-900">
                    Battery Saathi 3D Logo
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Play Store App Icon (512x512) व ब्रांडिंग के लिए तैयार
                  </p>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-left text-xs text-emerald-900 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>3D लिथियम आयन सेल + सर्किट ट्रेस</span>
                  </div>
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <span className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>ब्लूटूथ वायरलेस सिग्नल + ईवी स्पार्क</span>
                  </div>
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    <span>गूगल प्ले स्टोर 512x512 स्टैंडर्ड अनुपात</span>
                  </div>
                </div>
                <a
                  href="/app-icon-playstore.jpg"
                  download="battery_saathi_playstore_icon.jpg"
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/20 active:scale-95 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>लोगो डाउनलोड करें (High-Res 512x512)</span>
                </a>
              </div>
            )}

            {activeModal === 'about' && (
              <div className="space-y-3 text-center py-2">
                <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto border border-emerald-500/40 shadow-md">
                  <img
                    src="/src/assets/images/battery_saathi_logo_1792697478012.jpg"
                    alt="Battery Saathi"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-extrabold text-base text-slate-900">
                  Battery Saathi v2.4 (Android Ready)
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ई-रिक्शा चालकों के लिए विश्वसनीय व प्रमाणित लिथियम बैटरी मॉनिटरिंग समाधान।
                </p>
                <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 py-1.5 rounded-lg border border-emerald-200">
                  सही चार्ज | सुरक्षित सफर
                </div>
              </div>
            )}

            {activeModal === 'help' && (
              <div className="space-y-3 text-xs text-slate-700">
                <p className="font-medium">
                  यदि बैटरी कनेक्ट नहीं हो रही या मान शून्य दिख रहे हैं:
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>सुनिश्चित करें कि फोन का Bluetooth और Location चालू है।</li>
                  <li>बैटरी का BMS चालू होना चाहिए और 10 मीटर की दूरी में हो।</li>
                  <li>हेल्पलाइन सपोर्ट: +91 98XXX XXXXX (टोल-फ्री)</li>
                </ul>
              </div>
            )}

            <button
              onClick={() => setActiveModal(null)}
              className="w-full py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm"
            >
              बंद करें
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
