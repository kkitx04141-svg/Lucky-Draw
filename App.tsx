import React, { useState } from 'react';
import { Users, Gift, List, ChevronRight, Trophy, Sparkles } from 'lucide-react';
import InputSection from './components/InputSection';
import LuckyDraw from './components/LuckyDraw';
import GroupGenerator from './components/GroupGenerator';
import { Person, ViewMode, GroupResult, WinnerRecord } from './types';

const App: React.FC = () => {
  const [names, setNames] = useState<Person[]>([]);
  const [groups, setGroups] = useState<GroupResult[]>([]);
  
  // Lifted state for Lucky Draw persistence
  const [winners, setWinners] = useState<WinnerRecord[]>([]);
  const [extraRounds, setExtraRounds] = useState(0);

  const [currentView, setCurrentView] = useState<ViewMode>('input');

  const handleSetNames = (newNames: Person[]) => {
    setNames(newNames);
    // Reset downstream data when source names change completely
    setGroups([]);
    setWinners([]);
    setExtraRounds(0);
  };

  const steps = [
    { id: 'input', label: '1. 名单管理', icon: List },
    { id: 'group', label: '2. 自动分组', icon: Users },
    { id: 'draw', label: '3. 幸运抽奖', icon: Gift },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Premium Top Navigation */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:grid md:grid-cols-[1fr_auto_1fr] items-center h-auto md:h-20 py-3 md:py-0 gap-4">
            
            {/* Logo / Brand */}
            <div className="flex items-center gap-3 md:justify-self-start">
              <div className="bg-gradient-to-tr from-brand-600 to-indigo-600 text-white p-2.5 rounded-xl shadow-lg shadow-brand-500/20">
                <Gift className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-tight">幸运大抽奖</h1>
                <p className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">Professional Edition</p>
              </div>
            </div>

            {/* Centered Horizontal Stepper */}
            <nav className="flex items-center bg-slate-100/50 p-1.5 rounded-xl border border-slate-200/50 overflow-x-auto max-w-full no-scrollbar md:justify-self-center">
              {steps.map((step) => {
                const isActive = currentView === step.id;
                const Icon = step.icon;
                return (
                  <button
                    key={step.id}
                    onClick={() => setCurrentView(step.id)}
                    className={`
                      relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 whitespace-nowrap
                      ${isActive 
                        ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200/50' 
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                      }
                    `}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                    {step.label}
                    {isActive && (
                      <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-brand-500 rounded-full md:hidden" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Stats / Quick Info */}
            <div className="hidden md:flex items-center gap-6 text-sm text-slate-500 md:justify-self-end">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                <span>{names.length} 人员</span>
              </div>
              {winners.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                  <span>{winners.length} 中奖</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {currentView === 'input' && (
          <InputSection 
            names={names} 
            setNames={handleSetNames} 
            onNext={() => setCurrentView('group')} 
          />
        )}

        {currentView === 'group' && (
           <GroupGenerator 
             names={names} 
             groups={groups}
             setGroups={setGroups}
             onNext={() => setCurrentView('draw')}
           />
        )}

        {currentView === 'draw' && (
           <LuckyDraw 
             names={names} 
             groups={groups} 
             winners={winners}
             setWinners={setWinners}
             extraRounds={extraRounds}
             setExtraRounds={setExtraRounds}
           />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-slate-400">
          <p>© 2024 幸运大抽奖系统 | 让每一次抽奖都充满惊喜</p>
        </div>
      </footer>

      {/* Global Styles for Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        /* Hide scrollbar for nav on mobile but allow scrolling */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>
    </div>
  );
};

export default App;