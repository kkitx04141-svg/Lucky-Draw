import React, { useState, useRef, useMemo } from 'react';
import { Upload, UserPlus, Trash2, Users, Wand2, AlertCircle, UserX } from 'lucide-react';
import { Person } from '../types';
import { parseNames, MOCK_NAMES_LIST, generateId } from '../utils/helpers';

interface InputSectionProps {
  names: Person[];
  setNames: (names: Person[]) => void;
  onNext: () => void;
}

const InputSection: React.FC<InputSectionProps> = ({ names, setNames, onNext }) => {
  const [inputText, setInputText] = useState('');
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const [isConfirmingDedup, setIsConfirmingDedup] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Analyze duplicates
  const nameAnalysis = useMemo(() => {
    const counts: Record<string, number> = {};
    names.forEach(p => {
      counts[p.name] = (counts[p.name] || 0) + 1;
    });
    
    const duplicateNames = Object.keys(counts).filter(name => counts[name] > 1);
    const hasDuplicates = duplicateNames.length > 0;
    
    return { counts, hasDuplicates };
  }, [names]);

  const handleAddText = () => {
    if (!inputText.trim()) return;
    const newPeople = parseNames(inputText);
    setNames([...names, ...newPeople]);
    setInputText('');
  };

  const addMockData = () => {
    const mockPeople = MOCK_NAMES_LIST.map(name => ({
      id: generateId(),
      name
    }));
    setNames([...names, ...mockPeople]);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const newPeople = parseNames(text);
      setNames([...names, ...newPeople]);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type === "text/csv" || file.type === "text/plain" || file.name.endsWith('.csv') || file.name.endsWith('.txt'))) {
      processFile(file);
    }
  };

  const removePerson = (id: string) => {
    setNames(names.filter(p => p.id !== id));
  };

  const removeDuplicates = () => {
    if (isConfirmingDedup) {
      const uniqueNames = new Set<string>();
      const uniquePeople: Person[] = [];
      
      names.forEach(person => {
        if (!uniqueNames.has(person.name)) {
          uniqueNames.add(person.name);
          uniquePeople.push(person);
        }
      });
      setNames(uniquePeople);
      setIsConfirmingDedup(false);
    } else {
      setIsConfirmingDedup(true);
      setTimeout(() => setIsConfirmingDedup(false), 3000);
    }
  };

  const handleClearAll = () => {
    if (isConfirmingClear) {
      setNames([]);
      setIsConfirmingClear(false);
    } else {
      setIsConfirmingClear(true);
      // Reset confirmation state after 3 seconds
      setTimeout(() => setIsConfirmingClear(false), 3000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Users className="w-6 h-6 text-brand-600" />
          1. 导入名单
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Input Area */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-slate-700">
                  粘贴名单（每行一个或逗号分隔）
                </label>
                <button 
                  type="button"
                  onClick={addMockData}
                  className="text-xs flex items-center gap-1 text-brand-600 hover:text-brand-800 font-medium bg-brand-50 px-2 py-1 rounded transition-colors"
                >
                  <Wand2 className="w-3 h-3" />
                  试用模拟名单
                </button>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full h-32 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all resize-none"
                placeholder="张三&#10;李四&#10;王五..."
              />
              <button
                type="button"
                onClick={handleAddText}
                disabled={!inputText.trim()}
                className="mt-2 w-full py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 font-medium"
              >
                <UserPlus className="w-4 h-4" />
                添加到列表
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">或</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                上传 CSV / 抽奖人员名单
              </label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-all group
                  ${isDragging 
                    ? 'border-brand-500 bg-brand-50' 
                    : 'border-slate-300 hover:bg-slate-50 hover:border-brand-400'
                  }
                `}
              >
                <Upload className={`w-8 h-8 mb-2 transition-colors ${isDragging ? 'text-brand-600' : 'text-slate-400 group-hover:text-brand-500'}`} />
                <span className={`text-sm font-medium ${isDragging ? 'text-brand-700' : 'text-slate-600'}`}>
                  {isDragging ? '释放文件以上传' : '点击或拖拽文件到此处'}
                </span>
                <span className="text-xs text-slate-400 mt-1">支持 .csv 或 .txt</span>
                <input 
                  type="file" 
                  accept=".csv,.txt" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFileUpload}
                />
              </div>
            </div>
          </div>

          {/* List Preview */}
          <div className="flex flex-col h-full max-h-[500px]">
            <div className="flex flex-col gap-2 mb-3">
              <div className="flex justify-between items-center h-8">
                <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                  名单预览 
                  <span className="text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full">
                    {names.length}
                  </span>
                </h3>
                {names.length > 0 && (
                  <button 
                    type="button"
                    onClick={handleClearAll} 
                    className={`text-xs font-medium px-3 py-1 rounded transition-all duration-200 ${
                      isConfirmingClear 
                        ? 'bg-red-600 text-white hover:bg-red-700 shadow-md transform scale-105' 
                        : 'text-red-500 hover:text-red-700 hover:bg-red-50'
                    }`}
                  >
                    {isConfirmingClear ? '确定清空?' : '清空所有'}
                  </button>
                )}
              </div>
              
              {/* Duplicate Warning */}
              {nameAnalysis.hasDuplicates && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 flex justify-between items-center animate-fade-in">
                  <div className="flex items-center gap-2 text-xs text-orange-700">
                    <AlertCircle className="w-4 h-4" />
                    <span>发现重复姓名</span>
                  </div>
                  <button 
                    type="button"
                    onClick={removeDuplicates}
                    className={`flex items-center gap-1 text-xs border px-2 py-1 rounded shadow-sm transition-all duration-200 ${
                      isConfirmingDedup
                        ? 'bg-orange-500 text-white border-orange-600 hover:bg-orange-600'
                        : 'bg-white border-orange-200 text-orange-700 hover:bg-orange-100'
                    }`}
                  >
                    <UserX className="w-3 h-3" />
                    {isConfirmingDedup ? '确定去重?' : '一键去重'}
                  </button>
                </div>
              )}
            </div>
            
            <div className="flex-1 overflow-y-auto bg-slate-50 rounded-lg border border-slate-200 p-2">
              {names.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                  <UserPlus className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-sm">暂无名单。</p>
                  <button 
                    type="button"
                    onClick={addMockData}
                    className="mt-4 text-brand-600 hover:underline text-sm"
                  >
                    试用模拟数据
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {names.map((person) => {
                    const isDuplicate = nameAnalysis.counts[person.name] > 1;
                    return (
                      <div 
                        key={person.id} 
                        className={`group flex justify-between items-center p-2 rounded shadow-sm border transition-colors
                          ${isDuplicate 
                            ? 'bg-orange-50 border-orange-200' 
                            : 'bg-white border-slate-100 hover:border-brand-200'
                          }
                        `}
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className={`truncate text-sm ${isDuplicate ? 'text-orange-800 font-medium' : 'text-slate-700'}`}>
                            {person.name}
                          </span>
                          {isDuplicate && (
                            <span className="text-[10px] bg-orange-200 text-orange-800 px-1.5 py-0.5 rounded-full shrink-0">
                              重复
                            </span>
                          )}
                        </div>
                        <button 
                          type="button"
                          onClick={() => removePerson(person.id)}
                          className="text-slate-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {names.length > 0 && (
           <div className="mt-8 flex justify-end">
             <button 
               type="button"
               onClick={onNext}
               className="bg-brand-600 text-white px-8 py-3 rounded-lg hover:bg-brand-700 font-semibold shadow-lg shadow-brand-500/30 transition-all transform hover:-translate-y-0.5"
             >
               开始活动 &rarr;
             </button>
           </div>
        )}
      </div>
    </div>
  );
};

export default InputSection;