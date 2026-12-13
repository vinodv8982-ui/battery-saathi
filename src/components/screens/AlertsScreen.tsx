import React, { useState } from 'react';
import { 
  Bell, 
  CheckCircle2, 
  Thermometer, 
  Zap, 
  Info, 
  ChevronRight, 
  RotateCw 
} from 'lucide-react';
import { BmsReading } from '../../types/battery';

interface AlertsScreenProps {
  reading: BmsReading;
  onNavigateToDeviceList: () => void;
  onNavigateToCharging: () => void;
}

export const AlertsScreen: React.FC<AlertsScreenProps> = ({
  reading,
  onNavigateToDeviceList,
  onNavigateToCharging,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const isConnected = reading.voltage > 0 || reading.soc !== null;
  const isLowBattery = isConnected && reading.soc !== null && reading.soc <= 20;

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800">

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
        {/* Card 1: Normal State (Green) matching Screen 8 */}
        <div className="bg-[#f0fdf4] rounded-2xl p-4 border border-emerald-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="font-extrabold text-emerald-950 text-base">
              सब कुछ सामान्य है
            </h3>
            <p className="text-xs font-semibold text-emerald-700/90 mt-0.5">
              कोई समस्या नहीं है
            </p>
          </div>
        </div>

        {/* Card 2: High Temperature (Orange) matching Screen 8 */}
        <div className="bg-[#fff7ed] rounded-2xl p-4 border border-orange-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <Thermometer className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-amber-950 text-base">
              तापमान ज्यादा है
            </h3>
            <p className="text-xs font-semibold text-amber-700/90 mt-0.5">
              {isConnected ? `${reading.tempMos.toFixed(1)} °C (सामान्य सीमा में)` : '29.5 °C (सामान्य सीमा में)'}
            </p>
          </div>
        </div>

        {/* Card 3: Low Battery (Red) matching Screen 8 */}
        <div
          onClick={onNavigateToCharging}
          className="bg-[#fef2f2] rounded-2xl p-4 border border-red-200/80 shadow-xs flex items-center justify-between hover:bg-red-100/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6 fill-red-600" />
            </div>
            <div>
              <h3 className="font-extrabold text-red-950 text-base">
                कम बैटरी
              </h3>
              <p className="text-xs font-semibold text-red-700/90 mt-0.5">
                चार्ज 20% से कम है
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-red-400" />
        </div>

        {/* Card 4: Disconnection Alert (Blue) matching Screen 8 */}
        <div
          onClick={onNavigateToDeviceList}
          className="bg-[#eff6ff] rounded-2xl p-4 border border-blue-200/80 shadow-xs flex items-center justify-between hover:bg-blue-100/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Info className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-blue-950 text-base">
                कनेक्शन टूट गया
              </h3>
              <p className="text-xs font-semibold text-blue-700/90 mt-0.5">
                कृपया फिर से कनेक्ट करें
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-blue-400" />
        </div>

        {/* Bottom Refresh Button matching Screen 8 */}
        <div className="pt-4">
          <button
            onClick={handleRefresh}
            className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-black text-lg flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-700/30 transition-all cursor-pointer"
          >
            <RotateCw
              className={`w-6 h-6 stroke-[2.5] ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span>रिफ्रेश करें</span>
          </button>
        </div>
      </div>
    </div>
  );
};
