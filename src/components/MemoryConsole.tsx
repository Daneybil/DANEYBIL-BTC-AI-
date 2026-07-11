import React, { useState, useEffect } from 'react';
import { Database, Crown, Key, Save, Trash2, Cpu, Music, Play, Plus, BookOpen, Clock, RefreshCw } from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://daneybil-btc-ai-production.up.railway.app').replace(/\/$/, '');

interface MemoryConsoleProps {
  onSendMessage: (text: string, voiceInput?: boolean) => void;
}

export default function MemoryConsole({ onSendMessage }: MemoryConsoleProps) {
  const [memoryState, setMemoryState] = useState<{
    notes: string;
    projects: Array<{ id: string; name: string; timestamp: number; summary: string }>;
    instructions: string[];
  }>({
    notes: '',
    projects: [],
    instructions: []
  });

  const [newInstruction, setNewInstruction] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch persistent memory on load
  const fetchMemory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/memory`);
      if (res.ok) {
        const data = await res.json();
        setMemoryState(data);
      }
    } catch (e) {
      console.error('Failed to load neural memory');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMemory();
  }, []);

  const handleSaveMemory = async (updatedData = memoryState) => {
    setIsSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/memory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      if (res.ok) {
        setMemoryState(updatedData);
      }
    } catch (e) {
      console.error('Failed to save memory changes');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddInstruction = () => {
    if (newInstruction.trim()) {
      const updatedInstructions = [...memoryState.instructions, newInstruction.trim()];
      const updated = { ...memoryState, instructions: updatedInstructions };
      setMemoryState(updated);
      handleSaveMemory(updated);
      setNewInstruction('');
    }
  };

  const handleDeleteInstruction = (index: number) => {
    const updatedInstructions = memoryState.instructions.filter((_, idx) => idx !== index);
    const updated = { ...memoryState, instructions: updatedInstructions };
    setMemoryState(updated);
    handleSaveMemory(updated);
  };

  const handleClearHistory = () => {
    if (confirm("Are you sure you want to reset DANEYBIL BTC AI's persistent neural nodes? This action is irreversible.")) {
      const updated = {
        notes: "DANEYBIL BTC AI has successfully initialized long-term memory system. Owner: DANEYBIL (ANI ODINAKA JOHN). Platform: Professional Coding Environment.",
        projects: [],
        instructions: []
      };
      setMemoryState(updated);
      handleSaveMemory(updated);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8fafc] overflow-y-auto p-6 text-slate-700">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        
        {/* Memory System Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/10">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-tight font-sans uppercase">Synapse Memory Console</h1>
              <p className="text-xs text-slate-500 font-sans">View and manage long-term contexts and directives governing AI responses.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchMemory}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-500 text-slate-600 hover:text-blue-600 transition-all text-xs flex items-center gap-1.5 shadow-sm font-semibold"
              title="Refresh Memory Index"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync</span>
            </button>
            <button
              onClick={handleClearHistory}
              className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100/80 text-red-600 transition-all text-xs flex items-center gap-1.5 shadow-xs font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Nodes</span>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 text-center space-y-3 font-sans text-xs text-slate-400">
            <div className="w-8 h-8 rounded-full border-2 border-t-blue-600 border-slate-200 animate-spin mx-auto"></div>
            <p>Syncing long-term database blocks...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left side: Core Context Notes (2 columns) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4.5 h-4.5 text-blue-600" />
                    <h3 className="text-sm font-bold text-slate-900 font-sans uppercase tracking-tight">Active Context Memories</h3>
                  </div>
                  {isSaving && <span className="text-[10px] text-blue-600 font-bold animate-pulse">Syncing...</span>}
                </div>

                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  The custom instructions below are loaded persistently into the system prompts of every session. Use this to inject custom APIs, rules, libraries, or project specifications.
                </p>

                <textarea
                  value={memoryState.notes}
                  onChange={(e) => setMemoryState({ ...memoryState, notes: e.target.value })}
                  placeholder="Insert custom core memories, project specs, or general API information here..."
                  className="w-full h-80 bg-slate-50 text-xs font-mono p-4 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-blue-500 resize-none leading-relaxed shadow-inner"
                />

                <button
                  onClick={() => handleSaveMemory()}
                  className="px-4.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-widest rounded-xl flex items-center gap-2 transition-all shadow-md shadow-blue-500/10"
                >
                  <Save className="w-4 h-4 shrink-0" />
                  Save Context Notes
                </button>
              </div>

              {/* Developer directives list */}
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4.5 h-4.5 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-sans uppercase tracking-tight">Persistent Developer Directives</h3>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newInstruction}
                    onChange={(e) => setNewInstruction(e.target.value)}
                    placeholder="E.g., 'Ensure smart contracts always use Solidity v0.8.20'"
                    className="flex-1 bg-slate-50 text-xs font-sans p-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-blue-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddInstruction();
                    }}
                  />
                  <button
                    onClick={handleAddInstruction}
                    className="px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs flex items-center justify-center gap-1 transition-all shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>

                <div className="space-y-1.5 max-h-60 overflow-y-auto scrollbar-none">
                  {memoryState.instructions.length === 0 ? (
                    <p className="text-xs text-slate-400 font-sans italic p-3 text-center">No custom developer directives configured yet.</p>
                  ) : (
                    memoryState.instructions.map((inst, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-700 font-medium font-sans">
                        <span className="truncate pr-4">{inst}</span>
                        <button
                          onClick={() => handleDeleteInstruction(idx)}
                          className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right side: Memory stats & Historic code projects (1 column) */}
            <div className="space-y-6">
              
              {/* Owner card */}
              <div className="rounded-2xl bg-white border border-blue-100 p-5 space-y-4 shadow-sm relative overflow-hidden">
                <div className="absolute right-0 top-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl"></div>
                <div className="flex items-center gap-2">
                  <Crown className="w-4.5 h-4.5 text-amber-500 shrink-0" />
                  <span className="text-xs font-bold text-blue-800 tracking-wider font-sans uppercase">Identity Verification</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-md shadow-blue-500/10">
                    AN
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 font-sans">ANI ODINAKA JOHN</h4>
                    <p className="text-[10px] text-blue-600 font-bold font-mono">DANEYBIL MUSIC STAR 👑🐐</p>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-100 pt-3 flex gap-2 font-sans font-medium">
                  <Music className="w-3.5 h-3.5 text-blue-600 animate-bounce shrink-0" />
                  <span>Verified credentials active with zero limitation protocols. Complete administrative override authorized.</span>
                </div>
              </div>

              {/* Historic code projects */}
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4.5 h-4.5 text-slate-500" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-sans">Historic Workspace Cache</h3>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed font-sans font-medium">
                  Completed project schemas indexed in memory. Click to review or expand their layouts inside standard chat.
                </p>

                <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-none">
                  {memoryState.projects.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-400 font-sans italic font-medium">
                      No past projects found in neural cache.
                    </div>
                  ) : (
                    memoryState.projects.map((proj) => (
                      <button
                        key={proj.id}
                        onClick={() => onSendMessage(`Let's review our past project: '${proj.name}'. Can you write an update for it?`, false)}
                        className="w-full text-left p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 hover:border-blue-500/20 hover:bg-blue-50/10 transition-all space-y-1 group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 group-hover:text-slate-900 truncate font-sans">{proj.name}</span>
                          <span className="text-[9px] text-slate-400 font-mono font-medium">{new Date(proj.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-1 font-sans">{proj.summary}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
