export type ScreenId = 
  | 'splash'         // 1. स्वागत पेज
  | 'device-list'    // 2. डिवाइस सूची
  | 'dashboard'      // 3. मुख्य डैशबोर्ड
  | 'details'        // 4. विस्तृत जानकारी
  | 'charging'       // 5. चार्जिंग स्थिति
  | 'history'        // 6. हिस्ट्री / रिकॉर्ड
  | 'settings'       // 7. सेटिंग्स
  | 'alerts';        // 8. अलर्ट / सूचना

export type BatteryChemistry = 
  | 'LFP_16S' // 48V LiFePO4 (16 Cells) - Most Common Indian E-Rickshaw
  | 'LFP_15S' // 48V LiFePO4 (15 Cells) - Eastman/Livguard
  | 'LFP_20S' // 60V LiFePO4 (20 Cells)
  | 'LFP_24S' // 72V LiFePO4 (24 Cells)
  | 'LFP_26S' // 84V LiFePO4 (26 Cells)
  | 'NMC_13S' // 48V Lithium-ion NMC (13 Cells)
  | 'NMC_14S'; // 48V Lithium-ion NMC (14 Cells)

export type ChargerOperatingMode = 'charging' | 'discharging' | 'standby';

export type BmsProtocolType = 
  | 'JBD_EASTMAN'   // JBD / Xiaoxiang / Eastman Smart BMS
  | 'DALY'          // Daly Smart BMS
  | 'TRONTEK_NUS'   // Trontek / Nordic UART BMS
  | 'ANT_JK'        // Ant / JK BMS
  | 'BLE_STANDARD'  // Standard Bluetooth SIG Battery Service
  | 'UNKNOWN';      // Connected but protocol unsupported / unknown

export interface BleDevice {
  id: string;
  name: string;
  serialNumber?: string;
  mac: string; // MAC address or Bluetooth device ID
  rssi: number; // dBm e.g. -65
  bars: number; // 1 to 4
  isConnected: boolean;
  bmsType: 'jbd' | 'daly' | 'ant' | 'generic';
  protocol: BmsProtocolType;
  protocolSupported: boolean;
  protocolMessage?: string;
  discoveredServices?: string[];
  characteristicUuids?: string[];
  isRealHardware: boolean;
  lastConnectedTime?: string;
  chemistry?: BatteryChemistry;
  voltageRating?: number;
  ahCapacity?: number;
}

export interface BmsReading {
  soc: number | null; // 0 - 100 % (null if no real data available)
  socSource: 'bms_register' | 'voltage_curve' | 'none'; // Where SOC came from
  voltage: number; // Total Voltage in Volts (0 if not connected/unknown)
  current: number; // Amps (positive = charging, negative = discharging, 0 = standby)
  power: number; // Watts
  tempMos: number; // MOS temperature in °C
  tempCells: number[]; // individual temperature sensors
  cycleIndex: number; // Battery cycle index
  cellVoltages: number[]; // individual cell voltages (empty if not provided by BMS)
  nominalCellVoltage: number; // average cell voltage
  isCharging: boolean; // Confirmed charging state
  isDischarging: boolean; // Confirmed discharging/driving state
  chargerMode: ChargerOperatingMode;
  chargerAmpRating?: number;
  estimatedMinutesToFull: number;
  estimatedRangeKm: number;
  lastUpdated: string;
  dataFreshness: 'live' | 'cached' | 'none';
  protectionStatus: 'safe' | 'warning' | 'error';
  protectionLabel: string;
  isRealData: boolean; // true ONLY when verified from real BMS hardware
}

export interface HistoryRecord {
  id: string;
  time: string;
  date: string;
  soc: number;
  voltage: number;
  current: number;
  tagColor: 'green' | 'yellow' | 'orange' | 'red';
  mode?: string;
}

export interface AlertNotification {
  id: string;
  title: string;
  subtitle: string;
  type: 'success' | 'warning' | 'danger' | 'info';
  timestamp: string;
  active: boolean;
}

export interface HexLogEntry {
  id: string;
  timestamp: string;
  direction: 'TX' | 'RX';
  command: string;
  hex: string;
  decodedInfo?: string;
}
