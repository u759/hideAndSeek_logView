export interface LocationEntry {
  time: string;
  gameCode: string;
  team: string;
  role: 'seeker' | 'hider';
  hasLocation: boolean;
  latitude?: number;
  longitude?: number;
  lastUpdate?: string;
}

export interface EventEntry {
  time: string;
  type: string;
  actor: string;
  gameCode: string;
  details: any;
}

export interface TeamState {
  name: string;
  role: 'seeker' | 'hider';
  tokens: number;
  lat?: number;
  lng?: number;
  lastUpdate: number;
}

export interface GameFrame {
  timestamp: number;
  timeString: string;
  teams: Record<string, TeamState>;
  events: EventEntry[];
}

export interface TeamStyle {
  color: string;
  textColor: string;
  icon: string;
}

export type MapStyleKey = 'dark' | 'light' | 'satellite' | 'streets';