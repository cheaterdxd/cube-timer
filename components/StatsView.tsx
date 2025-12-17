import React, { useMemo, useRef } from 'react';
import { UserStats } from '../types';
import { getProgressToNextLevel } from '../utils';
import { RetroCard } from './RetroUI';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Trophy, TrendingUp, Calendar, Zap, ChevronUp, ChevronDown } from 'lucide-react';

interface StatsViewProps {
  stats: UserStats;
}

export const StatsView: React.FC<StatsViewProps> = ({ stats }) => {
  const progress = getProgressToNextLevel(stats.totalXP, stats.currentLevel);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Process data for charts
  const chartData = useMemo(() => {
    const last7Days = new Array(7).fill(0).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const dataMap = new Map<string, number>();
    last7Days.forEach(day => dataMap.set(day, 0));

    stats.sessions.forEach(session => {
      const dateKey = new Date(session.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dataMap.has(dateKey)) {
        dataMap.set(dateKey, (dataMap.get(dateKey) || 0) + session.xpGained);
      }
    });

    return Array.from(dataMap.entries()).map(([name, xp]) => ({ name, xp }));
  }, [stats.sessions]);

  // Scroll Handlers
  const handleScroll = (direction: 'up' | 'down') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300; // Scroll distance per click
      scrollContainerRef.current.scrollBy({
        top: direction === 'up' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <>
      {/* Scrollable Container */}
      <div 
        ref={scrollContainerRef}
        className="h-full overflow-y-auto no-scrollbar scroll-smooth space-y-6 pb-32 pt-4 px-4"
      >
        {/* Header Level Banner */}
        <div className="bg-retro-dark text-white p-6 rounded-2xl shadow-retro relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
              <Trophy size={120} />
          </div>
          <div className="relative z-10">
            <div className="flex justify-between items-end mb-2">
              <div>
                  <h2 className="text-sm font-bold uppercase tracking-widest text-retro-yellow">Current Rank</h2>
                  <h1 className="text-4xl font-black">Level {stats.currentLevel}</h1>
              </div>
              <div className="text-right">
                  <span className="text-retro-secondary font-bold text-xl">{Math.floor(progress.current)}</span>
                  <span className="text-gray-400"> / {Math.floor(progress.target)} XP</span>
              </div>
            </div>
            
            {/* XP Bar */}
            <div className="h-6 w-full bg-gray-700 rounded-full border-2 border-white/20 overflow-hidden">
              <div 
                  className="h-full bg-gradient-to-r from-retro-secondary to-retro-accent transition-all duration-1000 ease-out"
                  style={{ width: `${progress.percent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-gray-400 text-right">Next level in {Math.floor(progress.target - progress.current)} XP</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <RetroCard className="flex flex-col items-center justify-center p-4">
              <Zap className="text-retro-accent mb-2" size={32} />
              <span className="text-3xl font-black text-retro-dark">{stats.totalXP}</span>
              <span className="text-xs uppercase font-bold text-gray-500">Total XP</span>
          </RetroCard>
          <RetroCard className="flex flex-col items-center justify-center p-4">
              <Calendar className="text-retro-secondary mb-2" size={32} />
              <span className="text-3xl font-black text-retro-dark">{stats.sessions.length}</span>
              <span className="text-xs uppercase font-bold text-gray-500">Sessions</span>
          </RetroCard>
        </div>

        <RetroCard title="XP History (Last 7 Days)">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip 
                  cursor={{fill: '#f0f0f0'}}
                  contentStyle={{ borderRadius: '12px', border: '2px solid #1A1A1A', boxShadow: '4px 4px 0px 0px #1A1A1A' }}
                />
                <Bar dataKey="xp" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#4ECDC4' : '#FF6B6B'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </RetroCard>
        
        <RetroCard title="Recent Activity">
            {stats.sessions.slice(0, 5).map(session => (
                <div key={session.id} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                    <div>
                        <p className="font-bold text-retro-dark">{session.label || 'Deep Focus'}</p>
                        <p className="text-xs text-gray-500">{new Date(session.timestamp).toLocaleString()}</p>
                    </div>
                    <div className="bg-retro-bg px-3 py-1 rounded-full border border-retro-dark text-xs font-bold">
                        +{session.xpGained} XP
                    </div>
                </div>
            ))}
            {stats.sessions.length === 0 && <p className="text-gray-400 text-center py-4">No sessions yet.</p>}
        </RetroCard>
        
        {/* Add extra padding at bottom so content isn't hidden behind buttons */}
        <div className="h-16"></div>
      </div>

      {/* Floating Retro Scroll Buttons */}
      <div className="absolute bottom-24 right-4 flex flex-col gap-2 z-50">
        <button 
          onClick={() => handleScroll('up')}
          className="bg-retro-yellow w-12 h-12 flex items-center justify-center border-2 border-retro-dark rounded-xl shadow-retro active:translate-y-1 active:shadow-none transition-all hover:bg-yellow-300"
          aria-label="Scroll Up"
        >
          <ChevronUp size={28} className="text-retro-dark" />
        </button>
        <button 
          onClick={() => handleScroll('down')}
          className="bg-retro-yellow w-12 h-12 flex items-center justify-center border-2 border-retro-dark rounded-xl shadow-retro active:translate-y-1 active:shadow-none transition-all hover:bg-yellow-300"
          aria-label="Scroll Down"
        >
          <ChevronDown size={28} className="text-retro-dark" />
        </button>
      </div>
    </>
  );
};