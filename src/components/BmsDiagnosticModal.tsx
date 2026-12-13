import React, { useState } from 'react';
import { 
  X, 
  Terminal, 
  Send, 
  Copy, 
  Check, 
  AlertCircle, 
  Cpu, 
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { HexLogEntry, BmsReading } from '../types/battery';
import { bleManager } from '../services/bleManager';
import { buildJbdCommand, buildDalyCommand, bytesToHex, parseBmsPacket } from '../services/bmsProtocols';

interface BmsDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: HexLogEntry[];
  reading: BmsReading;
}

export const BmsDiagnosticModal: React.FC<BmsDiagnosticModalProps> = ({
  isOpen,
  onClose,
  logs,
  reading,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customHex, setCustomHex] = useState('DD A5 03 00 FF FD 77');
  const [parsedPreview, setParsedPreview] = useState<any>(null);
  const [isSendingProbe, setIsSendingProbe] = useState(false);

  if (!isOpen) return null;

  const handleCopy = (hex: string, id: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const testParse = () => {
    try {
      const clean = customHex.replace(/[^0-9A-Fa-f]/g, '');
      const bytes = new Uint8Array(clean.length / 2);
      for (let i = 0; i < clean.length; i += 2) {
        bytes[i / 2] = parseInt(clean.substr(i, 2), 16);
      }
      const res = parseBmsPacket(bytes);
      setParsedPreview(res);
    } catch (err: any) {
      setParsedPreview({ error: err.message });
    }
  };

  const handleSendProbePulse = async () => {
    setIsSendingProbe(true);
    await bleManager.reprobeConnectedBms();
    setTimeout(() => setIsSendingProbe(false), 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs animate-in fade-in">
      <div className="bg-slate-900 text-slate-100 w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-700">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-800/80 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white">
                BMS Raw HEX & Protocol Debugger
              </h2>
              <p className="text-[11px] text-slate-400">
                असली BMS बाइट्स, चेकसम और स्केलिंग फैक्टर जांचें
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Tabs / Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 font-sans text-xs">
          {/* Quick Technical Specs Guide */}
          <div className="p-3.5 bg-slate-800 rounded-2xl border border-slate-700 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
              <Cpu className="w-4 h-4" />
              <span>भारतीय ई-रिक्शा BMS प्रोटोकॉल मानक (Eastman, Trontek, JBD, Daly)</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
              <div className="p-2 bg-slate-900/60 rounded-lg">
                <span className="text-slate-400 block font-bold">वोल्टेज स्केलिंग:</span>
                10 mV प्रति यूनिट (उदा. 8652 = 86.52 V)
              </div>
              <div className="p-2 bg-slate-900/60 rounded-lg">
                <span className="text-slate-400 block font-bold">करेंट स्केलिंग:</span>
                Signed 16-bit, 10 mA (उदा. 333 = +3.33 A)
              </div>
              <div className="p-2 bg-slate-900/60 rounded-lg">
                <span className="text-slate-400 block font-bold">तापमान (NTC MOS):</span>
                0.1 Kelvin - 273.15 = °C
              </div>
              <div className="p-2 bg-slate-900/60 rounded-lg">
                <span className="text-slate-400 block font-bold">JBD चेकसम सूत्र:</span>
                0x10000 - SUM(cmd + len + data)
              </div>
            </div>
          </div>

          {/* Live HEX Packet Stream */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
              <span className="font-bold text-slate-300">
                लाइव पैकेट स्ट्रीम (TX / RX Logs):
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={handleSendProbePulse}
                  disabled={isSendingProbe}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all disabled:opacity-60"
                >
                  {isSendingProbe ? 'भेज रहे हैं...' : '⚡ Re-probe BMS'}
                </button>
                <button
                  onClick={async () => {
                    setCustomHex('DD A5 03 00 FF FD 77');
                    await bleManager.sendBmsQuery();
                  }}
                  className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-sky-300 rounded-md text-[10px] font-mono border border-sky-800 cursor-pointer"
                >
                  JBD 0x03
                </button>
                <button
                  onClick={async () => {
                    setCustomHex('A5 40 90 08 00 00 00 00 00 00 00 00 3D');
                    await bleManager.sendBmsQuery();
                  }}
                  className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-amber-300 rounded-md text-[10px] font-mono border border-amber-800 cursor-pointer"
                >
                  Daly 0x90
                </button>
                <span className="text-[10px] text-slate-400 ml-1">
                  ({logs.length} Logs)
                </span>
              </div>
            </div>

            <div className="bg-black/60 rounded-xl p-3 border border-slate-800 max-h-48 overflow-y-auto space-y-2 font-mono">
              {logs.length === 0 ? (
                <div className="text-slate-500 text-center py-4">
                  कोई पैकेट प्राप्त नहीं हुआ। ब्लूटूथ कनेक्ट करें।
                </div>
              ) : (
                logs.map(log => (
                  <div
                    key={log.id}
                    className="p-2 rounded bg-slate-900/90 border border-slate-800 flex flex-col gap-1 text-[11px]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            log.direction === 'TX'
                              ? 'bg-blue-900/70 text-blue-300 border border-blue-700'
                              : 'bg-emerald-900/70 text-emerald-300 border border-emerald-700'
                          }`}
                        >
                          {log.direction}
                        </span>
                        <span className="text-slate-300 font-semibold">
                          {log.command}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {log.timestamp}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-amber-300 bg-black/40 px-2 py-1 rounded">
                      <span className="break-all tracking-wider font-mono">
                        {log.hex}
                      </span>
                      <button
                        onClick={() => handleCopy(log.hex, log.id)}
                        className="ml-2 p-1 text-slate-400 hover:text-white"
                        title="HEX कॉपी करें"
                      >
                        {copiedId === log.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {log.decodedInfo && (
                      <span className="text-[10px] text-slate-400 font-sans">
                        ✓ {log.decodedInfo}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Custom Hex Decoder Tester */}
          <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 space-y-2">
            <span className="font-bold text-slate-300 block">
              कस्टम BMS HEX प्रतिक्रिया टेस्ट करें:
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={customHex}
                onChange={e => setCustomHex(e.target.value)}
                placeholder="उदा: DD 03 00 1B 21 CC 01 4D ... 77"
                className="flex-1 px-3 py-1.5 bg-black/60 border border-slate-700 rounded-lg text-emerald-400 font-mono text-xs focus:outline-emerald-500"
              />
              <button
                onClick={testParse}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold"
              >
                डिकोड
              </button>
            </div>

            {parsedPreview && (
              <div className="p-2 bg-slate-900 rounded-lg text-[11px] font-mono border border-slate-800 text-emerald-300">
                <pre>{JSON.stringify(parsedPreview, null, 2)}</pre>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-800/80 border-t border-slate-700 flex justify-between items-center text-xs">
          <div className="text-slate-400">
            वर्तमान लाइव मोड: <span className="text-white font-bold">{bleManager.getIsDemoMode() ? 'डेमो मोड' : 'लाइव BLE'}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold"
          >
            बंद करें
          </button>
        </div>
      </div>
    </div>
  );
};
