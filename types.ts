export interface Session {
  id: string;
  durationMinutes: number;
  timestamp: number;
  label: string;
  xpGained: number;
}

export interface UserStats {
  totalXP: number;
  currentLevel: number;
  sessions: Session[];
}

export enum TimerState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED'
}

export interface LevelData {
  level: number;
  xpRequired: number; // XP needed to reach this level from previous
  totalXpToReach: number; // Total cumulative XP
}

// Icons
export type IconProps = {
  className?: string;
  size?: number;
};
