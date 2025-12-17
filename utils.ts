import { UserStats, LevelData, Session } from './types';

const STORAGE_KEY = 'cube_timer_data_v1';

const INITIAL_STATS: UserStats = {
  totalXP: 0,
  currentLevel: 1,
  sessions: []
};

// --- Gamification Logic ---

// Formula: Level L requires roughly 100 * L^1.5 cumulative XP
export const calculateLevel = (totalXP: number): number => {
  let level = 1;
  while (true) {
    const xpNeeded = getXpForLevel(level + 1);
    if (totalXP < xpNeeded) {
      return level;
    }
    level++;
  }
};

export const getXpForLevel = (level: number): number => {
  if (level <= 1) return 0;
  return Math.floor(50 * Math.pow(level - 1, 1.6));
};

export const getProgressToNextLevel = (currentXP: number, currentLevel: number) => {
  const currentLevelBaseXP = getXpForLevel(currentLevel);
  const nextLevelXP = getXpForLevel(currentLevel + 1);
  
  const xpInLevel = currentXP - currentLevelBaseXP;
  const xpNeededForLevel = nextLevelXP - currentLevelBaseXP;
  
  const percent = Math.min(100, Math.max(0, (xpInLevel / xpNeededForLevel) * 100));
  
  return {
    percent,
    current: xpInLevel,
    target: xpNeededForLevel
  };
};

// --- Storage Logic ---

export const loadStats = (): UserStats => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_STATS;
    return JSON.parse(stored);
  } catch (e) {
    console.error("Failed to load stats", e);
    return INITIAL_STATS;
  }
};

export const saveStats = (stats: UserStats) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error("Failed to save stats", e);
  }
};

export const addSession = (session: Session, currentStats: UserStats): UserStats => {
  const newTotalXP = currentStats.totalXP + session.xpGained;
  const newLevel = calculateLevel(newTotalXP);
  
  const newStats = {
    totalXP: newTotalXP,
    currentLevel: newLevel,
    sessions: [session, ...currentStats.sessions]
  };
  
  saveStats(newStats);
  return newStats;
};
