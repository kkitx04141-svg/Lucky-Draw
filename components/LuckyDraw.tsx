import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Gift, Repeat, RotateCcw, Trophy, Users, ArrowRight, Plus } from 'lucide-react';
import { Person, DrawSettings, GroupResult, WinnerRecord } from '../types';
import { shuffleArray } from '../utils/helpers';

interface LuckyDrawProps {
  names: Person[];
  groups?: GroupResult[];
  winners: WinnerRecord[];
  setWinners: (winners: WinnerRecord[]) => void;
  extraRounds: number;
  setExtraRounds: (rounds: number) => void;
}

const LuckyDraw: React.FC<LuckyDrawProps> = ({ 
  names, 
  groups = [], 
  winners, 
  setWinners,
  extraRounds,
  setExtraRounds
}) => {
  // Mode detection: If groups are provided and > 1, we use "Group Mode"
  const isGroupMode = groups && groups.length > 0;

  const [settings, setSettings] = useState<DrawSettings>({
    allowRepeats: false,
    numberOfWinners: 1,
  });
  
  // State for global pool mode (Individual mode)
  // We initialize this based on whether repeats are allowed and who already won
  const [globalPool, setGlobalPool] = useState<Person[]>([]);
  
  // Shared state (Local UI state)
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentDisplay, setCurrentDisplay] = useState<string>('准备?');
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  
  // Initialize Global Pool on mount
  useEffect(() => {
    if (!isGroupMode) {
      if (settings.allowRepeats) {
        setGlobalPool(names);
      } else {
        // Filter out existing winners from the pool if repeats not allowed
        const winnerIds = new Set(winners.map(w => w.person.id));
        setGlobalPool(names.filter(p => !winnerIds.has(p.id)));
      }
    }
    // We intentionally DO NOT reset winners here to allow persistence
    setIsConfirmingReset(false);
  }, [names, isGroupMode, settings.allowRepeats]); // Removed winners from dependency to avoid loop

  // For Group Mode: Determine which group is currently up
  // Winners length tracks how many rounds passed. 
  // Standard rounds = groups.length. Total rounds = groups.length + extraRounds
  const isFinished = isGroupMode && winners.length >= (groups.length + extraRounds);
  
  // If we are in extra rounds (winners.length >= groups.length), keep using the last group
  const currentGroupIndex = isGroupMode 
    ? Math.min(winners.length, groups.length - 1) 
    : 0;
  
  const currentGroup = isGroupMode ? groups[currentGroupIndex] : null;
  const currentPool = isGroupMode 
    ? (currentGroup?.members || [])
    : globalPool;

  const spinInterval = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startDraw = () => {
    if (isFinished) return;
    if (currentPool.length === 0) {
      alert("当前奖池已空！");
      return;
    }

    setIsSpinning(true);
    let speed = 50;
    let counter = 0;
    
    // Animation loop
    const animate = () => {
      const randomPerson = currentPool[Math.floor(Math.random() * currentPool.length)];
      setCurrentDisplay(randomPerson.name);
      
      counter++;
      if (counter < 40) {
        spinInterval.current = setTimeout(animate, speed);
      } else if (counter < 60) {
        speed += 10;
        spinInterval.current = setTimeout(animate, speed);
      } else {
        finishDraw();
      }
    };
    
    animate();
  };

  const finishDraw = () => {
    if (spinInterval.current) clearTimeout(spinInterval.current);
    
    // Select winner
    const shuffled = shuffleArray<Person>(currentPool);
    const newWinner = shuffled[0];
    
    setCurrentDisplay(newWinner.name);
    
    // For extra rounds, we might want to distinguish the label
    const isExtraRound = isGroupMode && winners.length >= groups.length;
    const groupLabel = isGroupMode 
      ? (isExtraRound ? `第 ${currentGroup?.groupId} 组 (加抽)` : `第 ${currentGroup?.groupId} 组`)
      : undefined;

    const record: WinnerRecord = {
      person: newWinner,
      groupName: groupLabel,
      timestamp: Date.now()
    };

    // Update parent state
    setWinners([...winners, record]);
    setIsSpinning(false);
    
    // Trigger confetti
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#1d4ed8', '#fbbf24', '#f59e0b']
    });

    if (!isGroupMode && !settings.allowRepeats) {
      setGlobalPool(prev => prev.filter(p => p.id !== newWinner.id));
    }
  };

  const resetDraw = () => {
    if (isConfirmingReset) {
      // Reset parent state
      setWinners([]);
      setExtraRounds(0);
      
      // Reset local state
      if (!isGroupMode) setGlobalPool(names);
      setCurrentDisplay('准备?');
      setIsConfirmingReset(false);
    } else {
      setIsConfirmingReset(true);
      setTimeout(() => setIsConfirmingReset(false), 3000);
    }
  };

  const addRound = () => {
    setExtraRounds(extraRounds + 1);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header & Settings */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
             <Gift className="w-6 h-6 text-pink-500" />
             3. 幸运抽奖 {isGroupMode ? "(按组)" : "(全体)"}
           </h2>
           
           {isGroupMode ? (
             <div className="mt-2 flex items-center gap-3 flex-wrap">
                <span className={`text-sm px-3 py-1 rounded-full border ${isFinished ? 'bg-green-100 text-green-700 border-green-200' : 'bg-brand-50 text-brand-700 border-brand-200'}`}>
                  {isFinished ? "所有组已抽完" : `当前: 第 ${currentGroup?.groupId} 组 (${currentGroup?.members.length} 人)`}
                </span>
                <span className="text-slate-500 text-sm">
                  剩余抽奖次数: <strong className="text-slate-800">{Math.max(0, (groups.length + extraRounds) - winners.length)}</strong>
                </span>
                
                {isFinished && (
                  <button 
                    onClick={addRound}
                    className="flex items-center gap-1 text-xs bg-pink-50 text-pink-600 border border-pink-200 px-2 py-1 rounded-full hover:bg-pink-100 transition-colors font-medium ml-2 cursor-pointer animate-pulse"
                  >
                    <Plus className="w-3 h-3" />
                    增加抽奖机会
                  </button>
                )}
             </div>
           ) : (
             <p className="text-slate-500 text-sm mt-1">
               奖池中现有 {globalPool.length} 人
             </p>
           )}
        </div>

        {!isGroupMode && (
          <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-lg border border-slate-200">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
              <input 
                type="checkbox"
                checked={settings.allowRepeats}
                onChange={(e) => setSettings({...settings, allowRepeats: e.target.checked})}
                className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500 border-gray-300"
              />
              <Repeat className="w-4 h-4 text-slate-400" />
              允许重复中奖
            </label>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* The Machine */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-8 text-white shadow-2xl flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
             <div className="absolute top-10 left-10 w-32 h-32 bg-pink-500 rounded-full blur-3xl"></div>
             <div className="absolute bottom-10 right-10 w-32 h-32 bg-blue-500 rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10 w-full text-center space-y-8">
            {isGroupMode && !isFinished && (
              <div className="text-indigo-300 text-sm font-medium tracking-widest uppercase">
                {winners.length >= groups.length 
                  ? `加赛环节：第 ${currentGroup?.groupId} 组` 
                  : `正在抽取：第 ${currentGroup?.groupId} 组`
                }
              </div>
            )}
            
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/10">
              <h3 className="text-sm font-medium text-indigo-200 uppercase tracking-wider mb-2">中奖者</h3>
              <div className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-500 min-h-[1.2em]">
                {currentDisplay}
              </div>
            </div>

            <button
              onClick={startDraw}
              disabled={isSpinning || isFinished || currentPool.length === 0}
              className={`
                w-full py-4 rounded-xl text-xl font-bold shadow-lg transition-all transform flex items-center justify-center gap-2
                ${isSpinning || isFinished || currentPool.length === 0
                  ? 'bg-slate-700 cursor-not-allowed scale-95 opacity-80' 
                  : 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 hover:scale-[1.02] shadow-pink-500/25 active:scale-95'
                }
              `}
            >
              {isSpinning 
                ? '抽奖中...' 
                : isFinished 
                  ? '所有抽奖已完成' 
                  : isGroupMode 
                    ? <span>{winners.length >= groups.length ? '加抽' : '抽取'}第 {currentGroup?.groupId} 组 <span className="text-xs opacity-70 ml-1">({currentGroup?.members.length}人)</span></span> 
                    : '开始抽奖'
              }
            </button>
          </div>
        </div>

        {/* History */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              中奖历史
            </h3>
            <button 
              onClick={resetDraw}
              className={`text-xs flex items-center gap-1 transition-all duration-200 px-2 py-1 rounded ${
                isConfirmingReset 
                  ? 'bg-red-500 text-white hover:bg-red-600 shadow-md' 
                  : 'text-slate-400 hover:text-red-500 hover:bg-slate-50'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              {isConfirmingReset ? '确定重置?' : '重置'}
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
             {winners.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-400">
                 <p>暂无中奖记录。</p>
               </div>
             ) : (
               winners.map((record, idx) => (
                 <div key={`${record.person.id}-${record.timestamp}`} className="flex items-center gap-4 bg-indigo-50 p-3 rounded-lg border border-indigo-100 animate-slide-in">
                   <div className="w-8 h-8 bg-indigo-200 text-indigo-700 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                     {idx + 1}
                   </div>
                   <div className="flex flex-col">
                     <span className="font-semibold text-slate-700 text-lg">{record.person.name}</span>
                     {record.groupName && (
                       <span className="text-xs text-indigo-500 font-medium">{record.groupName}</span>
                     )}
                   </div>
                 </div>
               ))
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LuckyDraw;