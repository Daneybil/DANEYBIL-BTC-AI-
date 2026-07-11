import React, { useRef, useState } from 'react';
import { ChatSession, SystemConfig } from '../types';
import { 
  MessageSquare, 
  FolderGit2, 
  PhoneCall, 
  Database, 
  Plus, 
  Trash2, 
  Key, 
  Cpu, 
  Settings,
  Camera,
  RefreshCw,
  Shield,
  Moon
} from 'lucide-react';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  currentTab: 'chat' | 'project' | 'voice' | 'memory';
  onChangeTab: (tab: 'chat' | 'project' | 'voice' | 'memory') => void;
  config: SystemConfig;
  onChangeConfig: (newConfig: SystemConfig) => void;
  avatar: string | null;
  onUpdateAvatar: (avatar: string | null) => void;
}

export default function Sidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  currentTab,
  onChangeTab,
  config,
  onChangeConfig,
  avatar,
  onUpdateAvatar
}: SidebarProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(config.nvidiaApiKey);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveKey = () => {
    onChangeConfig({
      ...config,
      nvidiaApiKey: tempKey,
      useNvidia: tempKey.trim().length > 0
    });
    setShowSettings(false);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onUpdateAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const navItems = [
    { id: 'chat', label: 'Conversational Chat', icon: MessageSquare },
    { id: 'project', label: 'Developer Workspace', icon: FolderGit2 },
    { id: 'voice', label: 'Neural Voice AI', icon: PhoneCall },
    { id: 'memory', label: 'Synapse Memory', icon: Database }
  ] as const;

  return (
    <div className="w-80 h-full bg-white border-r border-slate-200/80 flex flex-col text-slate-800 select-none shadow-sm z-10">
      {/* Hidden file input for avatar upload */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleAvatarChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Brand Header */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-4">
          {/* Circular Interactive Logo/Avatar with Hover Edit */}
          <div 
            onClick={handleAvatarClick}
            className="relative w-12 h-12 rounded-full overflow-hidden bg-slate-900 border-2 border-blue-500/10 shadow-sm cursor-pointer group shrink-0 transition-transform hover:scale-105 active:scale-95"
            title="Click to upload personal logo / avatar"
          >
            {avatar ? (
              <img 
                src={avatar} 
                alt="AI Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-sm tracking-wide">
                DB
              </div>
            )}
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Camera className="w-4 h-4 text-white" />
            </div>
          </div>

          <div className="min-w-0">
            <h1 className="text-lg font-black tracking-tight text-slate-900 leading-tight">
              DANEYBIL BTC AI
            </h1>
            <p className="text-xs text-slate-500 font-bold tracking-wide">
              AI Coding Platform
            </p>
          </div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="p-4 space-y-1">
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-2 mb-2">Workspace</p>
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive 
                  ? 'bg-blue-50 text-blue-600 font-bold shadow-sm' 
                  : 'hover:bg-slate-50 hover:text-slate-900 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Session History */}
      <div className="flex-1 flex flex-col min-h-0 border-t border-slate-100">
        <div className="p-4 pb-2 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-2">History</span>
          <button 
            onClick={onNewSession}
            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
            title="Create New Session"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 space-y-1 scrollbar-none">
          {sessions.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 font-mono italic">
              No sessions found
            </div>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === activeSessionId && currentTab === 'chat';
              return (
                <div
                  key={session.id}
                  className={`group w-full flex items-center justify-between p-2.5 rounded-xl text-xs transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-blue-50/50 text-blue-700 font-bold border border-blue-100/60' 
                      : 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                  }`}
                  onClick={() => {
                    onSelectSession(session.id);
                    onChangeTab('chat');
                  }}
                >
                  <div className="flex items-center gap-2 truncate flex-1 mr-2">
                    <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span className="truncate text-left font-sans">{session.title}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-red-50 text-slate-400 hover:text-red-600 transition-all shrink-0"
                    title="Delete Chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Branding Area */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 text-center">
        <p className="text-[10px] text-slate-400 font-medium tracking-wider">
          DANEYBIL BTC AI v1.2.0
        </p>
      </div>
    </div>
  );
}
