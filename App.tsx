import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Timer, BarChart2, Settings, Play, Pause, RotateCcw, Check, Menu, Power } from 'lucide-react';
import { TimerState, UserStats } from './types';
import { loadStats, addSession } from './utils';
import { CubeScene } from './components/CubeScene';
import { StatsView } from './components/StatsView';
import { RetroButton, RetroInput, RetroCard } from './components/RetroUI';

const DEFAULT_DURATION = 25 * 60; // 25 minutes

// --- Helper Components ---

const Trophy = ({ size, className }: { size: number, className?: string }) => (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
);

const NavLink = ({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    
    return (
        <Link 
            to={to} 
            className={`flex flex-col items-center justify-center w-full py-2 rounded-xl transition-all ${isActive ? 'bg-white/20 text-retro-yellow' : 'text-gray-400 hover:text-white'}`}
        >
            {icon}
            <span className="text-[10px] font-bold uppercase mt-1">{label}</span>
        </Link>
    );
}

// --- Timer View Component ---

interface TimerViewProps {
  timerState: TimerState;
  timeLeft: number;
  initialDuration: number;
  progress: number;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSetDuration: (mins: number) => void;
}

const TimerView: React.FC<TimerViewProps> = ({ 
  timerState, 
  timeLeft, 
  initialDuration, 
  progress, 
  onStart, 
  onPause, 
  onReset, 
  onSetDuration 
}) => {
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* 3D Visualizer - Flex Grow to take available space */}
      <div className="flex-grow w-full relative min-h-0">
        <CubeScene timerState={timerState} progress={progress} />
      </div>

      {/* Controls Container - Fixed Height area at bottom, above nav */}
      <div className="flex-shrink-0 w-full px-4 pt-2 pb-24 z-20">
        <div className="bg-white/90 backdrop-blur-sm border-2 border-retro-dark rounded-3xl p-4 shadow-retro">
          <div className="text-center mb-4">
            <h1 className="text-6xl font-black text-retro-dark tracking-tighter tabular-nums leading-none">
              {formatTime(timeLeft)}
            </h1>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-1">
              {timerState === TimerState.IDLE ? 'Ready to Focus' : 
               timerState === TimerState.RUNNING ? 'XP Mining Active' : 
               timerState === TimerState.PAUSED ? 'Campfire Paused' : 'Session Complete'}
            </p>
          </div>

          <div className="flex gap-3 justify-center">
              {timerState === TimerState.RUNNING ? (
                <RetroButton onClick={onPause} variant="secondary" className="w-full py-3">
                  <Pause size={20} /> Pause
                </RetroButton>
              ) : (
                <RetroButton onClick={onStart} variant="primary" className="w-full py-3" disabled={timerState === TimerState.COMPLETED}>
                  <Play size={20} /> Start
                </RetroButton>
              )}
              <RetroButton onClick={onReset} variant="neutral" className="py-3 px-4">
                <RotateCcw size={20} />
              </RetroButton>
          </div>

          {/* Quick Settings - Only show when IDLE */}
          {timerState === TimerState.IDLE && (
            <div className="mt-4 flex gap-2 justify-center overflow-x-auto py-1 no-scrollbar">
              {[10, 25, 45, 60].map(mins => (
                <button 
                  key={mins}
                  onClick={() => onSetDuration(mins)}
                  className={`px-3 py-1.5 rounded-lg font-bold border-2 border-retro-dark text-xs whitespace-nowrap transition-transform hover:-translate-y-1 ${
                      initialDuration === mins * 60 ? 'bg-retro-dark text-white' : 'bg-retro-bg text-retro-dark'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

const MainApp = () => {
  const [timerState, setTimerState] = useState<TimerState>(TimerState.IDLE);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_DURATION);
  const [initialDuration, setInitialDuration] = useState(DEFAULT_DURATION);
  const [stats, setStats] = useState<UserStats>(loadStats());
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [sessionLabel, setSessionLabel] = useState('');
  
  const timerRef = useRef<number | null>(null);
  const endTimeRef = useRef<number>(0);
  const wakeLockRef = useRef<any>(null);

  // --- Wake Lock Function ---
  const requestWakeLock = async () => {
    try {
      if ('wakeLock' in navigator && !(wakeLockRef.current)) {
        // @ts-ignore - Navigator type might not include wakeLock in all envs yet
        wakeLockRef.current = await navigator.wakeLock.request('screen');
      }
    } catch (err) {
      console.warn("Wake Lock not supported or failed:", err);
    }
  };

  const releaseWakeLock = async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      } catch (err) {
        console.warn("Failed to release Wake Lock:", err);
      }
    }
  };

  // --- Exit Function ---
  const handleExit = () => {
    const nav = window.navigator as any;
    // Check for Cordova/Capacitor exit method
    if (nav.app && nav.app.exitApp) {
      nav.app.exitApp();
    } else {
      // Fallback for debugging
      console.log("Exit app requested. (Only works in Android/Native wrapper)");
      alert("Please close the app using your device's home button.");
    }
  };

  // --- Timer Logic (Delta based for background accuracy) ---
  useEffect(() => {
    if (timerState === TimerState.RUNNING) {
      // Calculate the target end time based on current timeLeft
      // This ensures accuracy even if the interval pauses (backgrounding)
      endTimeRef.current = Date.now() + timeLeft * 1000;
      
      // Request Always On Screen
      requestWakeLock();

      timerRef.current = window.setInterval(() => {
        const now = Date.now();
        const diff = Math.ceil((endTimeRef.current - now) / 1000);
        
        if (diff <= 0) {
           setTimeLeft(0);
           handleComplete();
        } else {
           setTimeLeft(diff);
        }
      }, 500); // Check twice a second
    } else {
      // Clean up when not running
      releaseWakeLock();
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      releaseWakeLock();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerState]);

  // Re-acquire wake lock if visibility changes (e.g., user comes back to app)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && timerState === TimerState.RUNNING) {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [timerState]);

  const handleStart = () => setTimerState(TimerState.RUNNING);
  const handlePause = () => setTimerState(TimerState.PAUSED);
  const handleReset = () => {
    setTimerState(TimerState.IDLE);
    setTimeLeft(initialDuration);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleComplete = () => {
    setTimerState(TimerState.COMPLETED);
    if (timerRef.current) clearInterval(timerRef.current);
    setShowCompleteModal(true);
  };

  const saveSession = () => {
    const minutesCompleted = Math.floor(initialDuration / 60);
    const xpGained = Math.max(1, minutesCompleted);
    
    const newSession = {
      id: Date.now().toString(),
      durationMinutes: minutesCompleted,
      timestamp: Date.now(),
      label: sessionLabel || 'Untitled Focus',
      xpGained
    };

    const newStats = addSession(newSession, stats);
    setStats(newStats);
    setShowCompleteModal(false);
    setSessionLabel('');
    handleReset(); 
  };

  const setDuration = (mins: number) => {
    const secs = mins * 60;
    setInitialDuration(secs);
    setTimeLeft(secs);
    setTimerState(TimerState.IDLE);
  };

  const progress = 1 - (timeLeft / initialDuration);

  return (
    <div className="h-screen w-screen bg-retro-bg text-retro-dark flex flex-col overflow-hidden font-sans pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      
      {/* Top Bar - Fixed Height */}
      <div className="flex-shrink-0 flex justify-between items-center px-4 py-3 z-30 bg-retro-bg/80 backdrop-blur-md border-b-2 border-retro-dark/10">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-retro-dark rounded-lg flex items-center justify-center text-white shadow-retro-sm">
                <Menu size={18} />
            </div>
            <h1 className="text-xl font-black tracking-tight">CUBE<span className="text-retro-accent">TIMER</span></h1>
        </div>
        <div className="flex items-center gap-2">
            <div className="bg-retro-secondary px-3 py-1 rounded-full border-2 border-retro-dark font-bold text-xs shadow-retro-sm flex items-center gap-1">
                <span>LVL {stats.currentLevel}</span>
            </div>
            {/* Exit Button */}
            <button 
                onClick={handleExit}
                className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center text-white border-2 border-retro-dark shadow-retro-sm active:translate-y-1 active:shadow-none transition-all"
            >
                <Power size={18} />
            </button>
        </div>
      </div>

      {/* Main Content Area - Flex Grow */}
      <div className="flex-grow relative w-full h-full overflow-hidden">
        <Routes>
          <Route path="/" element={
            <TimerView 
              timerState={timerState}
              timeLeft={timeLeft}
              initialDuration={initialDuration}
              progress={progress}
              onStart={handleStart}
              onPause={handlePause}
              onReset={handleReset}
              onSetDuration={setDuration}
            />
          } />
          <Route path="/stats" element={
            <div className="h-full overflow-hidden relative">
                <StatsView stats={stats} />
            </div>
          } />
        </Routes>
      </div>

      {/* Bottom Nav - Absolute Positioned at Bottom */}
      <div className="absolute bottom-4 left-0 right-0 px-4 z-40 pointer-events-none">
        <div className="bg-retro-dark text-white p-2 rounded-2xl flex justify-around shadow-retro max-w-sm mx-auto pointer-events-auto">
          <NavLink to="/" icon={<Timer size={20} />} label="Focus" />
          <NavLink to="/stats" icon={<BarChart2 size={20} />} label="Stats" />
        </div>
      </div>

      {/* Completion Modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-4 border-retro-dark rounded-3xl p-6 w-full max-w-xs shadow-2xl animate-bounce-in">
            <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-retro-yellow rounded-full border-2 border-retro-dark mb-3">
                    <Trophy size={28} className="text-retro-dark" />
                </div>
                <h2 className="text-2xl font-black mb-1">Session Complete!</h2>
                <p className="text-gray-500 font-bold text-sm">You gained +{Math.max(1, Math.floor(initialDuration / 60))} XP</p>
            </div>
            
            <label className="block text-xs font-bold mb-2 ml-1 uppercase">Session Label</label>
            <RetroInput 
                autoFocus
                placeholder="Work, Study..."
                value={sessionLabel}
                onChange={(e) => setSessionLabel(e.target.value)}
            />

            <div className="mt-6">
                <RetroButton onClick={saveSession} variant="primary" className="w-full">
                    <Check size={20} /> Claim XP
                </RetroButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <HashRouter>
      <MainApp />
    </HashRouter>
  );
}