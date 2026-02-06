import React, { useState } from 'react';
import { Users, Settings, Copy, Check, RefreshCw, Download, ArrowRight, GripVertical, Plus, Trash2, X } from 'lucide-react';
import { Person, GroupResult } from '../types';
import { shuffleArray } from '../utils/helpers';

interface GroupGeneratorProps {
  names: Person[];
  groups?: GroupResult[];
  setGroups?: (groups: GroupResult[]) => void;
  onNext?: () => void;
}

const GroupGenerator: React.FC<GroupGeneratorProps> = ({ names, groups = [], setGroups, onNext }) => {
  const [method, setMethod] = useState<'bySize' | 'byCount'>('bySize');
  const [inputValue, setInputValue] = useState<number>(2);
  const [localGroups, setLocalGroups] = useState<GroupResult[]>(groups);
  const [copied, setCopied] = useState(false);
  
  // Drag and Drop state
  const [draggedMember, setDraggedMember] = useState<{ member: Person, sourceGroupId: number } | null>(null);

  const updateGroups = (newGroups: GroupResult[]) => {
    setLocalGroups(newGroups);
    if (setGroups) {
      setGroups(newGroups);
    }
  };

  const generateGroups = () => {
    if (names.length === 0) return;

    const shuffled = shuffleArray<Person>(names);
    const result: GroupResult[] = [];
    
    if (method === 'bySize') {
      const size = Math.max(1, inputValue);
      for (let i = 0; i < shuffled.length; i += size) {
        result.push({
          groupId: result.length + 1,
          members: shuffled.slice(i, i + size)
        });
      }
    } else {
      const count = Math.max(1, Math.min(inputValue, names.length));
      // Initialize buckets
      for(let i = 0; i < count; i++) {
        result.push({ groupId: i + 1, members: [] });
      }
      // Distribute
      shuffled.forEach((person, index) => {
        result[index % count].members.push(person);
      });
    }
    
    updateGroups(result);
  };

  // --- Drag and Drop Handlers ---

  const handleDragStart = (e: React.DragEvent, member: Person, sourceGroupId: number) => {
    setDraggedMember({ member, sourceGroupId });
    // Identify visually
    e.dataTransfer.effectAllowed = "move";
    // For older browsers/compatibility
    e.dataTransfer.setData("text/plain", JSON.stringify(member));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetGroupId: number) => {
    e.preventDefault();
    
    if (!draggedMember) return;
    if (draggedMember.sourceGroupId === targetGroupId) {
      setDraggedMember(null);
      return;
    }

    const newGroups = localGroups.map(group => {
      // Remove from source
      if (group.groupId === draggedMember.sourceGroupId) {
        return {
          ...group,
          members: group.members.filter(m => m.id !== draggedMember.member.id)
        };
      }
      // Add to target
      if (group.groupId === targetGroupId) {
        return {
          ...group,
          members: [...group.members, draggedMember.member]
        };
      }
      return group;
    });

    updateGroups(newGroups);
    setDraggedMember(null);
  };

  // --- Manual Group Management ---

  const addNewGroup = () => {
    const newId = localGroups.length > 0 
      ? Math.max(...localGroups.map(g => g.groupId)) + 1 
      : 1;
    updateGroups([...localGroups, { groupId: newId, members: [] }]);
  };

  const removeGroup = (groupId: number) => {
    const groupToRemove = localGroups.find(g => g.groupId === groupId);
    if (groupToRemove && groupToRemove.members.length > 0) {
      alert("请先移动该组内的成员到其他组，然后再删除。");
      return;
    }
    updateGroups(localGroups.filter(g => g.groupId !== groupId));
  };

  // --- Utilities ---

  const copyToClipboard = () => {
    const text = localGroups.map(g => 
      `第 ${g.groupId} 组:\n${g.members.map(m => `- ${m.name}`).join('\n')}`
    ).join('\n\n');
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCSV = () => {
    if (localGroups.length === 0) return;

    // BOM for Excel to read UTF-8 correctly
    const BOM = '\uFEFF'; 
    let csvContent = BOM + "组名,姓名\n";
    
    localGroups.forEach(group => {
      group.members.forEach(member => {
        csvContent += `第 ${group.groupId} 组,${member.name}\n`;
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `分组结果_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Settings Panel */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-600" />
            2. 自动分组
          </h2>
          <span className="text-sm bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
            总人数：{names.length}
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-end">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">分组方式</label>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setMethod('bySize')}
                className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all ${method === 'bySize' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                按每组人数
              </button>
              <button
                onClick={() => setMethod('byCount')}
                className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all ${method === 'byCount' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                按分组数量
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              {method === 'bySize' ? '每组人数' : '总组数'}
            </label>
            <div className="relative">
              <Settings className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="number"
                min="1"
                max={names.length}
                value={inputValue}
                onChange={(e) => setInputValue(parseInt(e.target.value) || 1)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
            </div>
          </div>

          <button
            onClick={generateGroups}
            disabled={names.length === 0}
            className="w-full py-2.5 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-semibold shadow-md shadow-brand-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4" />
            生成分组
          </button>
        </div>
      </div>

      {/* Results Visualization */}
      {localGroups.length > 0 && (
        <>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-2 gap-3">
              <h3 className="text-lg font-semibold text-slate-700 flex items-center gap-2">
                分组结果 (共 {localGroups.length} 组)
                <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                  提示：您可以拖拽名字来调整分组
                </span>
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={downloadCSV}
                  className="flex items-center gap-2 text-sm bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-50 font-medium transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  下载 CSV
                </button>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-2 text-sm bg-white border border-brand-200 text-brand-600 px-3 py-1.5 rounded-lg hover:bg-brand-50 font-medium transition-colors shadow-sm"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? '已复制！' : '复制到剪贴板'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {localGroups.map((group) => (
                <div 
                  key={group.groupId} 
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, group.groupId)}
                  className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-all
                    ${draggedMember && draggedMember.sourceGroupId !== group.groupId 
                      ? 'border-brand-300 ring-2 ring-brand-100 bg-brand-50/30' 
                      : 'border-slate-200'
                    }
                  `}
                >
                  <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex justify-between items-center group">
                    <span className="font-bold text-slate-700">第 {group.groupId} 组</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-500">
                        {group.members.length} 人
                      </span>
                      {group.members.length === 0 && (
                        <button 
                          onClick={() => removeGroup(group.groupId)}
                          className="text-slate-300 hover:text-red-500 transition-colors p-1"
                          title="删除空组"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="p-4 min-h-[100px]">
                    {group.members.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400 border-2 border-dashed border-slate-200 rounded-lg">
                        拖拽成员到此处
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {group.members.map((member) => (
                          <li 
                            key={member.id} 
                            draggable
                            onDragStart={(e) => handleDragStart(e, member, group.groupId)}
                            className="text-sm text-slate-600 flex items-center gap-2 p-2 rounded hover:bg-slate-100 cursor-move border border-transparent hover:border-slate-200 transition-all active:cursor-grabbing"
                          >
                            <GripVertical className="w-4 h-4 text-slate-300" />
                            {member.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}

              {/* Add New Group Button */}
              <button
                onClick={addNewGroup}
                className="min-h-[150px] border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:text-brand-600 hover:border-brand-400 hover:bg-brand-50/20 transition-all gap-2 group"
              >
                <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-brand-100 flex items-center justify-center transition-colors">
                  <Plus className="w-6 h-6" />
                </div>
                <span className="font-medium text-sm">新增分组</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-6">
            <button 
               onClick={onNext}
               className="bg-brand-600 text-white px-8 py-3 rounded-lg hover:bg-brand-700 font-semibold shadow-lg shadow-brand-500/30 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
             >
               下一步：按组抽奖 <ArrowRight className="w-5 h-5" />
             </button>
          </div>
        </>
      )}
    </div>
  );
};

export default GroupGenerator;