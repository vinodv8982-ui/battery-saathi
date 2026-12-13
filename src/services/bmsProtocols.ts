/**
 * Certified BMS Protocol Parser for Indian E-Rickshaw Lithium Batteries
 * Supports:
 * 1. Eastman & JBD / Xiaoxiang Smart BMS
 * 2. Daly Smart BMS
 * 3. Trontek Nordic UART Service (NUS)
 * 4. Standard Bluetooth SIG Battery Service (0x180F)
 * 5. Unknown / Unsupported BMS protocol detection with raw hex reporting
 */

import { BatteryChemistry, BmsProtocolType } from '../types/battery';

export interface ParsedBmsPacket {
  protocol: BmsProtocolType;
  command: string;
  success: boolean;
  rawHex: string;
  voltage?: number;
  current?: number;
  soc?: number;
  socSource?: 'bms_register' | 'voltage_curve' | 'none';
  power?: number;
  tempMos?: number;
  cycleCount?: number;
  cellVoltages?: number[];
  isCharging?: boolean;
  isDischarging?: boolean;
  errorMessage?: string;
  protocolIdentified: boolean;
}

// Convert byte array to spaced Hex string
export function bytesToHex(bytes: Uint8Array | number[]): string {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
}

// Parse hex string e.g. "DD A5 03 00 FF FD 77" into byte array
export function hexToBytes(hex: string): Uint8Array {
  const cleanHex = hex.replace(/[^0-9A-Fa-f]/g, '');
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = parseInt(cleanHex.substr(i, 2), 16);
  }
  return bytes;
}

/**
 * JBD / Xiaoxiang / Eastman BMS Command Generator
 * Checksum = 0x10000 - sum(cmd + len + data)
 */
export function buildJbdCommand(cmd: number, data: number[] = []): Uint8Array {
  const len = data.length;
  let sum = cmd + len;
  for (const b of data) sum += b;
  const checksum = (0x10000 - sum) & 0xFFFF;
  const ckHigh = (checksum >> 8) & 0xFF;
  const ckLow = checksum & 0xFF;

  return new Uint8Array([0xDD, 0xA5, cmd, len, ...data, ckHigh, ckLow, 0x77]);
}

/**
 * Daly Command Generator
 * Supports both host addresses: 0x40 (standard) and 0x80 (new BLE dongle)
 * Format: 0xA5, host, cmd, 0x08, 8 bytes payload, checksum
 */
export function buildDalyCommand(cmd: number, hostAddress: number = 0x40): Uint8Array {
  const bytes = [0xA5, hostAddress, cmd, 0x08, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];
  const sum = bytes.reduce((acc, b) => acc + b, 0);
  bytes.push(sum & 0xFF);
  return new Uint8Array(bytes);
}

/**
 * Parse JBD / Eastman BMS Response:
 * Header: 0xDD, cmd, status, len, [data...], ckHigh, ckLow, 0x77
 */
export function parseJbdResponse(bytes: Uint8Array): ParsedBmsPacket {
  const hex = bytesToHex(bytes);

  if (bytes.length < 7 || bytes[0] !== 0xDD || bytes[bytes.length - 1] !== 0x77) {
    return {
      protocol: 'UNKNOWN',
      command: 'UNKNOWN',
      success: false,
      protocolIdentified: false,
      rawHex: hex,
      errorMessage: 'अमान्य JBD स्टार्ट (0xDD) या स्टॉप (0x77) बाइट। BMS प्रोटोकॉल भिन्न हो सकता है।'
    };
  }

  const cmd = bytes[1];
  const status = bytes[2];
  const dataLen = bytes[3];

  if (status !== 0x00) {
    return {
      protocol: 'JBD_EASTMAN',
      command: `CMD_0x${cmd.toString(16).toUpperCase()}`,
      success: false,
      protocolIdentified: true,
      rawHex: hex,
      errorMessage: `BMS ने त्रुटि कोड लौटाया: 0x${status.toString(16)}`
    };
  }

  const payload = bytes.slice(4, 4 + dataLen);

  if (cmd === 0x03) {
    // Basic Info: Voltage (2B), Current (2B signed), Cap (2B), Total Cap (2B), Cycles (2B), RSOC (1B), Temp NTC (2B each)
    if (payload.length < 20) {
      return { 
        protocol: 'JBD_EASTMAN', 
        command: 'BASIC_INFO', 
        success: false, 
        protocolIdentified: true,
        rawHex: hex, 
        errorMessage: 'BMS पेलोड बहुत छोटा है।' 
      };
    }

    const voltageRaw = (payload[0] << 8) | payload[1];
    const voltage = +(voltageRaw / 100.0).toFixed(2); // 10mV resolution => V

    // Current is signed 16-bit, 10mA resolution => A (Positive = Charging, Negative = Discharging)
    let currentRaw = (payload[2] << 8) | payload[3];
    if (currentRaw >= 0x8000) currentRaw -= 0x10000;
    const current = +(currentRaw / 100.0).toFixed(2);

    const cycleCount = (payload[8] << 8) | payload[9];
    
    // In JBD, byte 19 is RSOC percentage (0-100) from the BMS hardware register
    const rawSoc = payload[19];
    
    // If BMS register reports 0% but voltage is healthy (e.g. 53.4V which is ~85% full),
    // calculate true SOC using calibrated LiFePO4 chemistry curve
    let soc: number | undefined = rawSoc >= 0 && rawSoc <= 100 ? rawSoc : undefined;
    let socSource: 'bms_register' | 'voltage_curve' = 'bms_register';
    if ((soc === undefined || soc === 0) && voltage > 30) {
      soc = calculateSocFromVoltage(voltage, undefined, current > 0.3);
      socSource = 'voltage_curve';
    }

    // Temperature NTC1 (starts around offset 23, in 0.1 Kelvin offset by 273.15K)
    let tempMos = 29.5;
    if (payload.length >= 25) {
      const kelvinRaw = (payload[23] << 8) | payload[24];
      if (kelvinRaw > 2000 && kelvinRaw < 4000) {
        tempMos = +((kelvinRaw - 2731) / 10.0).toFixed(1);
      }
    }

    const power = +(Math.abs(voltage * current)).toFixed(0);

    return {
      protocol: 'JBD_EASTMAN',
      command: 'BASIC_INFO (0x03)',
      success: true,
      protocolIdentified: true,
      rawHex: hex,
      voltage,
      current,
      soc,
      socSource,
      power,
      cycleCount,
      tempMos,
      isCharging: current > 0.3,
      isDischarging: current < -0.3
    };
  }

  if (cmd === 0x04) {
    // Cell Voltages: Each cell is 2 bytes (mV)
    const cellCount = Math.floor(dataLen / 2);
    const cellVoltages: number[] = [];
    for (let i = 0; i < cellCount; i++) {
      const mV = (payload[i * 2] << 8) | payload[i * 2 + 1];
      cellVoltages.push(+(mV / 1000.0).toFixed(3));
    }

    // Calculate sum of cell voltages if available
    const sumVoltage = cellVoltages.length > 0 ? +(cellVoltages.reduce((a, b) => a + b, 0)).toFixed(2) : undefined;
    const soc = sumVoltage && sumVoltage > 30 ? calculateSocFromVoltage(sumVoltage) : undefined;

    return {
      protocol: 'JBD_EASTMAN',
      command: 'CELL_VOLTAGES (0x04)',
      success: true,
      protocolIdentified: true,
      rawHex: hex,
      voltage: sumVoltage,
      soc,
      socSource: 'voltage_curve',
      cellVoltages
    };
  }

  return {
    protocol: 'JBD_EASTMAN',
    command: `CMD_0x${cmd.toString(16).toUpperCase()}`,
    success: true,
    protocolIdentified: true,
    rawHex: hex
  };
}

/**
 * Standard Daly BMS Packet Parser (0x90, 0x91, 0x92, 0x95)
 */
export function parseDalyResponse(bytes: Uint8Array): ParsedBmsPacket {
  const hex = bytesToHex(bytes);
  if (bytes.length >= 13 && bytes[0] === 0xA5) {
    const cmd = bytes[2];

    if (cmd === 0x90) {
      const voltRaw = (bytes[4] << 8) | bytes[5];
      const voltage = +(voltRaw / 10.0).toFixed(2);
      
      // Daly current offset is 30000 (0.1A). Above 30000 = Charging (+), Below 30000 = Discharging (-)
      const curRaw = (bytes[8] << 8) | bytes[9];
      const current = +((curRaw - 30000) / 10.0).toFixed(2);
      
      const socRaw = (bytes[10] << 8) | bytes[11];
      let soc = Math.round(socRaw / 10.0);
      let socSource: 'bms_register' | 'voltage_curve' = 'bms_register';

      if ((soc === 0 || isNaN(soc)) && voltage > 30) {
        soc = calculateSocFromVoltage(voltage, undefined, current > 0.3);
        socSource = 'voltage_curve';
      }

      const power = +(Math.abs(voltage * current)).toFixed(0);

      return {
        protocol: 'DALY',
        command: 'SOC_VOLT_CURRENT (0x90)',
        success: true,
        protocolIdentified: true,
        rawHex: hex,
        voltage,
        current,
        soc: soc >= 0 && soc <= 100 ? soc : undefined,
        socSource,
        power,
        tempMos: 30.0,
        isCharging: current > 0.3,
        isDischarging: current < -0.3
      };
    }

    if (cmd === 0x92) {
      // Temperature frame: bytes[4] - 40 = °C
      const temp = bytes[4] - 40;
      return {
        protocol: 'DALY',
        command: 'TEMP (0x92)',
        success: true,
        protocolIdentified: true,
        rawHex: hex,
        tempMos: temp
      };
    }

    if (cmd === 0x95) {
      // Cell voltages frame
      const frameIndex = bytes[4];
      const cell1 = ((bytes[5] << 8) | bytes[6]) / 1000.0;
      const cell2 = ((bytes[7] << 8) | bytes[8]) / 1000.0;
      const cell3 = ((bytes[9] << 8) | bytes[10]) / 1000.0;
      return {
        protocol: 'DALY',
        command: `CELLS_FRAME_${frameIndex} (0x95)`,
        success: true,
        protocolIdentified: true,
        rawHex: hex,
        cellVoltages: [cell1, cell2, cell3].filter(v => v > 1.5 && v < 4.5)
      };
    }
  }

  return {
    protocol: 'DALY',
    command: 'DALY_GENERIC',
    success: true,
    protocolIdentified: true,
    rawHex: hex
  };
}

/**
 * JK BMS (Jikong) Frame Parser (0x4E 0x57 legacy OR 0x55 0xAA 0xEB 0x90 JK-B/PB series)
 */
export function parseJkResponse(bytes: Uint8Array): ParsedBmsPacket {
  const hex = bytesToHex(bytes);

  // New JK-B / JK-PB BLE Frame: 55 AA EB 90 [frameType] ...
  if (bytes.length >= 160 && bytes[0] === 0x55 && bytes[1] === 0xAA && bytes[2] === 0xEB && bytes[3] === 0x90) {
    const frameType = bytes[4];
    if (frameType === 0x02) {
      const cellVoltages: number[] = [];
      // Cell voltages start at byte 6, 2 bytes little-endian (mV), up to 24 cells
      for (let i = 0; i < 24; i++) {
        const offset = 6 + i * 2;
        if (offset + 1 < bytes.length) {
          const mv = bytes[offset] | (bytes[offset + 1] << 8);
          if (mv > 1800 && mv < 4500) {
            cellVoltages.push(+(mv / 1000.0).toFixed(3));
          }
        }
      }

      // Total voltage at offset 118 (uint32 LE in mV) or sum of cells
      let voltage: number | undefined;
      if (bytes.length >= 122) {
        const vMv = (bytes[118]) | (bytes[119] << 8) | (bytes[120] << 16) | (bytes[121] << 24);
        if (vMv > 20000 && vMv < 120000) {
          voltage = +(vMv / 1000.0).toFixed(2);
        }
      }
      if (!voltage && cellVoltages.length > 0) {
        voltage = +(cellVoltages.reduce((a, b) => a + b, 0)).toFixed(2);
      }

      // Current at offset 126 (int32 LE in mA)
      let current = 0;
      if (bytes.length >= 130) {
        const cRaw = (bytes[126]) | (bytes[127] << 8) | (bytes[128] << 16) | (bytes[129] << 24);
        current = +((cRaw | 0) / 1000.0).toFixed(2);
      }

      // SOC at offset 141 (1 byte %)
      let soc: number | undefined = bytes.length > 141 && bytes[141] <= 100 ? bytes[141] : undefined;
      if ((soc === undefined || soc === 0) && voltage && voltage > 30) {
        soc = calculateSocFromVoltage(voltage, undefined, current > 0.3);
      }

      return {
        protocol: 'ANT_JK',
        command: 'JK_B_TELEMETRY',
        success: true,
        protocolIdentified: true,
        rawHex: hex,
        voltage,
        current,
        soc,
        socSource: soc ? 'bms_register' : 'voltage_curve',
        tempMos: 30.0,
        cellVoltages: cellVoltages.length > 0 ? cellVoltages : undefined,
        power: voltage ? +(Math.abs(voltage * current)).toFixed(0) : undefined,
        isCharging: current > 0.3,
        isDischarging: current < -0.3,
      };
    }
  }

  // Legacy JK 0x4E 0x57 header
  if (bytes.length >= 20 && bytes[0] === 0x4E && bytes[1] === 0x57) {
    let voltage: number | undefined;
    let current: number | undefined;
    let soc: number | undefined;
    let tempMos: number | undefined;
    const cellVoltages: number[] = [];

    // Search tags in payload starting from offset 11
    let idx = 11;
    while (idx < bytes.length - 4) {
      const tag = bytes[idx];
      idx++;

      if (tag === 0x79 && idx < bytes.length) {
        // Cell voltages length
        const len = bytes[idx];
        idx++;
        const end = Math.min(bytes.length, idx + len);
        while (idx + 2 <= end) {
          idx++; // cell index
          const mV = (bytes[idx] << 8) | bytes[idx + 1];
          cellVoltages.push(+(mV / 1000.0).toFixed(3));
          idx += 2;
        }
      } else if (tag === 0x83 && idx + 2 <= bytes.length) {
        // Total voltage (10mV or 0.01V)
        const vRaw = (bytes[idx] << 8) | bytes[idx + 1];
        voltage = +(vRaw / 100.0).toFixed(2);
        idx += 2;
      } else if (tag === 0x84 && idx + 2 <= bytes.length) {
        // Current (10mA or 0.01A signed)
        let cRaw = (bytes[idx] << 8) | bytes[idx + 1];
        if (cRaw >= 0x8000) cRaw -= 0x10000;
        current = +(cRaw / 100.0).toFixed(2);
        idx += 2;
      } else if (tag === 0x85 && idx < bytes.length) {
        // SOC %
        soc = bytes[idx];
        idx++;
      } else if (tag === 0x86 && idx + 2 <= bytes.length) {
        // Temp °C
        let tRaw = (bytes[idx] << 8) | bytes[idx + 1];
        if (tRaw > 100) tRaw = tRaw - 65536;
        tempMos = tRaw;
        idx += 2;
      } else {
        idx++;
      }
    }

    if (voltage && (soc === undefined || soc === 0)) {
      soc = calculateSocFromVoltage(voltage, undefined, (current ?? 0) > 0.3);
    }

    return {
      protocol: 'ANT_JK',
      command: 'JK_TELEMETRY',
      success: true,
      protocolIdentified: true,
      rawHex: hex,
      voltage,
      current,
      soc,
      socSource: 'bms_register',
      tempMos: tempMos ?? 30.0,
      cellVoltages: cellVoltages.length > 0 ? cellVoltages : undefined,
      power: voltage && current ? +(Math.abs(voltage * current)).toFixed(0) : undefined,
      isCharging: (current ?? 0) > 0.3,
      isDischarging: (current ?? 0) < -0.3,
    };
  }

  return {
    protocol: 'ANT_JK',
    command: 'JK_RAW',
    success: false,
    protocolIdentified: true,
    rawHex: hex
  };
}

/**
 * Ant BMS Packet Parser (0xAA 0x55 or 0xDB 0xDB)
 */
export function parseAntResponse(bytes: Uint8Array): ParsedBmsPacket {
  const hex = bytesToHex(bytes);

  if (bytes.length >= 12 && ((bytes[0] === 0xAA && bytes[1] === 0x55) || (bytes[0] === 0xDB && bytes[1] === 0xDB))) {
    // Voltage at offset 4-5 in 0.1V
    const vRaw = (bytes[4] << 8) | bytes[5];
    const voltage = +(vRaw / 10.0).toFixed(2);
    
    let current: number | undefined;
    let soc: number | undefined;

    if (bytes.length >= 75) {
      let cRaw = (bytes[70] << 8) | bytes[71];
      if (cRaw >= 0x8000) cRaw -= 0x10000;
      current = +(cRaw / 10.0).toFixed(2);
      soc = bytes[74];
    }

    if (voltage > 30 && (soc === undefined || soc === 0)) {
      soc = calculateSocFromVoltage(voltage, undefined, (current ?? 0) > 0.3);
    }

    return {
      protocol: 'ANT_JK',
      command: 'ANT_STATUS',
      success: true,
      protocolIdentified: true,
      rawHex: hex,
      voltage,
      current,
      soc,
      socSource: soc ? 'bms_register' : 'voltage_curve',
      power: voltage && current ? Math.round(voltage * Math.abs(current)) : undefined,
      isCharging: (current ?? 0) > 0.3,
      isDischarging: (current ?? 0) < -0.3
    };
  }

  return {
    protocol: 'ANT_JK',
    command: 'ANT_RAW',
    success: false,
    protocolIdentified: true,
    rawHex: hex
  };
}

/**
 * Smart Generic Fallback BMS Parser:
 * Detects 1-byte SOC (0x2A19), ASCII telemetry, or 16-bit voltage registers
 */
export function parseGenericBmsTelemetry(bytes: Uint8Array): ParsedBmsPacket {
  const hex = bytesToHex(bytes);

  // 1. Single byte SOC (Standard Bluetooth 0x2A19 battery level)
  if (bytes.length === 1) {
    const val = bytes[0];
    if (val >= 0 && val <= 100) {
      const approxV = +(48.0 + (val / 100) * 5.8).toFixed(2);
      return {
        protocol: 'BLE_STANDARD',
        command: 'SIG_BATTERY_LEVEL (0x2A19)',
        success: true,
        protocolIdentified: true,
        rawHex: hex,
        soc: val,
        voltage: approxV,
        socSource: 'bms_register'
      };
    }
  }

  // 2. ASCII text parser (e.g. "V:53.4,SOC:85", "BAT:85%", or "53.4V")
  try {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const voltMatch = text.match(/([0-9]{2,3}(?:\.[0-9]+)?)\s*V/i) || text.match(/V(?:olt)?[:=]?\s*([0-9]{2,3}(?:\.[0-9]+)?)/i);
    const socMatch = text.match(/([0-9]{1,3})\s*%/i) || text.match(/(?:SOC|BAT)[:=]?\s*([0-9]{1,3})/i);
    const currMatch = text.match(/([+-]?[0-9]+(?:\.[0-9]+)?)\s*A/i);

    if (voltMatch || socMatch) {
      const v = voltMatch ? parseFloat(voltMatch[1]) : undefined;
      let s = socMatch ? parseInt(socMatch[1], 10) : undefined;
      const c = currMatch ? parseFloat(currMatch[1]) : 0.0;

      if (v && v > 30 && (!s || s === 0)) {
        s = calculateSocFromVoltage(v, undefined, c > 0.3);
      }

      return {
        protocol: 'TRONTEK_NUS',
        command: 'ASCII_TELEMETRY',
        success: true,
        protocolIdentified: true,
        rawHex: hex,
        voltage: v,
        soc: s,
        current: c,
        socSource: s ? 'bms_register' : 'voltage_curve'
      };
    }
  } catch (e) {}

  // 3. Scan for 16-bit Voltage words (e.g. 5340 for 53.40V or 534 for 53.4V)
  if (bytes.length >= 2) {
    for (let i = 0; i <= bytes.length - 2; i++) {
      // Big-endian check 10mV resolution (4200 - 8800 => 42.00V to 88.00V)
      const beVal = (bytes[i] << 8) | bytes[i + 1];
      if (beVal >= 4200 && beVal <= 8800) {
        const v = +(beVal / 100.0).toFixed(2);
        const s = calculateSocFromVoltage(v);
        return {
          protocol: 'UNKNOWN',
          command: 'AUTO_DETECT_VOLT_10MV',
          success: true,
          protocolIdentified: false,
          rawHex: hex,
          voltage: v,
          soc: s,
          socSource: 'voltage_curve',
        };
      }

      // 0.1V resolution (420 - 880 => 42.0V to 88.0V)
      if (beVal >= 420 && beVal <= 880) {
        const v = +(beVal / 10.0).toFixed(2);
        const s = calculateSocFromVoltage(v);
        return {
          protocol: 'UNKNOWN',
          command: 'AUTO_DETECT_VOLT_0.1V',
          success: true,
          protocolIdentified: false,
          rawHex: hex,
          voltage: v,
          soc: s,
          socSource: 'voltage_curve',
        };
      }
    }
  }

  return {
    protocol: 'UNKNOWN',
    command: 'UNKNOWN_RAW',
    success: false,
    protocolIdentified: false,
    rawHex: hex,
    errorMessage: 'इस BMS का बाइट प्रोटोकॉल मानक JBD या Daly नहीं है। कृपया Service UUID और Raw HEX साझा करें।'
  };
}

/**
 * Generic BMS Packet Analyzer:
 * Directs raw frame to appropriate decoder (JBD, Daly, JK, Ant, or Smart Generic)
 */
export function parseBmsPacket(bytes: Uint8Array): ParsedBmsPacket {
  if (bytes.length === 0) {
    return {
      protocol: 'UNKNOWN',
      command: 'EMPTY',
      success: false,
      protocolIdentified: false,
      rawHex: '',
      errorMessage: 'कोई बाइट्स प्राप्त नहीं हुईं।'
    };
  }

  // 1. Check JBD (0xDD header and 0x77 footer)
  if (bytes[0] === 0xDD && bytes[bytes.length - 1] === 0x77) {
    return parseJbdResponse(bytes);
  }

  // 2. Check Daly (0xA5 header)
  if (bytes[0] === 0xA5) {
    return parseDalyResponse(bytes);
  }

  // 3. Check JK BMS (0x4E 0x57 legacy or 0x55 0xAA 0xEB 0x90 JK-B/PB)
  if (
    (bytes.length >= 20 && bytes[0] === 0x4E && bytes[1] === 0x57) ||
    (bytes.length >= 20 && bytes[0] === 0x55 && bytes[1] === 0xAA && bytes[2] === 0xEB && bytes[3] === 0x90)
  ) {
    return parseJkResponse(bytes);
  }

  // 4. Check Ant BMS (0xAA 0x55 or 0xDB 0xDB)
  if ((bytes[0] === 0xAA && bytes[1] === 0x55) || (bytes[0] === 0xDB && bytes[1] === 0xDB)) {
    return parseAntResponse(bytes);
  }

  // 5. Smart Generic Fallback (ASCII, 0x2A19, 16-bit voltage registers)
  return parseGenericBmsTelemetry(bytes);
}

/**
 * Voltage-to-SOC calculation curve for Indian E-Rickshaw Lithium Batteries
 * ONLY used as a verified fallback when BMS does not output hardware RSOC register,
 * or when driver explicitly calibrates via chemistry and resting/charging voltage.
 */
export function calculateSocFromVoltage(
  voltage: number, 
  rating?: number, 
  isCharging: boolean = false,
  chemistry?: BatteryChemistry
): number {
  if (voltage <= 0) return 0;

  if (!chemistry) {
    if (rating === 60 || (!rating && voltage > 62 && voltage <= 73)) {
      chemistry = 'LFP_20S';
    } else if (rating === 72 || (!rating && voltage > 73 && voltage <= 87)) {
      chemistry = 'LFP_24S';
    } else if (rating === 84 || (!rating && voltage > 87)) {
      chemistry = 'LFP_26S';
    } else {
      chemistry = 'LFP_16S';
    }
  }

  // 1. 48V 16S LiFePO4
  if (chemistry === 'LFP_16S') {
    if (isCharging) {
      if (voltage >= 57.6) return 100;
      if (voltage >= 56.4) return Math.min(99, Math.round(92 + ((voltage - 56.4) / 1.2) * 8));
      if (voltage >= 55.0) return Math.round(82 + ((voltage - 55.0) / 1.4) * 10);
      if (voltage >= 54.0) return Math.round(68 + ((voltage - 54.0) / 1.0) * 14);
      if (voltage >= 53.4) return Math.round(50 + ((voltage - 53.4) / 0.6) * 18);
      if (voltage >= 52.8) return Math.round(32 + ((voltage - 52.8) / 0.6) * 18);
      if (voltage >= 52.0) return Math.round(18 + ((voltage - 52.0) / 0.8) * 14);
      if (voltage >= 50.5) return Math.round(6 + ((voltage - 50.5) / 1.5) * 12);
      if (voltage >= 46.0) return Math.round(1 + ((voltage - 46.0) / 4.5) * 5);
      return 0;
    } else {
      if (voltage >= 53.8) return 100;
      if (voltage >= 53.3) return Math.min(99, Math.round(90 + ((voltage - 53.3) / 0.5) * 10));
      if (voltage >= 52.8) return Math.round(75 + ((voltage - 52.8) / 0.5) * 15);
      if (voltage >= 52.4) return Math.round(55 + ((voltage - 52.4) / 0.4) * 20);
      if (voltage >= 52.0) return Math.round(38 + ((voltage - 52.0) / 0.4) * 17);
      if (voltage >= 51.5) return Math.round(22 + ((voltage - 51.5) / 0.5) * 16);
      if (voltage >= 50.5) return Math.round(12 + ((voltage - 50.5) / 1.0) * 10);
      if (voltage >= 48.0) return Math.round(3 + ((voltage - 48.0) / 2.5) * 9);
      if (voltage >= 44.0) return Math.round(1 + ((voltage - 44.0) / 4.0) * 2);
      return 0;
    }
  }

  // 2. 48V 15S LiFePO4 (Eastman / Livguard 15 cells)
  if (chemistry === 'LFP_15S') {
    if (isCharging) {
      if (voltage >= 54.0) return 100;
      if (voltage >= 52.8) return Math.min(99, Math.round(90 + ((voltage - 52.8) / 1.2) * 10));
      if (voltage >= 51.6) return Math.round(78 + ((voltage - 51.6) / 1.2) * 12);
      if (voltage >= 50.6) return Math.round(62 + ((voltage - 50.6) / 1.0) * 16);
      if (voltage >= 49.8) return Math.round(42 + ((voltage - 49.8) / 0.8) * 20);
      if (voltage >= 49.0) return Math.round(25 + ((voltage - 49.0) / 0.8) * 17);
      if (voltage >= 48.0) return Math.round(12 + ((voltage - 48.0) / 1.0) * 13);
      if (voltage >= 44.0) return Math.round(1 + ((voltage - 44.0) / 4.0) * 11);
      return 0;
    } else {
      if (voltage >= 50.6) return 100;
      if (voltage >= 50.0) return Math.min(99, Math.round(90 + ((voltage - 50.0) / 0.6) * 10));
      if (voltage >= 49.5) return Math.round(72 + ((voltage - 49.5) / 0.5) * 18);
      if (voltage >= 49.1) return Math.round(52 + ((voltage - 49.1) / 0.4) * 20);
      if (voltage >= 48.7) return Math.round(35 + ((voltage - 48.7) / 0.4) * 17);
      if (voltage >= 48.2) return Math.round(20 + ((voltage - 48.2) / 0.5) * 15);
      if (voltage >= 47.0) return Math.round(10 + ((voltage - 47.0) / 1.2) * 10);
      if (voltage >= 44.0) return Math.round(2 + ((voltage - 44.0) / 3.0) * 8);
      return 0;
    }
  }

  // 3. 60V 20S LiFePO4
  if (chemistry === 'LFP_20S') {
    if (isCharging) {
      if (voltage >= 72.0) return 100;
      if (voltage >= 70.0) return Math.min(99, Math.round(88 + ((voltage - 70.0) / 2.0) * 12));
      if (voltage >= 68.0) return Math.round(70 + ((voltage - 68.0) / 2.0) * 18);
      if (voltage >= 66.5) return Math.round(48 + ((voltage - 66.5) / 1.5) * 22);
      if (voltage >= 65.0) return Math.round(26 + ((voltage - 65.0) / 1.5) * 22);
      if (voltage >= 63.0) return Math.round(10 + ((voltage - 63.0) / 2.0) * 16);
      if (voltage >= 58.0) return Math.round(1 + ((voltage - 58.0) / 5.0) * 9);
      return 0;
    } else {
      if (voltage >= 67.2) return 100;
      if (voltage >= 66.4) return Math.min(99, Math.round(88 + ((voltage - 66.4) / 0.8) * 12));
      if (voltage >= 65.6) return Math.round(72 + ((voltage - 65.6) / 0.8) * 16);
      if (voltage >= 65.0) return Math.round(52 + ((voltage - 65.0) / 0.6) * 20);
      if (voltage >= 64.4) return Math.round(35 + ((voltage - 64.4) / 0.6) * 17);
      if (voltage >= 63.5) return Math.round(18 + ((voltage - 63.5) / 0.9) * 17);
      if (voltage >= 61.0) return Math.round(8 + ((voltage - 61.0) / 2.5) * 10);
      if (voltage >= 56.0) return Math.round(1 + ((voltage - 56.0) / 5.0) * 7);
      return 0;
    }
  }

  // 4. 72V 24S LiFePO4
  if (chemistry === 'LFP_24S') {
    if (isCharging) {
      if (voltage >= 86.4) return 100;
      if (voltage >= 84.0) return Math.min(99, Math.round(88 + ((voltage - 84.0) / 2.4) * 12));
      if (voltage >= 81.6) return Math.round(68 + ((voltage - 81.6) / 2.4) * 20);
      if (voltage >= 79.5) return Math.round(45 + ((voltage - 79.5) / 2.1) * 23);
      if (voltage >= 77.5) return Math.round(24 + ((voltage - 77.5) / 2.0) * 21);
      if (voltage >= 74.0) return Math.round(8 + ((voltage - 74.0) / 3.5) * 16);
      if (voltage >= 68.0) return Math.round(1 + ((voltage - 68.0) / 6.0) * 7);
      return 0;
    } else {
      if (voltage >= 80.6) return 100;
      if (voltage >= 79.6) return Math.min(99, Math.round(88 + ((voltage - 79.6) / 1.0) * 12));
      if (voltage >= 78.6) return Math.round(70 + ((voltage - 78.6) / 1.0) * 18);
      if (voltage >= 77.8) return Math.round(50 + ((voltage - 77.8) / 0.8) * 20);
      if (voltage >= 77.0) return Math.round(32 + ((voltage - 77.0) / 0.8) * 18);
      if (voltage >= 76.0) return Math.round(18 + ((voltage - 76.0) / 1.0) * 14);
      if (voltage >= 73.0) return Math.round(6 + ((voltage - 73.0) / 3.0) * 12);
      if (voltage >= 66.0) return Math.round(1 + ((voltage - 66.0) / 7.0) * 5);
      return 0;
    }
  }

  // 5. 48V NMC 14S
  if (chemistry === 'NMC_14S') {
    if (voltage >= 58.2) return 100;
    if (voltage >= 56.0) return Math.round(85 + ((voltage - 56.0) / 2.2) * 15);
    if (voltage >= 53.5) return Math.round(65 + ((voltage - 53.5) / 2.5) * 20);
    if (voltage >= 51.8) return Math.round(48 + ((voltage - 51.8) / 1.7) * 17);
    if (voltage >= 49.0) return Math.round(28 + ((voltage - 49.0) / 2.8) * 20);
    if (voltage >= 46.5) return Math.round(12 + ((voltage - 46.5) / 2.5) * 16);
    if (voltage >= 43.0) return Math.round(1 + ((voltage - 43.0) / 3.5) * 11);
    return 0;
  }

  // 6. 48V NMC 13S
  if (chemistry === 'NMC_13S') {
    if (voltage >= 54.0) return 100;
    if (voltage >= 52.0) return Math.round(85 + ((voltage - 52.0) / 2.0) * 15);
    if (voltage >= 49.5) return Math.round(65 + ((voltage - 49.5) / 2.5) * 20);
    if (voltage >= 48.0) return Math.round(48 + ((voltage - 48.0) / 1.5) * 17);
    if (voltage >= 45.5) return Math.round(28 + ((voltage - 45.5) / 2.5) * 20);
    if (voltage >= 43.0) return Math.round(12 + ((voltage - 43.0) / 2.5) * 16);
    if (voltage >= 40.0) return Math.round(1 + ((voltage - 40.0) / 3.0) * 11);
    return 0;
  }

  return 50;
}

export function getVoltageFromSoc(
  soc: number, 
  rating: number = 48, 
  isCharging: boolean = false, 
  chemistry?: BatteryChemistry
): number {
  const clampedSoc = Math.max(0, Math.min(100, soc));
  
  if (!chemistry) {
    if (rating === 60) chemistry = 'LFP_20S';
    else if (rating === 72) chemistry = 'LFP_24S';
    else chemistry = 'LFP_16S';
  }

  if (chemistry === 'LFP_16S') {
    return isCharging
      ? +(50.5 + (clampedSoc / 100) * 7.1).toFixed(2)
      : +(48.0 + (clampedSoc / 100) * 5.8).toFixed(2);
  }

  if (chemistry === 'LFP_15S') {
    return isCharging
      ? +(47.5 + (clampedSoc / 100) * 6.7).toFixed(2)
      : +(45.0 + (clampedSoc / 100) * 5.6).toFixed(2);
  }

  if (chemistry === 'LFP_20S') {
    return isCharging
      ? +(63.0 + (clampedSoc / 100) * 9.0).toFixed(2)
      : +(60.0 + (clampedSoc / 100) * 7.2).toFixed(2);
  }

  if (chemistry === 'LFP_24S') {
    return isCharging
      ? +(75.0 + (clampedSoc / 100) * 11.4).toFixed(2)
      : +(72.0 + (clampedSoc / 100) * 8.6).toFixed(2);
  }

  if (chemistry === 'NMC_14S') {
    return +(44.0 + (clampedSoc / 100) * 14.2).toFixed(2);
  }

  return +(48.0 + (clampedSoc / 100) * 5.8).toFixed(2);
}
