import React from 'react';
import { X, Download, Copy, Check, Sparkles, Image as ImageIcon } from 'lucide-react';

interface PlayStoreAssetsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PlayStoreAssetsModal: React.FC<PlayStoreAssetsModalProps> = ({ isOpen, onClose }) => {
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const appName = "Battery Saathi";
  const shortDesc = "ई-रिक्शा और लिथियम बैटरी मॉनिटरिंग सिस्टम";
  const fullDesc = `Battery Saathi (बैटरी साथी) — ई-रिक्शा चालकों और लिथियम बैटरी उपयोगकर्ताओं के लिए एक भरोसेमंद स्मार्ट बैटरी मॉनिटरिंग ऐप।

मुख्य विशेषताएं:
• ब्लूटूथ BMS कनेक्टिविटी: Daly, JBD, Ant और स्मार्ट BMS सपोर्ट।
• रियल-टाइम सेल वोल्टेज, करंट और तापमान की लाइव ट्रैकिंग।
• सटीक बैटरी प्रतिशत (SOC) और शेष रेंज (KM) की जानकारी।
• बैटरी हेल्थ (SOH), ओवर-चार्जिंग और ओवर-हीटिंग सुरक्षा अलर्ट।
• आसान हिंदी और अंग्रेज़ी भाषा में इंटरफेस।
• ई-रिक्शा, ई-लोडर और सोलर इन्वर्टर के लिए उपयुक्त।`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border-b border-emerald-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-emerald-300">
              प्ले स्टोर असेट्स (App Icon & Banner)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-5 text-sm">
          {/* Section 1: Images */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* App Icon */}
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 flex flex-col items-center text-center">
              <span className="text-xs font-semibold text-emerald-300 mb-2">
                1. App Icon (512 × 512 px)
              </span>
              <img
                src="/app-icon-playstore.jpg"
                alt="App Icon"
                className="w-28 h-28 rounded-2xl shadow-lg border border-emerald-400/30 object-cover mb-3"
              />
              <a
                href="/app-icon-playstore.jpg"
                download="app-icon-playstore.jpg"
                className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold flex items-center justify-center gap-2 text-xs shadow-md transition-colors"
              >
                <Download className="w-4 h-4" />
                डाउनलोड आइकन (Icon)
              </a>
              <span className="text-[10px] text-slate-400 mt-1">
                (या फोटो पर Right Click करके "Save image as" करें)
              </span>
            </div>

            {/* Feature Graphic */}
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 flex flex-col items-center text-center">
              <span className="text-xs font-semibold text-emerald-300 mb-2">
                2. Feature Graphic Banner (1024 × 500 px)
              </span>
              <img
                src="/feature-graphic.jpg"
                alt="Feature Graphic"
                className="w-full h-28 rounded-xl shadow-lg border border-emerald-400/30 object-cover mb-3"
              />
              <a
                href="/feature-graphic.jpg"
                download="feature-graphic.jpg"
                className="w-full py-2 px-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold flex items-center justify-center gap-2 text-xs shadow-md transition-colors"
              >
                <Download className="w-4 h-4" />
                डाउनलोड बैनर (Banner)
              </a>
              <span className="text-[10px] text-slate-400 mt-1">
                (या फोटो पर Right Click करके "Save image as" करें)
              </span>
            </div>
          </div>

          {/* Section 2: Copy-Paste Text for Play Console */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              प्ले स्टोर विवरण (सीधे कॉपी करें)
            </h3>

            {/* App Name */}
            <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-slate-400 font-medium">App Name:</span>
                <button
                  onClick={() => handleCopy(appName, 'name')}
                  className="px-2 py-0.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs rounded font-medium flex items-center gap-1"
                >
                  {copiedField === 'name' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedField === 'name' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="text-xs font-semibold text-white">{appName}</div>
            </div>

            {/* Short Description */}
            <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-slate-400 font-medium">Short description:</span>
                <button
                  onClick={() => handleCopy(shortDesc, 'short')}
                  className="px-2 py-0.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs rounded font-medium flex items-center gap-1"
                >
                  {copiedField === 'short' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedField === 'short' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="text-xs text-white">{shortDesc}</div>
            </div>

            {/* Full Description */}
            <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-slate-400 font-medium">Full description:</span>
                <button
                  onClick={() => handleCopy(fullDesc, 'full')}
                  className="px-2 py-0.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs rounded font-medium flex items-center gap-1"
                >
                  {copiedField === 'full' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedField === 'full' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans max-h-32 overflow-y-auto">
                {fullDesc}
              </pre>
            </div>
          </div>

          {/* Section 3: 8 Phone Screenshots (Phone 9:16) */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" />
                  8 स्क्रीनशॉट फोटो (Phone Screenshots - 9:16)
                </h3>
                <p className="text-[11px] text-slate-400">
                  प्ले स्टोर लिस्टिंग के "Phone screenshots" सेक्शन में कम से कम 2 और अधिकतम 8 फोटो अपलोड करें।
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 1, title: "1. 3D Logo & Home", file: "/screenshots/screenshot-1.jpg" },
                { id: 2, title: "2. Bluetooth BMS Scan", file: "/screenshots/screenshot-2.jpg" },
                { id: 3, title: "3. Live Dashboard", file: "/screenshots/screenshot-3.jpg" },
                { id: 4, title: "4. 16-Cell Balancing", file: "/screenshots/screenshot-4.jpg" },
                { id: 5, title: "5. Fast Charging", file: "/screenshots/screenshot-5.jpg" },
                { id: 6, title: "6. Trip Analytics", file: "/screenshots/screenshot-6.jpg" },
                { id: 7, title: "7. BMS Safety Guard", file: "/screenshots/screenshot-7.jpg" },
                { id: 8, title: "8. BMS Protocols Config", file: "/screenshots/screenshot-8.jpg" },
              ].map((s) => (
                <div key={s.id} className="p-2 bg-slate-800/80 rounded-xl border border-slate-700/80 flex flex-col items-center text-center">
                  <span className="text-[10px] font-semibold text-emerald-300 mb-1 line-clamp-1">{s.title}</span>
                  <div className="w-full aspect-[9/16] rounded-lg overflow-hidden border border-slate-600 mb-2 bg-slate-950">
                    <img src={s.file} alt={s.title} className="w-full h-full object-cover" />
                  </div>
                  <a
                    href={s.file}
                    download={`battery-saathi-screen-${s.id}.jpg`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-1.5 px-2 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded text-[11px] font-bold flex items-center justify-center gap-1 shadow transition-colors"
                  >
                    <Download className="w-3 h-3" />
                    डाउनलोड #{s.id}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Video Asset Guide */}
          <div className="p-3 bg-gradient-to-r from-blue-950/60 to-indigo-950/60 rounded-xl border border-blue-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                🎬 प्रोमो वीडियो (Promo Video गाइड)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-semibold">
                वैकल्पिक (Optional)
              </span>
            </div>
            <p className="text-xs text-slate-300">
              <strong>ध्यान दें:</strong> गूगल प्ले कंसोल में वीडियो फ़ाइल (MP4) सीधे अपलोड नहीं होती, बल्कि केवल <strong>YouTube Video URL</strong> मांगा जाता है।
            </p>
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300 space-y-1.5">
              <div className="text-amber-300 font-semibold">💡 तुरंत पब्लिश करने के लिए:</div>
              <div>• "Promo video" बॉक्स को <strong>खाली (Blank) छोड़ दें</strong>। यह अनिवार्य (Required) नहीं है!</div>
              <div>• अगर वीडियो डालना चाहते हैं, तो 30 सेकंड का स्क्रीन रिकॉर्डिंग वीडियो यूट्यूब पर अपलोड करके उसका लिंक यहाँ डाल सकते हैं।</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-between items-center">
          <span className="text-xs text-slate-400">सभी 8 फोटो और बैनर तैयार हैं</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold"
          >
            बंद करें (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
