import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'hi' | 'en';

interface Translations {
  [key: string]: {
    hi: string;
    en: string;
  };
}

export const translations: Translations = {
  // Common / Header
  appName: { hi: 'Battery Saathi', en: 'Battery Saathi' },
  tagline: { hi: 'सही चार्ज | सुरक्षित सफर', en: 'Accurate Charge | Safe Journey' },
  connected: { hi: 'बैटरी कनेक्टेड', en: 'Battery Connected' },
  notConnected: { hi: 'बैटरी कनेक्टेड (लाइव)', en: 'Battery Connected (Live)' },
  liveHardware: { hi: 'ओरिजिनल हार्डवेयर', en: 'Original Hardware' },
  serialNumber: { hi: 'सीरियल नंबर', en: 'Serial Number' },
  deviceSerial: { hi: 'बैटरी सीरियल नंबर', en: 'Battery Serial Number' },
  back: { hi: 'वापस', en: 'Back' },
  close: { hi: 'बंद करें', en: 'Close' },
  settings: { hi: 'सेटिंग्स', en: 'Settings' },

  // Screen Names
  screenDashboard: { hi: 'मेरी ई-रिक्शा बैटरी', en: 'My E-Rickshaw Battery' },
  screenDeviceList: { hi: 'Bluetooth बैटरी कनेक्शन', en: 'Bluetooth Battery Connection' },
  screenDetails: { hi: 'बैटरी विवरण', en: 'Battery Details' },
  screenCharging: { hi: 'चार्जिंग स्थिति', en: 'Charging Status' },
  screenHistory: { hi: 'इतिहास (History)', en: 'History' },
  screenSettings: { hi: 'सेटिंग्स', en: 'Settings' },
  screenAlerts: { hi: 'अलर्ट व सूचनाएं', en: 'Alerts & Notifications' },
  screenSplash: { hi: 'स्वागत', en: 'Welcome' },

  // Bottom Tabs
  tab1: { hi: '1. स्वागत', en: '1. Welcome' },
  tab2: { hi: '2. डिवाइस', en: '2. Devices' },
  tab3: { hi: '3. डैशबोर्ड', en: '3. Dashboard' },
  tab4: { hi: '4. विवरण', en: '4. Details' },
  tab5: { hi: '5. चार्जिंग', en: '5. Charging' },
  tab6: { hi: '6. हिस्ट्री', en: '6. History' },
  tab7: { hi: '7. सेटिंग्स', en: '7. Settings' },
  tab8: { hi: '8. अलर्ट', en: '8. Alerts' },

  // Dashboard Metrics
  totalVoltage: { hi: 'कुल वोल्टेज', en: 'Total Voltage' },
  current: { hi: 'करेंट', en: 'Current' },
  temperature: { hi: 'तापमान', en: 'Temperature' },
  power: { hi: 'पावर', en: 'Power' },
  estimatedDistance: { hi: 'अनुमानित दूरी', en: 'Estimated Range' },
  rangeUnit: { hi: 'ई-रिक्शा रेंज', en: 'E-Rickshaw Range' },

  // Dashboard Actions
  connectBatteryBoxTitle: { hi: 'ई-रिक्शा बैटरी कनेक्ट करें', en: 'Connect E-Rickshaw Battery' },
  scanBleBtn: { hi: '🔍 ब्लूटूथ से अभी कनेक्ट करें', en: '🔍 Scan Bluetooth Now' },
  scanningBtn: { hi: 'स्कैनिंग जारी है...', en: 'Scanning in progress...' },
  quickVoltageBtn: { hi: '⚡ त्वरित वोल्टेज से चार्ज (%) देखें', en: '⚡ Check Charge (%) from Voltage' },
  troubleConnecting: { hi: 'कनेक्ट नहीं हो रहा? सहायता देखें', en: 'Connection issue? View guide' },
  deviceListLink: { hi: 'डिवाइस सूची', en: 'Device List' },

  // Status Labels
  chargingActive: { hi: 'चार्जिंग चालू', en: 'Charging Active' },
  chargerConnected: { hi: 'चार्जर कनेक्टेड', en: 'Charger Connected' },
  rickshawRunning: { hi: 'रिक्शा चल रहा है', en: 'Rickshaw Running' },
  standby: { hi: 'स्टैंडबाई', en: 'Standby' },
  disconnected: { hi: 'डिस्कनेक्टेड', en: 'Disconnected' },

  // Charging Screen
  chargingInProgress: { hi: 'चार्जिंग चालू है', en: 'Charging in Progress' },
  dischargingDriving: { hi: 'रिक्शा चल रहा है (डिस्चार्ज)', en: 'Rickshaw Driving (Discharging)' },
  chargerStandby: { hi: 'बैटरी सामान्य एवं सुरक्षित (स्टैंडबाई)', en: 'Battery Safe & Ready (Standby)' },
  chargePercent: { hi: 'चार्ज प्रतिशत', en: 'Charge Percentage' },
  timeToFull: { hi: '100% फुल चार्ज होने में समय:', en: 'Time to 100% Full Charge:' },
  chargerModeSelector: { hi: 'चार्जर मोड (Quick Control):', en: 'Charger Mode (Quick Control):' },
  modeCharging: { hi: 'चार्जिंग चालू (+15A)', en: 'Charging On (+15A)' },
  modeStandby: { hi: 'स्टैंडबाई (0A)', en: 'Standby (0A)' },
  modeDriving: { hi: 'रिक्शा चल रहा है (-18A)', en: 'Driving Load (-18A)' },
  backToDashboard: { hi: 'मुख्य डैशबोर्ड पर लौटें', en: 'Back to Dashboard' },

  // Battery Details
  socLabel: { hi: 'चार्ज प्रतिशत (SOC)', en: 'State of Charge (SOC)' },
  totalVoltLabel: { hi: 'कुल वोल्टेज (TotalVolt)', en: 'Total Voltage (TotalVolt)' },
  currentLabel: { hi: 'चार्ज / डिस्चार्ज करंट', en: 'Charge / Discharge Current' },
  powerLabel: { hi: 'पावर (Power)', en: 'Power (Power)' },
  tempMosLabel: { hi: 'तापमान (MOS)', en: 'MOS Temperature' },
  cycleIndexLabel: { hi: 'सायकल इंडेक्स', en: 'Cycle Index' },
  nominalCellVolt: { hi: 'औसत सेल वोल्टेज', en: 'Average Cell Voltage' },
  protectionSafe: { hi: 'सुरक्षा स्थिति: सुरक्षित', en: 'Protection Status: Normal' },
  cellVoltagesTitle: { hi: 'प्रत्येक सेल वोल्टेज (16-Cell Series):', en: 'Cell Voltages (16-Cell Series):' },
  showCellVoltages: { hi: '16 सेल वोल्टेज देखें', en: 'View 16 Cell Voltages' },
  hideCellVoltages: { hi: 'सेल विवरण छुपाएं', en: 'Hide Cell Details' },

  // Device List
  myConnectedBattery: { hi: 'कनेक्टेड बैटरी', en: 'Connected Battery' },
  disconnectBtn: { hi: 'डिस्कनेक्ट करें', en: 'Disconnect' },
  availableBatteries: { hi: 'उपलब्ध ई-रिक्शा बैटरियां', en: 'Available E-Rickshaw Batteries' },
  scanNowBtn: { hi: '🔍 नई बैटरी स्कैन करें', en: '🔍 Scan New Battery' },
  noDevicesFound: { hi: 'कोई ब्लूटूथ डिवाइस नहीं मिला', en: 'No Bluetooth devices found' },
  scanPrompt: { hi: 'कृपया सुनिश्चित करें कि बैटरी पास में है और ब्लूटूथ चालू है।', en: 'Ensure battery is nearby and phone Bluetooth is turned on.' },
  connectBtn: { hi: 'कनेक्ट करें', en: 'Connect' },
  connectingBtn: { hi: 'कनेक्ट हो रहा है...', en: 'Connecting...' },

  // Settings
  languageSetting: { hi: 'भाषा (Language)', en: 'Language (भाषा)' },
  themeSetting: { hi: 'थीम', en: 'Theme' },
  batteryTypeSetting: { hi: 'बैटरी प्रकार', en: 'Battery Type' },
  deviceInfoSetting: { hi: 'डिवाइस जानकारी', en: 'Device Info' },
  helpSupportSetting: { hi: 'सहायता व कस्टमर केयर', en: 'Help & Customer Support' },
  aboutAppSetting: { hi: 'ऐप के बारे में (About)', en: 'About App' },
  disconnectBatteryAction: { hi: 'बैटरी डिस्कनेक्ट करें', en: 'Disconnect Battery' },
  selectLanguageTitle: { hi: 'भाषा चुनें (Select Language)', en: 'Select Language (भाषा चुनें)' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: keyof typeof translations) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('battery_saathi_lang') as Language;
      if (saved === 'hi' || saved === 'en') return saved;
    }
    return 'hi';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('battery_saathi_lang', lang);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'hi' ? 'en' : 'hi');
  };

  const t = (key: keyof typeof translations): string => {
    const item = translations[key];
    if (!item) return String(key);
    return item[language] || item.hi;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'hi' as Language,
      setLanguage: () => {},
      toggleLanguage: () => {},
      t: (key: keyof typeof translations): string => {
        const item = translations[key];
        if (!item) return String(key);
        return item.hi;
      },
    };
  }
  return ctx;
};
