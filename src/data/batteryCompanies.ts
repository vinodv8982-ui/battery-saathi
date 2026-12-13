import { BatteryChemistry, BleDevice } from '../types/battery';

export interface BatteryCompany {
  id: string;
  name: string;
  hindiName: string;
  tagline: string;
  brandColor: string;
  badgeBg: string;
  serialPrefixes: string[];
  defaultSerial: string;
  modelCode: string;
  voltageRating: number;
  ahCapacity: number;
  kwhCapacity: number;
  chemistry: BatteryChemistry;
  customerCare: string;
  warranty: string;
  specsHindi: string;
  isPopular?: boolean;
}

export const ALL_BATTERY_COMPANIES: BatteryCompany[] = [
  {
    id: 'trontek',
    name: 'Trontek Lithium',
    hindiName: 'ट्रॉनटेक (Trontek)',
    tagline: 'ई-रिक्शा चालकों का विश्वसनीय साथी',
    brandColor: '#2563eb',
    badgeBg: 'bg-blue-600',
    serialPrefixes: ['T2L', 'T1L', 'T3L', 'T4L', 'TRONTEK', 'TRON', 'TK-', 'TK48', 'TK60', 'TR48', 'TR60', 'TE48', 'TL48'],
    defaultSerial: 'T2L3A1JW0W1F600205',
    modelCode: 'TK-48100-LFP',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 890 2865',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah LiFePO4',
    isPopular: true,
  },
  {
    id: 'eastman',
    name: 'Eastman Lithium',
    hindiName: 'ईस्टमैन (Eastman)',
    tagline: 'भारत का अग्रणी ई-रिक्शा पावर',
    brandColor: '#059669',
    badgeBg: 'bg-emerald-600',
    serialPrefixes: ['ENEF', 'ENEH', 'ENEL', 'ENES', 'ENE', 'EM48', 'EM60', 'EM72', 'ET48', 'ET60', 'ELFP', 'EASTMAN'],
    defaultSerial: 'ENEF6BMCA01590',
    modelCode: 'EM-48V-100AH',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 120 7010',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah 16S LiFePO4',
    isPopular: true,
  },
  {
    id: 'akira',
    name: 'AKIRA (Ruchira Green Earth)',
    hindiName: 'अकिरा (AKIRA / Ruchira)',
    tagline: 'रुचिरा ग्रीन अर्थ - ज्यादा माइलेज, लंबा सफर',
    brandColor: '#16a34a',
    badgeBg: 'bg-green-600',
    serialPrefixes: ['RGEAK', 'RGE', 'AKIRA', 'RUCHIRA', 'BT-RGEAK', 'KZJ'],
    defaultSerial: 'RGEAK641050926KZJ01403',
    modelCode: 'RGEAK-48V-100AH',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 889 1415',
    warranty: '3 वर्ष वारंटी (3 Years Warranty)',
    specsHindi: '48V 100Ah LiFePO4 (Ruchira Green Earth)',
    isPopular: true,
  },
  {
    id: 'safeli',
    name: 'Safeli / feliSKY',
    hindiName: 'सेफली (Safeli / feliSKY)',
    tagline: 'ज्यादा माइलेज, ज्यादा भरोसा, ज्यादा उम्र',
    brandColor: '#0284c7',
    badgeBg: 'bg-sky-500',
    serialPrefixes: ['KSF', 'SR-KSF', 'M-KC', 'SAFELI', 'FELISKY'],
    defaultSerial: 'KSF64106Z22J41996',
    modelCode: 'M-KC2SJD041D00',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 6.0,
    chemistry: 'LFP_16S',
    customerCare: '9811 146 246',
    warranty: '3 वर्ष वारंटी (3 Years Warranty)',
    specsHindi: '48V / 60V लिथियम LiFePO4 (6.0 KWh / 100Ah)',
    isPopular: true,
  },
  {
    id: 'exide',
    name: 'Exide Neo / Super',
    hindiName: 'एक्साइड (Exide Neo)',
    tagline: 'भारत की सबसे पुरानी व भरोसेमंद बैटरी',
    brandColor: '#dc2626',
    badgeBg: 'bg-red-600',
    serialPrefixes: ['EXD', 'EXIDE', 'NEO', 'EXL'],
    defaultSerial: 'EXD-NEO-48100',
    modelCode: 'EXIDE-NEO-LFP',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 103 5454',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah LiFePO4 (Exide Neo)',
    isPopular: true,
  },
  {
    id: 'livguard',
    name: 'Livguard Lithium',
    hindiName: 'लिवगार्ड (Livguard)',
    tagline: 'दमदार परफॉर्मेंस, लंबा सफर',
    brandColor: '#ea580c',
    badgeBg: 'bg-orange-600',
    serialPrefixes: ['LG-', 'LG_', 'LGLFP', 'LGBMS', 'LIV', 'LIVGUARD', 'LIVFAST'],
    defaultSerial: 'LG-LFP-48100',
    modelCode: 'LG-SUPER-48',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 102 5551',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V / 60V 100Ah LiFePO4',
    isPopular: true,
  },
  {
    id: 'amaron',
    name: 'Amaron Lithium EV',
    hindiName: 'अमरॉन (Amaron EV)',
    tagline: 'लास्ट्स लॉन्ग, रियली लॉन्ग',
    brandColor: '#65a30d',
    badgeBg: 'bg-lime-600',
    serialPrefixes: ['AMR', 'AMARON', 'AR-'],
    defaultSerial: 'AMR-LFP-48100',
    modelCode: 'AMARON-EV-48',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 425 4848',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah Amaron Smart LiFePO4',
    isPopular: true,
  },
  {
    id: 'luminous',
    name: 'Luminous E-Power Lithium',
    hindiName: 'ल्यूमिनस (Luminous EV)',
    tagline: 'ई-रिक्शा के लिए हाई बैकअप पावर',
    brandColor: '#1d4ed8',
    badgeBg: 'bg-blue-700',
    serialPrefixes: ['LUM', 'LUMINOUS'],
    defaultSerial: 'LUM-ER48-100',
    modelCode: 'LUM-LFP-48100',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 103 3039',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah Luminous LiFePO4',
    isPopular: true,
  },
  {
    id: 'microtek',
    name: 'Microtek Lithium EV',
    hindiName: 'माइक्रोटेक (Microtek EV)',
    tagline: 'भरोसेमंद भारतीय ई-व्हीकल तकनीक',
    brandColor: '#0369a1',
    badgeBg: 'bg-sky-700',
    serialPrefixes: ['MKT', 'MICROTEK'],
    defaultSerial: 'MKT-LFP-48100',
    modelCode: 'MKT-EV-48100',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 103 0088',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah Microtek LiFePO4',
  },
  {
    id: 'okaya',
    name: 'Okaya Power',
    hindiName: 'ओकाया (Okaya)',
    tagline: 'विश्वसनीय जापानी तकनीक',
    brandColor: '#7c3aed',
    badgeBg: 'bg-purple-600',
    serialPrefixes: ['OKY', 'OKAYA'],
    defaultSerial: 'OKY-EV-48100',
    modelCode: 'OKY-ER-48V',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 103 0011',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah LiFePO4',
    isPopular: true,
  },
  {
    id: 'battrixx',
    name: 'Battrixx Lithium',
    hindiName: 'बैट्रिक्स (Battrixx)',
    tagline: 'ग्रीन मोबिलिटी का स्मार्ट पावर',
    brandColor: '#0d9488',
    badgeBg: 'bg-teal-600',
    serialPrefixes: ['BTX', 'BATTRIXX'],
    defaultSerial: 'BTX-48100-PRO',
    modelCode: 'BTX-48-100',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '020 6720 0000',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah Smart LiFePO4',
  },
  {
    id: 'inverted',
    name: 'Inverted Energy Lithium',
    hindiName: 'इनवर्टेड एनर्जी (Inverted)',
    tagline: 'मेड इन इंडिया स्मार्ट BMS बैटरी',
    brandColor: '#047857',
    badgeBg: 'bg-emerald-700',
    serialPrefixes: ['INV', 'INVERTED'],
    defaultSerial: 'INV-ER48-105',
    modelCode: 'INV-48V-105AH',
    voltageRating: 48,
    ahCapacity: 105,
    kwhCapacity: 5.38,
    chemistry: 'LFP_16S',
    customerCare: '1800 891 2001',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 105Ah Inverted LiFePO4',
  },
  {
    id: 'amptek',
    name: 'Amptek / Nexus EV',
    hindiName: 'एम्पटेक (Amptek EV)',
    tagline: 'हाई-पावर कमर्शियल रिक्शा बैटरी',
    brandColor: '#9333ea',
    badgeBg: 'bg-purple-700',
    serialPrefixes: ['AMP', 'AMPTEK', 'NEXUS'],
    defaultSerial: 'AMP-LFP-48100',
    modelCode: 'AMP-48-100',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 121 9099',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V / 60V 100Ah LiFePO4',
  },
  {
    id: 'axiom',
    name: 'Axiom Energy',
    hindiName: 'एक्सिओम (Axiom Energy)',
    tagline: 'ई-रिक्शा हेवी ड्यूटी लिथियम पैक',
    brandColor: '#0f766e',
    badgeBg: 'bg-teal-700',
    serialPrefixes: ['AXM', 'AXIOM'],
    defaultSerial: 'AXM-48100-LFP',
    modelCode: 'AXM-48-100',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '040 2715 5566',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah Axiom LiFePO4',
  },
  {
    id: 'lucastvs',
    name: 'Lucas TVS Lithium',
    hindiName: 'लूकस टीवीएस (Lucas TVS)',
    tagline: 'ऑटोमोटिव ग्रेड LFP बैटरी पैक',
    brandColor: '#1e40af',
    badgeBg: 'bg-blue-800',
    serialPrefixes: ['LTVS', 'LUCAS', 'TVS'],
    defaultSerial: 'LTVS-48100-EV',
    modelCode: 'LTVS-EV-48',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 425 0100',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah Lucas TVS LFP',
  },
  {
    id: 'loomsolar',
    name: 'Loom Solar CAML Lithium',
    hindiName: 'लूम सोलर (Loom Solar)',
    tagline: 'अल्ट्रा-फास्ट चार्जिंग LiFePO4',
    brandColor: '#be123c',
    badgeBg: 'bg-rose-700',
    serialPrefixes: ['LOOM', 'CAML'],
    defaultSerial: 'CAML-48100',
    modelCode: 'CAML-48-100',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '8750778800',
    warranty: '5 वर्ष वारंटी',
    specsHindi: '48V 100Ah CAML LiFePO4',
  },
  {
    id: 'utl',
    name: 'UTL Lithium EV',
    hindiName: 'यूटीएल (UTL Lithium)',
    tagline: 'ज्यादा बैकअप, कम चार्जिंग समय',
    brandColor: '#b45309',
    badgeBg: 'bg-amber-700',
    serialPrefixes: ['UTL', 'UTL-'],
    defaultSerial: 'UTL-ER48-100',
    modelCode: 'UTL-LFP-48100',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '8510885885',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah UTL LiFePO4',
  },
  {
    id: 'genus',
    name: 'Genus Innovation EV',
    hindiName: 'जीनस (Genus EV)',
    tagline: 'सुपर लॉन्ग लाइफ ई-रिक्शा बैटरी',
    brandColor: '#15803d',
    badgeBg: 'bg-green-700',
    serialPrefixes: ['GENUS', 'GNS', 'GEN-'],
    defaultSerial: 'GNS-LFP-48100',
    modelCode: 'GENUS-ER-48',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 419 0444',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah Genus LiFePO4',
  },
  {
    id: 'sukam',
    name: 'Su-Kam / Su-Vastika Lithium',
    hindiName: 'सु-काम / सु-वास्तिका (Su-Kam)',
    tagline: 'हैवी ड्यूटी कमर्शियल EV लिथियम',
    brandColor: '#0284c7',
    badgeBg: 'bg-sky-600',
    serialPrefixes: ['SUKAM', 'SUVASTIKA', 'SKM'],
    defaultSerial: 'SKM-ER48-100',
    modelCode: 'SUKAM-LFP-48',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 102 4423',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah Su-Kam LiFePO4',
  },
  {
    id: 'greenfuel',
    name: 'GreenFuel / Coslight EV',
    hindiName: 'ग्रीनफ्यूल / कॉसलाइट (GreenFuel)',
    tagline: 'स्मार्ट CAN/BLE कमर्शियल EV पैक',
    brandColor: '#166534',
    badgeBg: 'bg-green-800',
    serialPrefixes: ['GF-', 'GREENFUEL', 'COSLIGHT', 'COS-'],
    defaultSerial: 'GF-48100-LFP',
    modelCode: 'GF-EV-48100',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: '1800 202 8899',
    warranty: '3 वर्ष वारंटी',
    specsHindi: '48V 100Ah GreenFuel LFP',
  },
  {
    id: 'daly',
    name: 'Daly Smart BMS',
    hindiName: 'डेली स्मार्ट BMS (Daly)',
    tagline: 'विश्व का सबसे प्रसिद्ध स्मार्ट BMS',
    brandColor: '#b91c1c',
    badgeBg: 'bg-red-700',
    serialPrefixes: ['DL', 'DALY', 'DL-'],
    defaultSerial: 'DALY-48100',
    modelCode: 'DALY-UART-BLE',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: 'सपोर्ट: Daly Smart ऐप',
    warranty: 'स्मार्ट ब्लूटूथ BMS',
    specsHindi: '16S / 20S / 24S 100A स्मार्ट BMS',
    isPopular: true,
  },
  {
    id: 'jbd',
    name: 'JBD / Xiaoxiang BMS',
    hindiName: 'जेबीडी स्मार्ट BMS (JBD)',
    tagline: 'सटीक सेल बैलेंसिंग व टेलीमेट्री',
    brandColor: '#4f46e5',
    badgeBg: 'bg-indigo-600',
    serialPrefixes: ['JBD', 'SP16', 'SP20', 'SP24', 'XIAO', 'XIAOXIANG'],
    defaultSerial: 'JBD-SP16S001',
    modelCode: 'JBD-SP16S001',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: 'Xiaoxiang BMS सपोर्ट',
    warranty: 'स्मार्ट ब्लूटूथ BMS',
    specsHindi: '16S 100A JBD / Xiaoxiang BMS',
    isPopular: true,
  },
  {
    id: 'jk',
    name: 'JK Active Balancer BMS',
    hindiName: 'जेके एक्टिव बैलेंसर (JK)',
    tagline: 'एक्टिव 2A सेल बैलेंसर व प्रोटेक्शन',
    brandColor: '#0891b2',
    badgeBg: 'bg-cyan-600',
    serialPrefixes: ['JK', 'JKBMS', 'JK-'],
    defaultSerial: 'JK-B2A20S',
    modelCode: 'JK-B2A20S20P',
    voltageRating: 60,
    ahCapacity: 100,
    kwhCapacity: 6.4,
    chemistry: 'LFP_20S',
    customerCare: 'JK-BMS सपोर्ट',
    warranty: '2A एक्टिव बैलेंसर',
    specsHindi: '8S-24S 200A 2A एक्टिव बैलेंसर',
  },
  {
    id: 'ant',
    name: 'Ant Smart BMS',
    hindiName: 'एंट बीएमएस (Ant BMS)',
    tagline: 'कस्टम डिस्प्ले व हाई करंट क्षमता',
    brandColor: '#d97706',
    badgeBg: 'bg-amber-600',
    serialPrefixes: ['ANT', 'ANT-'],
    defaultSerial: 'ANT-16S-100A',
    modelCode: 'ANT-BLE-16S',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: 'Ant BMS सपोर्ट',
    warranty: 'स्मार्ट बीएमएस',
    specsHindi: '16S-24S 100A Ant BLE',
  },
  {
    id: 'pace',
    name: 'Pace / Seplos Smart BMS',
    hindiName: 'पेस / सेप्लोस (Pace/Seplos)',
    tagline: 'यूनिवर्सल LFP CAN/RS485/BLE पैक',
    brandColor: '#334155',
    badgeBg: 'bg-slate-700',
    serialPrefixes: ['PACE', 'SEPLOS', 'BMS-'],
    defaultSerial: 'PACE-48100-BLE',
    modelCode: 'PACE-16S-BLE',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: 'यूनिवर्सल BMS सपोर्ट',
    warranty: 'स्मार्ट लिथियम BMS',
    specsHindi: '48V / 60V / 72V यूनिवर्सल BMS',
  },
  {
    id: 'universal',
    name: 'Universal Smart Lithium BMS',
    hindiName: 'अन्य स्मार्ट लिथियम बैटरी (Universal)',
    tagline: 'सभी भारत निर्मित लिथियम BMS व BLE मॉड्यूल',
    brandColor: '#475569',
    badgeBg: 'bg-slate-600',
    serialPrefixes: ['BLE-', 'BT-', 'HM-10', 'JDY-', 'DX-BT', 'HC-08', 'FEASY', 'SMARTBMS', 'LFP'],
    defaultSerial: 'BLE-LFP-48100',
    modelCode: 'UNIV-48V-100AH',
    voltageRating: 48,
    ahCapacity: 100,
    kwhCapacity: 5.12,
    chemistry: 'LFP_16S',
    customerCare: 'यूनिवर्सल BMS सपोर्ट',
    warranty: 'स्मार्ट लिथियम पैक',
    specsHindi: '48V / 60V / 72V LiFePO4 / NMC',
  },
];

export function findCompanyBySerial(serial: string): BatteryCompany {
  const getCompany = (id: string) => ALL_BATTERY_COMPANIES.find(c => c.id === id) || ALL_BATTERY_COMPANIES[ALL_BATTERY_COMPANIES.length - 1];
  if (!serial) return getCompany('universal');
  const upper = serial.toUpperCase().trim();

  // Check voltage override suffixes like -60V or -72V
  const applyVoltageOverride = (base: BatteryCompany): BatteryCompany => {
    if (upper.includes('72V') || upper.includes('24S')) {
      return { ...base, voltageRating: 72, chemistry: 'LFP_24S', kwhCapacity: 7.68, specsHindi: `72V ${base.ahCapacity}Ah LiFePO4 (24S)` };
    }
    if (upper.includes('60V') || upper.includes('20S')) {
      return { ...base, voltageRating: 60, chemistry: 'LFP_20S', kwhCapacity: 6.4, specsHindi: `60V ${base.ahCapacity}Ah LiFePO4 (20S)` };
    }
    return base;
  };

  // 1. Trontek
  if (
    upper.includes('T2L') ||
    upper.includes('T1L') ||
    upper.includes('T3L') ||
    upper.includes('T4L') ||
    upper.includes('TRON') ||
    upper.startsWith('TK-') ||
    upper.startsWith('TK48') ||
    upper.startsWith('TK60') ||
    upper.startsWith('TR48') ||
    upper.startsWith('TR60') ||
    upper.startsWith('TE48') ||
    upper.startsWith('TL48')
  ) {
    return applyVoltageOverride(getCompany('trontek'));
  }

  // 2. Eastman
  if (
    upper.includes('ENEF') ||
    upper.includes('ENEH') ||
    upper.includes('ENEL') ||
    upper.includes('ENES') ||
    upper.startsWith('ENE') ||
    upper.includes('EM48') ||
    upper.includes('EM60') ||
    upper.includes('EM72') ||
    upper.startsWith('ET48') ||
    upper.startsWith('ET60') ||
    upper.includes('ELFP') ||
    upper.includes('EASTMAN')
  ) {
    return applyVoltageOverride(getCompany('eastman'));
  }

  // 3. AKIRA
  if (
    upper.includes('RGEAK') ||
    upper.includes('RGE') ||
    upper.includes('AKIRA') ||
    upper.includes('RUCHIRA') ||
    upper.includes('KZJ') ||
    upper.includes('EKAYA')
  ) {
    return applyVoltageOverride(getCompany('akira'));
  }

  // 4. Safeli
  if (
    upper.includes('KSF') ||
    upper.includes('SR-KSF') ||
    upper.includes('KC2') ||
    upper.includes('SAFELI') ||
    upper.includes('FELISKY') ||
    upper.includes('SELFI')
  ) {
    return applyVoltageOverride(getCompany('safeli'));
  }

  // 5. Exide
  if (upper.includes('EXD') || upper.includes('EXIDE') || upper.startsWith('NEO') || upper.startsWith('EXL')) {
    return applyVoltageOverride(getCompany('exide'));
  }

  // 6. Livguard
  if (
    upper.startsWith('LG-') ||
    upper.startsWith('LG_') ||
    upper.includes('LGLFP') ||
    upper.includes('LGBMS') ||
    upper.includes('LIVGUARD') ||
    upper.includes('LIVFAST')
  ) {
    return applyVoltageOverride(getCompany('livguard'));
  }

  // 7. Amaron
  if (upper.includes('AMR') || upper.includes('AMARON')) {
    return applyVoltageOverride(getCompany('amaron'));
  }

  // 8. Luminous
  if (upper.includes('LUM') || upper.includes('LUMINOUS')) {
    return applyVoltageOverride(getCompany('luminous'));
  }

  // 9. Microtek
  if (upper.includes('MKT') || upper.includes('MICROTEK')) {
    return applyVoltageOverride(getCompany('microtek'));
  }

  // 10. Okaya
  if (upper.includes('OKY') || upper.includes('OKAYA')) {
    return applyVoltageOverride(getCompany('okaya'));
  }

  // 11. Battrixx
  if (upper.includes('BTX') || upper.includes('BATTRIXX')) {
    return applyVoltageOverride(getCompany('battrixx'));
  }

  // 12. Inverted Energy
  if (upper.includes('INV') || upper.includes('INVERTED')) {
    return applyVoltageOverride(getCompany('inverted'));
  }

  // 13. Amptek / Nexus
  if (upper.includes('AMP') || upper.includes('NEXUS')) {
    return applyVoltageOverride(getCompany('amptek'));
  }

  // 14. Axiom
  if (upper.includes('AXM') || upper.includes('AXIOM')) {
    return applyVoltageOverride(getCompany('axiom'));
  }

  // 15. Lucas TVS
  if (upper.includes('LTVS') || upper.includes('LUCAS')) {
    return applyVoltageOverride(getCompany('lucastvs'));
  }

  // 16. Loom Solar
  if (upper.includes('LOOM') || upper.includes('CAML')) {
    return applyVoltageOverride(getCompany('loomsolar'));
  }

  // 17. UTL
  if (upper.includes('UTL')) {
    return applyVoltageOverride(getCompany('utl'));
  }

  // 18. Genus
  if (upper.includes('GENUS') || upper.startsWith('GNS')) {
    return applyVoltageOverride(getCompany('genus'));
  }

  // 19. Su-Kam
  if (upper.includes('SUKAM') || upper.includes('SUVASTIKA') || upper.startsWith('SKM')) {
    return applyVoltageOverride(getCompany('sukam'));
  }

  // 20. GreenFuel / Coslight
  if (upper.startsWith('GF-') || upper.includes('GREENFUEL') || upper.includes('COSLIGHT')) {
    return applyVoltageOverride(getCompany('greenfuel'));
  }

  // 21. Daly
  if (upper.startsWith('DL') || upper.includes('DALY')) {
    return applyVoltageOverride(getCompany('daly'));
  }

  // 22. JBD
  if (upper.includes('JBD') || upper.startsWith('SP') || upper.includes('XIAO')) {
    return applyVoltageOverride(getCompany('jbd'));
  }

  // 23. JK
  if (upper.includes('JK')) {
    return applyVoltageOverride(getCompany('jk'));
  }

  // 24. Ant
  if (upper.includes('ANT')) {
    return applyVoltageOverride(getCompany('ant'));
  }

  // 25. Pace / Seplos / Custom
  if (upper.includes('PACE') || upper.includes('SEPLOS') || upper.startsWith('BMS-')) {
    return applyVoltageOverride(getCompany('pace'));
  }

  return applyVoltageOverride(getCompany('universal'));
}

export function createBleDeviceForCompany(company: BatteryCompany, customSerial?: string): BleDevice {
  const serial = customSerial || company.defaultSerial;
  const isDaly = company.id === 'daly';
  const isAntJk = company.id === 'jk' || company.id === 'ant';

  return {
    id: serial,
    name: serial,
    serialNumber: serial,
    mac: serial.length > 8 ? serial.slice(-8) : 'BMS_BLE',
    rssi: -52,
    bars: 4,
    isConnected: true,
    bmsType: isDaly ? 'daly' : isAntJk ? 'ant' : 'jbd',
    protocol: isDaly ? 'DALY' : isAntJk ? 'ANT_JK' : 'JBD_EASTMAN',
    protocolSupported: true,
    protocolMessage: `${company.hindiName} सक्रिय (${company.specsHindi})`,
    isRealHardware: true,
    chemistry: company.chemistry,
    voltageRating: company.voltageRating,
    ahCapacity: company.ahCapacity,
    lastConnectedTime: new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }),
  };
}
