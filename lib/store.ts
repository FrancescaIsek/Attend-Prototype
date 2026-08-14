import { create } from "zustand";
import { subMinutes, subHours } from "date-fns";

export type RoomStatus = "In Procedure" | "Turnover" | "Ready" | "Flag Open";
export type FlagSeverity = "critical" | "high" | "medium" | "low";
export type DeviceStatus = "Online" | "Offline" | "Warning" | "Maintenance";

export interface OperatingRoom {
  id: string;
  name: string;
  status: RoomStatus;
  currentCase?: string;
  surgeon?: string;
  timeInStatus: number; // minutes
}

export interface Flag {
  id: string;
  roomId: string;
  title: string;
  severity: FlagSeverity;
  detectionType: string;
  confidence: number;
  timestamp: Date;
  status: "open" | "resolved" | "false_positive";
  timeline: { time: Date; event: string }[];
}

export interface Device {
  id: string;
  name: string;
  type: string;
  status: DeviceStatus;
  firmware: string;
  lastCheckIn: Date;
  roomId: string;
}

export interface KPIs {
  firstCaseOnTime: number; // percentage
  avgTurnoverTime: number; // minutes
  disinfectionCompliance: number; // percentage
  openFlags: number;
}

interface AppState {
  rooms: OperatingRoom[];
  flags: Flag[];
  devices: Device[];
  kpis: KPIs;
  tick: () => void;
  resolveFlag: (id: string, status: "resolved" | "false_positive") => void;
}

const generateMockRooms = (): OperatingRoom[] => [
  { id: "or-1", name: "OR 1", status: "In Procedure", currentCase: "CABG", surgeon: "Dr. Smith", timeInStatus: 145 },
  { id: "or-2", name: "OR 2", status: "Turnover", timeInStatus: 12 },
  { id: "or-3", name: "OR 3", status: "Ready", timeInStatus: 45 },
  { id: "or-4", name: "OR 4", status: "Flag Open", currentCase: "Appendectomy", surgeon: "Dr. Jones", timeInStatus: 5 },
  { id: "or-5", name: "OR 5", status: "In Procedure", currentCase: "Craniotomy", surgeon: "Dr. Lee", timeInStatus: 210 },
  { id: "or-6", name: "OR 6", status: "Turnover", timeInStatus: 28 },
];

const generateMockFlags = (): Flag[] => [
  {
    id: "flg-001",
    roomId: "or-4",
    title: "Missing sterile instrument tray",
    severity: "critical",
    detectionType: "Computer Vision",
    confidence: 0.94,
    timestamp: subMinutes(new Date(), 5),
    status: "open",
    timeline: [
      { time: subMinutes(new Date(), 6), event: "Tray scanning initiated" },
      { time: subMinutes(new Date(), 5), event: "Mismatch detected vs. surgical manifest" },
      { time: subMinutes(new Date(), 5), event: "Alert sent to charge nurse" }
    ]
  },
  {
    id: "flg-002",
    roomId: "or-2",
    title: "UV-C disinfection incomplete",
    severity: "high",
    detectionType: "Sensor Network",
    confidence: 0.99,
    timestamp: subMinutes(new Date(), 12),
    status: "open",
    timeline: [
      { time: subMinutes(new Date(), 20), event: "Turnover started" },
      { time: subMinutes(new Date(), 15), event: "Manual cleaning logged" },
      { time: subMinutes(new Date(), 12), event: "UV-C unit reported interrupted cycle" }
    ]
  },
  {
    id: "flg-003",
    roomId: "or-1",
    title: "Unauthorized personnel in sterile field",
    severity: "medium",
    detectionType: "Computer Vision",
    confidence: 0.82,
    timestamp: subHours(new Date(), 1),
    status: "resolved",
    timeline: [
      { time: subHours(new Date(), 1), event: "Personnel tracking anomaly detected" },
      { time: subMinutes(new Date(), 55), event: "Circulator nurse acknowledged alert" }
    ]
  }
];

const generateMockDevices = (): Device[] => [
  { id: "dev-01", name: "Vision Node Alpha", type: "3D LiDAR", status: "Online", firmware: "v2.1.4", lastCheckIn: subMinutes(new Date(), 1), roomId: "or-1" },
  { id: "dev-02", name: "Vision Node Beta", type: "3D LiDAR", status: "Online", firmware: "v2.1.4", lastCheckIn: subMinutes(new Date(), 2), roomId: "or-2" },
  { id: "dev-03", name: "UV-C Emitter X", type: "Disinfection Unit", status: "Warning", firmware: "v1.8.0", lastCheckIn: subMinutes(new Date(), 15), roomId: "or-2" },
  { id: "dev-04", name: "Radar Sensor 1", type: "Radar", status: "Online", firmware: "v3.0.1", lastCheckIn: subMinutes(new Date(), 0), roomId: "or-3" },
  { id: "dev-05", name: "Vision Node Gamma", type: "3D LiDAR", status: "Maintenance", firmware: "v2.1.0", lastCheckIn: subHours(new Date(), 4), roomId: "or-4" },
];

export const useStore = create<AppState>((set) => ({
  rooms: generateMockRooms(),
  flags: generateMockFlags(),
  devices: generateMockDevices(),
  kpis: {
    firstCaseOnTime: 78.5,
    avgTurnoverTime: 24.2,
    disinfectionCompliance: 94.1,
    openFlags: 2,
  },
  
  tick: () => set((state) => {
    const drift = (val: number, maxDrift: number, min: number, max: number) => {
      const newVal = val + (Math.random() * maxDrift * 2 - maxDrift);
      return Math.max(min, Math.min(max, newVal));
    };

    return {
      kpis: {
        ...state.kpis,
        firstCaseOnTime: drift(state.kpis.firstCaseOnTime, 0.5, 0, 100),
        avgTurnoverTime: drift(state.kpis.avgTurnoverTime, 0.2, 10, 60),
        disinfectionCompliance: drift(state.kpis.disinfectionCompliance, 0.3, 0, 100),
      },
      rooms: state.rooms.map(room => {
        if (Math.random() > 0.7) {
          return { ...room, timeInStatus: room.timeInStatus + 1 };
        }
        return room;
      })
    };
  }),

  resolveFlag: (id, status) => set((state) => {
    const newFlags = state.flags.map(f => f.id === id ? { ...f, status } : f);
    return {
      flags: newFlags,
      kpis: {
        ...state.kpis,
        openFlags: newFlags.filter(f => f.status === "open").length
      },
      rooms: state.rooms.map(r => {
        const flag = state.flags.find(f => f.id === id);
        if (flag && r.id === flag.roomId && status !== "open") {
          return r.status === "Flag Open" ? { ...r, status: "Ready" } : r;
        }
        return r;
      })
    };
  })
}));
