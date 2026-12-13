import React, { useState } from 'react';
import { 
  X, Search, Zap, Check, Phone, ShieldCheck, 
  ExternalLink, Sparkles, Building2, Battery, Filter
} from 'lucide-react';
import { ALL_BATTERY_COMPANIES, BatteryCompany } from '../../data/batteryCompanies';
import { bleManager } from '../../services/bleManager';
import { BleDevice } from '../../types/battery';

interface AllCompaniesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDevice: BleDevice | null;
  onSelectCompany: (company: BatteryCompany) => void;
}

export const AllCompaniesModal: React.FC<AllCompaniesModalProps> = ({
  isOpen,
  onClose,
  currentDevice,
  onSelectCompany,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'popular' | 'bms'>('all');

  if (!isOpen) return null;

  const currentSerial = currentDevice?.serialNumber || currentDevice?.name || '';

  const filteredCompanies = ALL_BATTERY_COMPANIES.filter((company) => {
    // Filter type
    if (filterType === 'popular' && !company.isPopular) return false;
    if (filterType === 'bms' && !['daly', 'jbd', 'jk', 'ant', 'pace', 'universal'].includes(company.id)) return false;

    // Search query
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      company.name.toLowerCase().includes(q) ||
      company.hindiName.toLowerCase().includes(q) ||
      company.defaultSerial.toLowerCase().includes(q) ||
      company.modelCode.toLowerCase().includes(q) ||
      company.tagline.toLowerCase().includes(q) ||
      company.customerCare.toLowerCase().includes(q) ||
      company.serialPrefixes.some(p => p.toLowerCase().includes(q))
    );
  });

  const handleSelect = (company: BatteryCompany) => {
    const dev = bleManager.connectCompany(company.id);
    onSelectCompany(company);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0d4f6d] via-[#0284c7] to-[#047857] text-white p-4.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white shadow-inner">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-black text-white">
                  सभी कंपनी की बैटरियां
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-black text-[10px]">
                  {ALL_BATTERY_COMPANIES.length}+ ब्रांड
                </span>
              </div>
              <p className="text-[11px] text-sky-100 font-medium">
                अपनी बैटरी का ब्रांड चुनें और तुरंत सही % देखें
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white cursor-pointer transition-all"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-2.5 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="कंपनी, सीरियल नंबर (उदा. KSF, ENEF) या मॉडल खोजें..."
              className="w-full pl-9 pr-8 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                filterType === 'all'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              सभी ({ALL_BATTERY_COMPANIES.length})
            </button>
            <button
              onClick={() => setFilterType('popular')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                filterType === 'popular'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              ⭐ प्रमुख ई-रिक्शा ब्रांड
            </button>
            <button
              onClick={() => setFilterType('bms')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                filterType === 'bms'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              ⚡ स्मार्ट ब्लूटूथ BMS
            </button>
          </div>
        </div>

        {/* Company List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {filteredCompanies.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Building2 className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-bold">कोई कंपनी नहीं मिली</p>
              <p className="text-[11px] text-slate-400 mt-1">कृपया दूसरा नाम या सीरियल नंबर खोजें</p>
            </div>
          ) : (
            filteredCompanies.map((company) => {
              const isSelected = 
                currentSerial.toUpperCase().includes(company.defaultSerial.toUpperCase()) ||
                company.serialPrefixes.some(p => currentSerial.toUpperCase().startsWith(p.toUpperCase()));

              const isSafeli = company.id === 'safeli';

              return (
                <div
                  key={company.id}
                  className={`rounded-2xl border transition-all p-3.5 relative overflow-hidden ${
                    isSelected
                      ? 'bg-sky-50/70 border-sky-500 ring-2 ring-sky-400/40 shadow-sm'
                      : isSafeli
                      ? 'bg-white border-sky-300 hover:border-sky-400 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  {/* Top Bar inside card */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-xs"
                        style={{ backgroundColor: company.brandColor }}
                      >
                        {company.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-extrabold text-sm text-slate-900 leading-tight">
                            {company.hindiName}
                          </h3>
                          {isSelected && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[9px] border border-emerald-300 flex items-center gap-1">
                              <Check className="w-2.5 h-2.5" /> वर्तमान सक्रिय
                            </span>
                          )}
                          {isSafeli && !isSelected && (
                            <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-bold text-[9px] border border-sky-300">
                              ⭐ सेफली (feliSKY)
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 italic mt-0.5">
                          "{company.tagline}"
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 shrink-0">
                      {company.voltageRating}V ({company.ahCapacity}Ah)
                    </span>
                  </div>

                  {/* Specs & Serial Info */}
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-slate-50/80 p-2 rounded-xl border border-slate-100 mb-2.5 font-medium text-slate-700">
                    <div>
                      <span className="text-slate-400 block text-[10px]">सीरियल नंबर:</span>
                      <span className="font-mono font-bold text-slate-900">{company.defaultSerial}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">मॉडल कोड:</span>
                      <span className="font-mono font-bold text-slate-900">{company.modelCode}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">वारंटी:</span>
                      <span className="font-bold text-emerald-700">{company.warranty}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">केमिस्ट्री:</span>
                      <span className="font-bold text-slate-800">{company.specsHindi}</span>
                    </div>
                  </div>

                  {/* Action Buttons Row */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {/* Customer Care Call */}
                    {company.customerCare && !company.customerCare.includes('ऐप') ? (
                      <a
                        href={`tel:${company.customerCare.split('/')[0].replace(/\s+/g, '')}`}
                        className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                        title="कस्टमर केयर को फोन लगाएं"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>केयर: {company.customerCare}</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-500 font-medium">
                        {company.customerCare}
                      </span>
                    )}

                    {/* Select Battery Button */}
                    <button
                      onClick={() => handleSelect(company)}
                      className={`py-2 px-4 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all active:scale-95 shadow-xs cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-sky-600 hover:bg-sky-700 text-white'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 fill-current" />
                      <span>{isSelected ? '✓ चुनी हुई है' : '⚡ यह बैटरी चुनें'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info note */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 text-center shrink-0">
          <p className="text-[11px] text-slate-600 font-medium">
            💡 किसी भी बैटरी को चुनने पर उसका सही % और वोल्टेज तुरंत मुख्य स्क्रीन पर दिखेगा।
          </p>
        </div>
      </div>
    </div>
  );
};
