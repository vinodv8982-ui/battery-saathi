import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { HistoryRecord } from '../../types/battery';
import { bleManager, getVoltageFromSoc } from '../../services/bleManager';

interface HistoryScreenProps {
  onBack: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = () => {
  const [filter, setFilter] = useState<'today' | '7days' | '30days'>('today');

  const connectedDevice = bleManager.getConnectedDevice();
  const rating = connectedDevice?.voltageRating || 48;
  const chem = connectedDevice?.chemistry || 'LFP_16S';

  const todayRecords = bleManager.getHistoryRecords();

  const weekRecords: HistoryRecord[] = [88, 84, 79, 85, 76].map((soc, i) => ({
    id: `7d-${i}`,
    time: `${12 - i} Nov • शाम`,
    date: `${12 - i} Nov`,
    soc,
    voltage: getVoltageFromSoc(soc, rating, false, chem),
    current: i % 2 === 0 ? 15.0 : -12.0,
    tagColor: soc >= 80 ? 'green' : 'yellow',
  }));

  const monthRecords: HistoryRecord[] = [92, 85, 74, 81, 68, 90].map((soc, i) => ({
    id: `30d-${i}`,
    time: `${28 - i * 4} Oct • औसत`,
    date: 'पिछले 30 दिन',
    soc,
    voltage: getVoltageFromSoc(soc, rating, false, chem),
    current: 0,
    tagColor: soc >= 80 ? 'green' : soc >= 70 ? 'yellow' : 'orange',
  }));

  const records = filter === 'today' ? todayRecords : filter === '7days' ? weekRecords : monthRecords;

  const getPillStyle = (color: string) => {
    switch (color) {
      case 'green':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'yellow':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'orange':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'red':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800">
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Active Battery Info Pill */}
        <div className="bg-white rounded-2xl px-4 py-2.5 border border-slate-200/80 shadow-xs flex items-center justify-between text-xs">
          <span className="font-bold text-slate-600">सक्रिय बैटरी:</span>
          <span className="font-black text-slate-900 font-mono">
            {connectedDevice?.serialNumber || connectedDevice?.name || 'RGEAK641050926KZJ01403'} ({rating}V)
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('today')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              filter === 'today'
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            आज
          </button>
          <button
            onClick={() => setFilter('7days')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              filter === '7days'
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            7 दिन
          </button>
          <button
            onClick={() => setFilter('30days')}
            className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              filter === '30days'
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            30 दिन
          </button>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="grid grid-cols-3 px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-black text-slate-600 uppercase tracking-wider">
            <div>समय</div>
            <div className="text-center">चार्ज %</div>
            <div className="text-right">वोल्टेज</div>
          </div>

          <div className="divide-y divide-slate-100">
            {records.map((rec, index) => (
              <div
                key={rec.id}
                className="grid grid-cols-3 items-center px-4 py-3.5 hover:bg-slate-50/80 transition-colors"
              >
                <div className="text-sm font-bold text-slate-800">
                  {rec.time}
                </div>

                <div className="flex justify-center">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-black border ${getPillStyle(
                      rec.tagColor
                    )}`}
                  >
                    {rec.soc}%
                  </span>
                </div>

                <div className="text-right text-sm font-black font-mono">
                  <span
                    className={
                      index === 0 ? 'text-emerald-600 font-extrabold' : 'text-slate-800'
                    }
                  >
                    {rec.voltage.toFixed(2)}V
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3.5 bg-[#e0f2fe]/80 border border-sky-200 rounded-2xl flex items-center justify-center gap-2.5 text-sky-900 shadow-xs">
          <RotateCw className="w-4 h-4 text-sky-700 shrink-0" />
          <span className="text-xs font-bold">
            हर 5 मिनट में डेटा अपडेट होता है ({rating}V {chem.replace('_', ' ')})
          </span>
        </div>
      </div>
    </div>
  );
};
