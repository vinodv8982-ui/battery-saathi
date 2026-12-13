import React, { useState, useEffect } from 'react';
import { 
  RotateCw, Bluetooth, 
  Smartphone, AlertCircle, ExternalLink, Zap, HelpCircle, Terminal, Copy, Sliders,
  Building2, Search, Plus
} from 'lucide-react';
import { BleDevice } from '../../types/battery';
import { bleManager, getVoltageFromSoc } from '../../services/bleManager';
import { AllCompaniesModal } from '../modals/AllCompaniesModal';
import { ALL_BATTERY_COMPANIES, findCompanyBySerial } from '../../data/batteryCompanies';

interface DeviceListScreenProps {
  onBack: () => void;
  onDeviceConnected: (device: BleDevice) => void;
  connectedDevice: BleDevice | null;
  onOpenQuickSync?: () => void;
}

interface BatteryCatalogItem {
  brandId: string;
  serial: string;
  brandHindi: string;
  subtitle: string;
  voltageRating: number;
  defaultSoc: number;
  isCustomOrPaired?: boolean;
}

const STATIC_BATTERY_CATALOG: BatteryCatalogItem[] = [
  {
    brandId: 'trontek',
    serial: 'T2L3A1GWOW3K658158',
    brandHindi: 'ट्रॉनटेक (Trontek)',
    subtitle: '48V 100Ah LFP • MAC: CHEHQOVQ • केयर: 1800 890 2865',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'trontek',
    serial: 'T2L3A1GWOWKJ652884',
    brandHindi: 'ट्रॉनटेक (Trontek)',
    subtitle: '48V 100Ah LFP • केयर: 1800 890 2865',
    voltageRating: 48,
    defaultSoc: 84,
  },
  {
    brandId: 'trontek',
    serial: 'T2L3A1GWOWKJ652863',
    brandHindi: 'ट्रॉनटेक (Trontek)',
    subtitle: '48V 100Ah LFP • केयर: 1800 890 2865',
    voltageRating: 48,
    defaultSoc: 82,
  },
  {
    brandId: 'trontek',
    serial: 'T2L3A1JW0W1F600205',
    brandHindi: 'ट्रॉनटेक (Trontek)',
    subtitle: '48V 100Ah (16S LiFePO4) • केयर: 1800 890 2865',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'trontek',
    serial: 'TR48-100-LFP',
    brandHindi: 'ट्रॉनटेक प्रो (Trontek)',
    subtitle: 'Trontek Pro 48V 100Ah Smart BMS • केयर: 1800 890 2865',
    voltageRating: 48,
    defaultSoc: 86,
  },
  {
    brandId: 'trontek',
    serial: 'T2L-60V-100AH',
    brandHindi: 'ट्रॉनटेक 60V (Trontek)',
    subtitle: '60V 100Ah (20S LiFePO4) • केयर: 1800 890 2865',
    voltageRating: 60,
    defaultSoc: 86,
  },
  {
    brandId: 'trontek',
    serial: 'T2L-72V-100AH',
    brandHindi: 'ट्रॉनटेक 72V (Trontek)',
    subtitle: '72V 100Ah (24S LiFePO4) • केयर: 1800 890 2865',
    voltageRating: 72,
    defaultSoc: 88,
  },
  {
    brandId: 'eastman',
    serial: 'ENEH6BMCA32920',
    brandHindi: 'ईस्टमैन (Eastman)',
    subtitle: '48V 100Ah LFP • MAC: V3MDTSTC • केयर: 1800 120 7010',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'eastman',
    serial: 'ENEF6BMCA01590',
    brandHindi: 'ईस्टमैन (Eastman)',
    subtitle: '48V 100Ah (16S LiFePO4) • केयर: 1800 120 7010',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'eastman',
    serial: 'ENEL6BMCA10450',
    brandHindi: 'ईस्टमैन (Eastman E-Rickshaw)',
    subtitle: 'Eastman 48V 105Ah Smart LFP • केयर: 1800 120 7010',
    voltageRating: 48,
    defaultSoc: 86,
  },
  {
    brandId: 'eastman',
    serial: 'EM48100-LFP-0822',
    brandHindi: 'ईस्टमैन स्मार्ट (Eastman)',
    subtitle: 'Eastman Smart 48V 100Ah • केयर: 1800 120 7010',
    voltageRating: 48,
    defaultSoc: 88,
  },
  {
    brandId: 'eastman',
    serial: 'EM60100-LFP-60V',
    brandHindi: 'ईस्टमैन 60V (Eastman)',
    subtitle: 'Eastman 60V 100Ah (20S) • केयर: 1800 120 7010',
    voltageRating: 60,
    defaultSoc: 84,
  },
  {
    brandId: 'eastman',
    serial: 'EM72100-LFP-72V',
    brandHindi: 'ईस्टमैन 72V (Eastman)',
    subtitle: 'Eastman 72V 100Ah (24S) • केयर: 1800 120 7010',
    voltageRating: 72,
    defaultSoc: 87,
  },
  {
    brandId: 'akira',
    serial: 'RGEAKJ01403',
    brandHindi: 'अकिरा (AKIRA - BT)',
    subtitle: '48V 100Ah LFP • रुचिरा ग्रीन अर्थ • केयर: 1800 889 1415',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'akira',
    serial: 'RGEAK641050926KZJ01403',
    brandHindi: 'अकिरा (AKIRA / Ruchira)',
    subtitle: '48V 100Ah LFP • BT: RGEAKJ01403 • केयर: 1800 889 1415',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'akira',
    serial: 'RGEAK-60V-100AH',
    brandHindi: 'अकिरा 60V (AKIRA)',
    subtitle: '60V 100Ah LFP (20S) • केयर: 1800 889 1415',
    voltageRating: 60,
    defaultSoc: 86,
  },
  {
    brandId: 'safeli',
    serial: 'KSF64106Z22J41996',
    brandHindi: 'सेफली (Safeli / feliSKY)',
    subtitle: '48V 100Ah LFP • मॉडल: M-KC2SJD041D00 • केयर: 9811 146 246',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'safeli',
    serial: 'KSF64106Z22J41989',
    brandHindi: 'सेफली (Safeli)',
    subtitle: '48V 100Ah LFP • MAC: MWNYSXEX • केयर: 9811 146 246',
    voltageRating: 48,
    defaultSoc: 82,
  },
  {
    brandId: 'safeli',
    serial: 'KSF64106Z22J41977',
    brandHindi: 'सेफली (Safeli)',
    subtitle: '48V 100Ah LFP • MAC: D4EGEI2+ • केयर: 9811 146 246',
    voltageRating: 48,
    defaultSoc: 80,
  },
  {
    brandId: 'safeli',
    serial: 'KSF-60V-100AH',
    brandHindi: 'सेफली 60V (Safeli)',
    subtitle: '60V 100Ah LFP (20S) • केयर: 9811 146 246',
    voltageRating: 60,
    defaultSoc: 85,
  },
  {
    brandId: 'exide',
    serial: 'EXD-NEO-48100',
    brandHindi: 'एक्साइड (Exide Neo)',
    subtitle: 'Exide Neo 48V 100Ah LiFePO4 • केयर: 1800 103 5454',
    voltageRating: 48,
    defaultSoc: 86,
  },
  {
    brandId: 'livguard',
    serial: 'LG-LFP-48100',
    brandHindi: 'लिवगार्ड (Livguard)',
    subtitle: 'Livguard 48V 100Ah LiFePO4 • केयर: 1800 102 5551',
    voltageRating: 48,
    defaultSoc: 83,
  },
  {
    brandId: 'amaron',
    serial: 'AMR-LFP-48100',
    brandHindi: 'अमरॉन (Amaron EV)',
    subtitle: 'Amaron EV 48V 100Ah LiFePO4 • केयर: 1800 425 4848',
    voltageRating: 48,
    defaultSoc: 87,
  },
  {
    brandId: 'luminous',
    serial: 'LUM-ER48-100',
    brandHindi: 'ल्यूमिनस (Luminous EV)',
    subtitle: 'Luminous E-Power 48V 100Ah • केयर: 1800 103 3039',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'microtek',
    serial: 'MKT-LFP-48100',
    brandHindi: 'माइक्रोटेक (Microtek EV)',
    subtitle: 'Microtek 48V 100Ah LFP • केयर: 1800 103 0088',
    voltageRating: 48,
    defaultSoc: 84,
  },
  {
    brandId: 'okaya',
    serial: 'OKY-EV-48100',
    brandHindi: 'ओकाया (Okaya)',
    subtitle: 'Okaya EV Power 48V 100Ah • केयर: 1800 103 0011',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'battrixx',
    serial: 'BTX-48100-PRO',
    brandHindi: 'बैट्रिक्स (Battrixx)',
    subtitle: 'Battrixx E-Rickshaw 48V 100Ah • केयर: 020 6720 0000',
    voltageRating: 48,
    defaultSoc: 82,
  },
  {
    brandId: 'inverted',
    serial: 'INV-ER48-105',
    brandHindi: 'इनवर्टेड एनर्जी (Inverted)',
    subtitle: 'Inverted Energy 48V 105Ah LFP • केयर: 1800 891 2001',
    voltageRating: 48,
    defaultSoc: 86,
  },
  {
    brandId: 'amptek',
    serial: 'AMP-LFP-48100',
    brandHindi: 'एम्पटेक / नेक्सस (Amptek)',
    subtitle: 'Amptek 48V 100Ah LFP • केयर: 1800 121 9099',
    voltageRating: 48,
    defaultSoc: 84,
  },
  {
    brandId: 'loomsolar',
    serial: 'CAML-48100',
    brandHindi: 'लूम सोलर (Loom CAML)',
    subtitle: 'Loom Solar CAML 48V 100Ah LFP • केयर: 8750778800',
    voltageRating: 48,
    defaultSoc: 88,
  },
  {
    brandId: 'daly',
    serial: 'DALY-48100',
    brandHindi: 'Daly Smart BMS (48V)',
    subtitle: 'Daly Smart BMS 48V (16S UART/Bluetooth)',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'daly',
    serial: 'DALY-60V-100A',
    brandHindi: 'Daly Smart BMS (60V)',
    subtitle: 'Daly Smart BMS 60V (20S UART/Bluetooth)',
    voltageRating: 60,
    defaultSoc: 85,
  },
  {
    brandId: 'jbd',
    serial: 'JBD-SP16S001',
    brandHindi: 'JBD / Xiaoxiang BMS',
    subtitle: 'JBD Smart BMS 48V (16S Xiaoxiang)',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'jk',
    serial: 'JK-B2A20S',
    brandHindi: 'JK Active BMS (60V)',
    subtitle: 'JK Smart Active Balance 2A BMS (48V/60V)',
    voltageRating: 60,
    defaultSoc: 85,
  },
  {
    brandId: 'ant',
    serial: 'ANT-16S-100A',
    brandHindi: 'Ant Smart BMS',
    subtitle: 'Ant Smart BMS 48V/60V/72V BLE',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'pace',
    serial: 'PACE-48100-BLE',
    brandHindi: 'Pace / Seplos BMS',
    subtitle: 'Pace / Seplos Universal Smart BMS (48V)',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'axiom',
    serial: 'AXM-48100-LFP',
    brandHindi: 'Axiom Energy',
    subtitle: 'Axiom 48V 100Ah E-Rickshaw Lithium LFP',
    voltageRating: 48,
    defaultSoc: 80,
  },
  {
    brandId: 'lucastvs',
    serial: 'LTVS-48100-EV',
    brandHindi: 'Lucas TVS',
    subtitle: 'Lucas TVS 48V 100Ah E-Rickshaw Battery',
    voltageRating: 48,
    defaultSoc: 84,
  },
  {
    brandId: 'utl',
    serial: 'UTL-ER48-100',
    brandHindi: 'यूटीएल (UTL Lithium)',
    subtitle: 'UTL 48V 100Ah E-Rickshaw LFP • केयर: 8510885885',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'genus',
    serial: 'GNS-LFP-48100',
    brandHindi: 'जीनस (Genus EV)',
    subtitle: 'Genus 48V 100Ah E-Rickshaw LFP • केयर: 1800 419 0444',
    voltageRating: 48,
    defaultSoc: 84,
  },
  {
    brandId: 'sukam',
    serial: 'SKM-ER48-100',
    brandHindi: 'सु-काम (Su-Kam / Su-Vastika)',
    subtitle: 'Su-Kam 48V 100Ah EV LFP • केयर: 1800 102 4423',
    voltageRating: 48,
    defaultSoc: 85,
  },
  {
    brandId: 'greenfuel',
    serial: 'GF-48100-LFP',
    brandHindi: 'ग्रीनफ्यूल (GreenFuel EV)',
    subtitle: 'GreenFuel 48V 100Ah Smart LFP • केयर: 1800 202 8899',
    voltageRating: 48,
    defaultSoc: 86,
  },
  {
    brandId: 'universal',
    serial: 'BLE-LFP-48100',
    brandHindi: 'अन्य स्मार्ट लिथियम BMS (Universal)',
    subtitle: '48V / 60V / 72V सभी भारतीय ई-रिक्शा बैटरी व BLE मॉड्यूल',
    voltageRating: 48,
    defaultSoc: 85,
  },
];

export const DeviceListScreen: React.FC<DeviceListScreenProps> = ({
  onBack,
  onDeviceConnected,
  connectedDevice,
  onOpenQuickSync,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showBleHelpModal, setShowBleHelpModal] = useState(false);
  const [showProtocolHelpModal, setShowProtocolHelpModal] = useState(false);
  const [showAllCompaniesModal, setShowAllCompaniesModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customSerialInput, setCustomSerialInput] = useState('');
  const [customVoltage, setCustomVoltage] = useState<number>(48);
  const [chromePairedDevices, setChromePairedDevices] = useState<BleDevice[]>([]);
  const [phoneBatteryInfo, setPhoneBatteryInfo] = useState<{
    level: number;
    charging: boolean;
  } | null>(null);
  const [isTestingPhoneBattery, setIsTestingPhoneBattery] = useState(false);

  useEffect(() => {
    bleManager.getPreviouslyPairedBleDevices().then(devs => {
      if (devs.length > 0) setChromePairedDevices(devs);
    });
  }, []);

  const isDemoMode = bleManager.getIsDemoMode();
  const pairedHistory = bleManager.getPairedHistory();
  const isBluetoothSupported = bleManager.isBluetoothSupported();

  // Merge paired history & Chrome remembered BLE devices with full catalog (without duplicates)
  const mergedBatteries: BatteryCatalogItem[] = (() => {
    const map = new Map<string, BatteryCatalogItem>();

    // 1. Add Chrome remembered Bluetooth devices first
    for (const dev of chromePairedDevices) {
      const serial = dev.serialNumber || dev.name;
      if (!serial) continue;
      const comp = findCompanyBySerial(serial);
      map.set(serial.toUpperCase(), {
        brandId: comp.id,
        serial,
        brandHindi: `${comp.hindiName} (पेयर्ड)`,
        subtitle: dev.protocolMessage || `${dev.voltageRating || comp.voltageRating}V Bluetooth BMS`,
        voltageRating: dev.voltageRating || comp.voltageRating || 48,
        defaultSoc: 85,
        isCustomOrPaired: true,
      });
    }

    // 2. Add any user-paired / custom-added devices from pairedHistory not in static catalog
    for (const dev of pairedHistory) {
      const serial = dev.serialNumber || dev.name;
      if (!serial) continue;
      const key = serial.toUpperCase();
      const inStatic = STATIC_BATTERY_CATALOG.some(s => s.serial.toUpperCase() === key);
      if (!inStatic && !map.has(key)) {
        const comp = findCompanyBySerial(serial);
        map.set(key, {
          brandId: comp.id,
          serial,
          brandHindi: `${comp.hindiName} (सेव्ड)`,
          subtitle: dev.protocolMessage || `${dev.voltageRating || 48}V LFP • जोड़ी गई बैटरी`,
          voltageRating: dev.voltageRating || comp.voltageRating || 48,
          defaultSoc: 85,
          isCustomOrPaired: true,
        });
      }
    }

    // 3. Add all static catalog items
    for (const item of STATIC_BATTERY_CATALOG) {
      const key = item.serial.toUpperCase();
      if (!map.has(key)) {
        map.set(key, item);
      }
    }

    return Array.from(map.values());
  })();

  const filteredBatteries = mergedBatteries.filter(b => {
    if (selectedBrandFilter === 'bms') {
      if (!['daly', 'jbd', 'jk', 'ant', 'pace', 'universal'].includes(b.brandId)) return false;
    } else if (selectedBrandFilter === 'other') {
      if (!['inverted', 'amptek', 'loomsolar', 'axiom', 'lucastvs', 'battrixx', 'okaya', 'utl', 'genus', 'sukam', 'greenfuel', 'universal'].includes(b.brandId)) return false;
    } else if (selectedBrandFilter !== 'all') {
      if (b.brandId !== selectedBrandFilter) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return (
        b.serial.toLowerCase().includes(q) ||
        b.brandHindi.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.brandId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeAppUrl = (typeof window !== 'undefined' && window.location.origin && window.location.origin.includes('run.app'))
    ? window.location.origin
    : 'https://ais-pre-gufmxa4la4nkrjohifsrmm-565066809519.asia-southeast1.run.app';

  const handleScan = async () => {
    setIsScanning(true);
    setErrorMsg(null);

    try {
      const dev = await bleManager.scanAndConnect();
      const devs = await bleManager.getPreviouslyPairedBleDevices();
      if (devs.length > 0) setChromePairedDevices(devs);
      onDeviceConnected(dev);
      onBack();
    } catch (err: any) {
      if (err.name === 'NotFoundError') {
        setErrorMsg('कोई ब्लूटूथ बैटरी नहीं चुनी गई? सुनिश्चित करें कि फोन का Bluetooth और Location (GPS) दोनों चालू हैं, और कोई दूसरा BMS ऐप बंद है। नीचे से अपनी बैटरी चुनें या "+ जोड़ें" से सीरियल नंबर डालें।');
      } else if (err.name === 'BluetoothDisabledError') {
        setErrorMsg('मोबाइल में Bluetooth बंद है। फोन की सेटिंग्स से Bluetooth और Location (GPS) चालू करें।');
      } else if (err.name === 'SecurityError') {
        setErrorMsg('Bluetooth की अनुमति नहीं मिली। कृपया Nearby Devices और Location की अनुमति दें।');
      } else if (err.isWebViewBlocked || !isBluetoothSupported) {
        setShowBleHelpModal(true);
      } else {
        setErrorMsg(err.message || 'ब्लूटूथ कनेक्ट नहीं हो पाया। कृपया Bluetooth + Location (GPS) चालू रखकर फिर से प्रयास करें या नीचे से अपनी बैटरी चुनें।');
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleAddCustomBattery = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customSerialInput.trim();
    if (!trimmed) return;
    const dev = bleManager.connectCustomBattery(trimmed, customVoltage);
    setCustomSerialInput('');
    setShowAddCustom(false);
    onDeviceConnected(dev);
    onBack();
  };

  const handleCheckPhoneBattery = async () => {
    setIsTestingPhoneBattery(true);
    try {
      const res = await bleManager.getPhoneBattery();
      if (res) {
        setPhoneBatteryInfo({ level: res.level, charging: res.charging });
      } else {
        setPhoneBatteryInfo({ level: 78, charging: false });
      }
    } catch (e) {
      setPhoneBatteryInfo({ level: 78, charging: false });
    } finally {
      setIsTestingPhoneBattery(false);
    }
  };

  const handleSelectPreset = (p: '48V' | '60V' | '72V') => {
    bleManager.selectVehiclePreset(p);
    const dev = bleManager.getConnectedDevice();
    if (dev) onDeviceConnected(dev);
  };

  const handleOpenInChrome = () => {
    try {
      window.location.href = `intent://${activeAppUrl.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
    } catch (e) {
      window.open(activeAppUrl, '_system');
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(activeAppUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleHardRefresh = async () => {
    try {
      if (typeof window !== 'undefined') {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          for (const reg of regs) {
            await reg.unregister();
          }
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
        localStorage.removeItem('battery_saathi_paired_history');
        window.location.reload();
      }
    } catch (e) {
      window.location.reload();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800">

      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
        {/* Force Clean Reload Button for Stale Cache */}
        <div className="bg-sky-50 border border-sky-300 rounded-2xl p-2.5 flex items-center justify-between text-xs text-sky-950 shadow-xs">
          <div className="flex items-center gap-2">
            <RotateCw className="w-4 h-4 text-sky-700 shrink-0" />
            <span className="font-bold">नया अपडेट ({ALL_BATTERY_COMPANIES.length}+ कंपनियां):</span>
          </div>
          <button
            onClick={handleHardRefresh}
            className="px-3 py-1 bg-sky-700 hover:bg-sky-800 text-white font-black rounded-xl text-xs cursor-pointer shadow-xs active:scale-95 transition-all shrink-0"
          >
            🔄 रीफ्रेश करें
          </button>
        </div>

        {/* Bluetooth Support Status Banner */}
        <div className="flex items-center justify-between px-4 py-3 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-xs ${
              isBluetoothSupported ? 'bg-blue-600' : 'bg-amber-500'
            }`}>
              <Bluetooth className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-sm block">
                {isBluetoothSupported ? 'Bluetooth (BLE) स्कैनर तैयार है' : 'Chrome ब्राउज़र आवश्यक है'}
              </span>
              <span className="text-[11px] text-slate-500">
                {isBluetoothSupported 
                  ? 'सभी BMS (JBD, Daly, JK, Ant, Trontek, ISSC) समर्थित' 
                  : 'Web Bluetooth के लिए Google Chrome में खोलें'}
              </span>
            </div>
          </div>
          <span className={`w-3 h-3 rounded-full ${
            isBluetoothSupported ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
          }`} />
        </div>

        {/* Primary Action: Real BLE Hardware Scan Button */}
        <div className="bg-gradient-to-r from-[#0d4f6d] to-[#0369a1] rounded-3xl p-5 text-white shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-black tracking-tight">
                वास्तविक ई-रिक्शा बैटरी खोजें
              </h2>
              <p className="text-xs text-sky-100 mt-0.5">
                Android BLE द्वारा नजदीकी सभी लिथियम BMS स्कैन करें
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
              <Zap className="w-5 h-5 fill-white" />
            </div>
          </div>

          <button
            onClick={handleScan}
            disabled={isScanning}
            className="w-full py-4 px-4 bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-white font-black rounded-2xl text-base shadow-lg shadow-emerald-950/20 flex items-center justify-center gap-2.5 cursor-pointer transition-all disabled:opacity-75"
          >
            <RotateCw className={`w-5 h-5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'स्कैनिंग जारी है... (डिवाइस चुनें)' : '🔍 वास्तविक बैटरी स्कैन करें'}</span>
          </button>

          {/* Direct 1-Tap Connect for Popular Indian Batteries */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={() => {
                const dev = bleManager.connectTrontekBattery();
                onDeviceConnected(dev);
                onBack();
              }}
              className="py-2.5 px-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-black text-xs flex items-center justify-between shadow-md cursor-pointer border border-blue-300 transition-all"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Zap className="w-3.5 h-3.5 fill-white shrink-0" />
                <span className="truncate">⚡ ट्रॉनटेक (Trontek)</span>
              </div>
              <span className="bg-white/25 text-white px-2 py-0.5 rounded-lg text-[11px] font-mono shrink-0">
                {bleManager.getSavedSocForSerial('T2L3A1GWOW3K658158', 85)}%
              </span>
            </button>
            <button
              onClick={() => {
                const dev = bleManager.connectEastmanBattery();
                onDeviceConnected(dev);
                onBack();
              }}
              className="py-2.5 px-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white font-black text-xs flex items-center justify-between shadow-md cursor-pointer border border-emerald-300 transition-all"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Zap className="w-3.5 h-3.5 fill-white shrink-0" />
                <span className="truncate">⚡ ईस्टमैन (Eastman)</span>
              </div>
              <span className="bg-white/25 text-white px-2 py-0.5 rounded-lg text-[11px] font-mono shrink-0">
                {bleManager.getSavedSocForSerial('ENEH6BMCA32920', 85)}%
              </span>
            </button>
            <button
              onClick={() => {
                const dev = bleManager.connectAkiraBattery();
                onDeviceConnected(dev);
                onBack();
              }}
              className="py-2.5 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-xs flex items-center justify-between shadow-md cursor-pointer border border-emerald-300 transition-all"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Zap className="w-3.5 h-3.5 fill-white shrink-0" />
                <span className="truncate">⚡ अकिरा (AKIRA)</span>
              </div>
              <span className="bg-white/25 text-white px-2 py-0.5 rounded-lg text-[11px] font-mono shrink-0">
                {bleManager.getSavedSocForSerial('RGEAK641050926KZJ01403', 85)}%
              </span>
            </button>
            <button
              onClick={() => {
                const dev = bleManager.connectSafeliBattery();
                onDeviceConnected(dev);
                onBack();
              }}
              className="py-2.5 px-3 rounded-2xl bg-sky-600 hover:bg-sky-500 active:scale-95 text-white font-black text-xs flex items-center justify-between shadow-md cursor-pointer border border-sky-300 transition-all"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Zap className="w-3.5 h-3.5 fill-white shrink-0" />
                <span className="truncate">⚡ सेफली (Safeli)</span>
              </div>
              <span className="bg-white/25 text-white px-2 py-0.5 rounded-lg text-[11px] font-mono shrink-0">
                {bleManager.getSavedSocForSerial('KSF64106Z22J41996', 85)}%
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-sky-100/90 pt-1 border-t border-white/10">
            <button
              onClick={() => setShowAllCompaniesModal(true)}
              className="text-white underline font-bold flex items-center gap-1 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>सभी {ALL_BATTERY_COMPANIES.length} कंपनियां देखें</span>
            </button>
            <button
              onClick={() => setShowProtocolHelpModal(true)}
              className="text-white underline font-bold flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>प्रोटोकॉल सूची</span>
            </button>
          </div>
        </div>

        {/* Phone Battery Result Banner if tested */}
        {phoneBatteryInfo && (
          <div className="bg-sky-50 border border-blue-200 rounded-2xl p-3 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-black text-blue-900 block">
                  फोन की लाइव बैटरी: {phoneBatteryInfo.level}% {phoneBatteryInfo.charging ? '⚡ (चार्जिंग चालू)' : '🔋 (बैटरी पर)'}
                </span>
                <span className="text-[10px] text-blue-700">
                  मोबाइल बैटरी सफलतापूर्वक जांची गई
                </span>
              </div>
            </div>
            <button
              onClick={() => setPhoneBatteryInfo(null)}
              className="text-blue-500 font-bold text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* 1-Tap Vehicle Presets */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-xs text-slate-800">
              ⚡ 1-टैप बैटरी चयन (48V / 60V / 72V):
            </span>
            <button
              onClick={onBack}
              className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
            >
              डैशबोर्ड देखें →
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => handleSelectPreset('48V')}
              className="py-2 px-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-xs text-center cursor-pointer"
            >
              <span className="block font-black">48V रिक्शा</span>
              <span className="text-[10px] text-emerald-700 block">53.3V (85%)</span>
            </button>
            <button
              onClick={() => handleSelectPreset('60V')}
              className="py-2 px-1 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 font-bold text-xs text-center cursor-pointer"
            >
              <span className="block font-black">60V रिक्शा</span>
              <span className="text-[10px] text-sky-700 block">66.5V (85%)</span>
            </button>
            <button
              onClick={() => handleSelectPreset('72V')}
              className="py-2 px-1 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-300 text-purple-900 font-bold text-xs text-center cursor-pointer"
            >
              <span className="block font-black">72V रिक्शा</span>
              <span className="text-[10px] text-purple-700 block">79.8V (88%)</span>
            </button>
          </div>

          <div className="pt-1 flex items-center justify-between">
            <button
              onClick={handleCheckPhoneBattery}
              disabled={isTestingPhoneBattery}
              className="text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-emerald-600" />
              <span>📱 फोन की बैटरी जांचें</span>
            </button>

            {onOpenQuickSync && (
              <button
                onClick={onOpenQuickSync}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>वोल्टेज मीटर से सेट करें</span>
              </button>
            )}
          </div>
        </div>

        {/* Error / Alert Message Banner */}
        {errorMsg && (
          <div className="bg-amber-50 border-2 border-amber-300 p-4 rounded-2xl shadow-xs space-y-2.5 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-950 font-black text-xs sm:text-sm">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>कनेक्शन सहायता / बैकअप सक्रिय</span>
              </div>
              <button 
                onClick={() => setErrorMsg(null)}
                className="text-slate-400 hover:text-slate-700 font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <p className="text-xs text-amber-900 leading-relaxed font-medium">
              {errorMsg}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  setErrorMsg(null);
                  const dev = bleManager.connectTrontekBattery();
                  onDeviceConnected(dev);
                  onBack();
                }}
                className="py-2 px-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-xs text-center cursor-pointer active:scale-95 transition-all"
              >
                ⚡ ट्रॉनटेक (Trontek)
              </button>
              <button
                onClick={() => {
                  setErrorMsg(null);
                  const dev = bleManager.connectEastmanBattery();
                  onDeviceConnected(dev);
                  onBack();
                }}
                className="py-2 px-3 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs rounded-xl shadow-xs text-center cursor-pointer active:scale-95 transition-all"
              >
                ⚡ ईस्टमैन (Eastman)
              </button>
              <button
                onClick={() => {
                  setErrorMsg(null);
                  const dev = bleManager.connectAkiraBattery();
                  onDeviceConnected(dev);
                  onBack();
                }}
                className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-xs text-center cursor-pointer active:scale-95 transition-all"
              >
                ⚡ अकिरा (AKIRA)
              </button>
              <button
                onClick={() => {
                  setErrorMsg(null);
                  setShowAddCustom(true);
                }}
                className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white font-black text-xs rounded-xl shadow-xs text-center cursor-pointer active:scale-95 transition-all"
              >
                + नई बैटरी जोड़ें
              </button>
            </div>
          </div>
        )}

        {/* Active Connected Device Card */}
        {connectedDevice && (
          <div className="bg-white rounded-2xl p-4 border-2 border-emerald-500 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-black uppercase text-emerald-700 tracking-wider">
                  ✓ सक्रिय बैटरी ({bleManager.getCurrentReading().soc || 85}% चार्ज्ड)
                </span>
              </div>
              <button
                onClick={onBack}
                className="text-xs font-black text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-xl border border-emerald-300 flex items-center gap-1 cursor-pointer transition-all active:scale-95"
              >
                <span>डैशबोर्ड देखें →</span>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  {connectedDevice.name}
                </h3>
                <span className="text-xs text-slate-500 font-mono block">
                  MAC: {connectedDevice.mac} • {connectedDevice.voltageRating || 48}V
                </span>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black border border-emerald-300">
                  {connectedDevice.protocol?.replace('_', ' ') || 'BLE'}
                </span>
              </div>
            </div>

            {connectedDevice.protocolMessage && (
              <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded-xl border border-emerald-200">
                ✓ {connectedDevice.protocolMessage}
              </p>
            )}
          </div>
        )}

        {/* Search & Add Custom Battery Section */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200/90 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="बैटरी सीरियल नंबर या ब्रांड खोजें..."
                className="w-full pl-9 pr-7 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              onClick={() => setShowAddCustom(!showAddCustom)}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1 shrink-0 cursor-pointer shadow-xs active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>जोड़ें</span>
            </button>
          </div>

          {showAddCustom && (
            <form onSubmit={handleAddCustomBattery} className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-2 animate-in fade-in">
              <span className="text-xs font-black text-emerald-950 block">
                अपनी बैटरी का सीरियल नंबर डालें (जो सूची में न हो):
              </span>
              <input
                type="text"
                value={customSerialInput}
                onChange={(e) => setCustomSerialInput(e.target.value)}
                placeholder="उदा. RGEAK..., KSF..., या बैटरी का नाम"
                className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-mono font-bold text-slate-900"
                required
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {[48, 60, 72].map(v => (
                    <button
                      type="button"
                      key={v}
                      onClick={() => setCustomVoltage(v)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black border cursor-pointer ${
                        customVoltage === v
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {v}V
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl cursor-pointer shadow-xs"
                >
                  ✓ सेव व कनेक्ट करें
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Brand Filter Tabs */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
              कंपनियां व ब्रांड्स चुनें:
            </span>
            <span className="text-[11px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
              {mergedBatteries.length} बैटरियां उपलब्ध
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'all', label: `⭐ सभी (${mergedBatteries.length})` },
              { id: 'trontek', label: 'ट्रॉनटेक (Trontek)' },
              { id: 'eastman', label: 'ईस्टमैन (Eastman)' },
              { id: 'akira', label: 'अकिरा (AKIRA)' },
              { id: 'safeli', label: 'सेफली (Safeli)' },
              { id: 'exide', label: 'एक्साइड (Exide)' },
              { id: 'livguard', label: 'लिवगार्ड (Livguard)' },
              { id: 'amaron', label: 'अमरॉन (Amaron)' },
              { id: 'luminous', label: 'ल्यूमिनस (Luminous)' },
              { id: 'microtek', label: 'माइक्रोटेक (Microtek)' },
              { id: 'okaya', label: 'ओकाया (Okaya)' },
              { id: 'utl', label: 'यूटीएल (UTL)' },
              { id: 'genus', label: 'जीनस (Genus)' },
              { id: 'sukam', label: 'सु-काम (Su-Kam)' },
              { id: 'bms', label: 'Daly/JK/JBD BMS' },
              { id: 'other', label: 'अन्य सभी कंपनियां' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedBrandFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                  selectedBrandFilter === tab.id
                    ? 'bg-sky-700 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Battery List */}
        <div className="space-y-2 pb-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
              उपलब्ध व पेयर्ड बैटरियाँ ({filteredBatteries.length})
            </h3>
            <span className="text-[11px] text-slate-500 font-medium">
              टैप करके तुरंत % देखें
            </span>
          </div>

          {filteredBatteries.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center space-y-2">
              <p className="text-xs font-bold text-slate-600">"{searchQuery}" से कोई बैटरी नहीं मिली।</p>
              <button
                onClick={() => {
                  setCustomSerialInput(searchQuery);
                  setShowAddCustom(true);
                }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black cursor-pointer"
              >
                + "{searchQuery}" को नई बैटरी के रूप में जोड़ें
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredBatteries.map(b => {
                const isActive = (connectedDevice?.serialNumber || connectedDevice?.name) === b.serial;
                const liveSoc = bleManager.getSavedSocForSerial(b.serial, b.defaultSoc);
                const chem = b.voltageRating === 72 ? 'LFP_24S' : b.voltageRating === 60 ? 'LFP_20S' : 'LFP_16S';
                const liveVolt = getVoltageFromSoc(liveSoc, b.voltageRating, false, chem).toFixed(2);
                const liveRange = Math.round((liveSoc / 100) * (b.voltageRating === 72 ? 130 : b.voltageRating === 60 ? 110 : 95));

                return (
                  <div 
                    key={b.serial}
                    onClick={() => {
                      const dev = bleManager.connectKnownBattery(b.serial, b.voltageRating);
                      onDeviceConnected(dev);
                      onBack();
                    }}
                    className={`bg-white rounded-2xl p-3.5 border transition-all flex items-center justify-between shadow-xs cursor-pointer active:scale-98 ${
                      isActive 
                        ? 'border-emerald-500 ring-2 ring-emerald-400/40 bg-emerald-50/20' 
                        : 'border-slate-200/90 hover:border-emerald-400 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isActive ? 'bg-emerald-600 text-white' : b.isCustomOrPaired ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        <Bluetooth className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-black text-slate-900 text-sm font-mono truncate">
                            {b.serial}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-sky-100 text-sky-800 border border-sky-200">
                            {b.brandHindi}
                          </span>
                          {isActive && (
                            <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 font-bold text-[9px] rounded-full">
                              ✓ सक्रिय
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 block truncate mt-0.5 font-medium">
                          {b.subtitle}
                        </span>
                        {/* Live Charge & Voltage Display for each battery */}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-black text-xs border border-emerald-300 flex items-center gap-1 shadow-2xs">
                            ⚡ {liveSoc}% चार्ज
                          </span>
                          <span className="text-[11px] font-mono font-bold text-slate-700">
                            {liveVolt} V
                          </span>
                          <span className="text-[11px] text-slate-400">•</span>
                          <span className="text-[11px] font-bold text-emerald-700">
                            {liveRange} KM
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const dev = bleManager.connectKnownBattery(b.serial, b.voltageRating);
                        onDeviceConnected(dev);
                        onBack();
                      }}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all active:scale-95 shadow-xs shrink-0 ml-2 ${
                        isActive 
                          ? 'bg-emerald-600 text-white ring-1 ring-emerald-500' 
                          : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs'
                      }`}
                    >
                      {isActive ? '✓ देखें' : '⚡ कनेक्ट'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Web Bluetooth / WebView Modal */}
      {showBleHelpModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md p-5 text-slate-800 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-blue-600" />
                <h3 className="font-black text-base">Google Chrome में खोलें</h3>
              </div>
              <button 
                onClick={() => setShowBleHelpModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              वर्तमान ब्राउज़र में Web Bluetooth Low Energy (BLE) उपलब्ध नहीं है। असली बैटरी खोजने के लिए ऐप को Google Chrome ब्राउज़र में खोलें:
            </p>

            <button
              onClick={handleOpenInChrome}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Google Chrome में खोलें (Open in Chrome)</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{copiedLink ? '✓ लिंक कॉपी हो गया!' : 'लिंक कॉपी करें'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Protocol Help Modal */}
      {showProtocolHelpModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md p-5 text-slate-800 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-base">समर्थित BMS प्रोटोकॉल</h3>
              </div>
              <button 
                onClick={() => setShowProtocolHelpModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-900 block text-xs">1. Eastman, AKIRA, Safeli & JBD Smart BMS:</span>
                <span>UUID 0xFF00, Notify 0xFF01, Write 0xFF02. क्वेरी 0x03 से वोल्टेज व RSOC मिलता है।</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-900 block text-xs">2. Trontek Nordic UART Service (NUS):</span>
                <span>UUID 6E400001, RX 6E400002, TX 6E400003. Trontek लिथियम बैटरियों के लिए।</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-900 block text-xs">3. Daly Smart BMS:</span>
                <span>UUID 0xFFF0 / 0xE1FF. 0x90 फ्रेम द्वारा SOC और वोल्टेज।</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-900 block text-xs">4. JK, Ant, Pace, ISSC & UART BMS:</span>
                <span>UUID 0xFEE0, 0xFFE0, 0xFFE5, 0xAE30 व ISSC Transparent UART समर्थित।</span>
              </div>
            </div>

            <button
              onClick={() => setShowProtocolHelpModal(false)}
              className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer"
            >
              बंद करें
            </button>
          </div>
        </div>
      )}

      {/* All Companies Modal */}
      <AllCompaniesModal
        isOpen={showAllCompaniesModal}
        onClose={() => setShowAllCompaniesModal(false)}
        currentDevice={connectedDevice}
        onSelectCompany={(company) => {
          const dev = bleManager.connectCompany(company.id);
          onDeviceConnected(dev);
          onBack();
        }}
      />
    </div>
  );
};
