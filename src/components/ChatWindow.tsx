import React, { useState, useRef, useEffect } from 'react';
import { Message, SystemConfig, ProjectModel, VoiceCallState } from '../types';
import { 
  Send, 
  Mic, 
  MicOff, 
  Copy, 
  Check, 
  Download, 
  Cpu, 
  Play, 
  Sparkles,
  FileCode,
  FolderOpen,
  PhoneCall,
  PhoneOff,
  Activity
} from 'lucide-react';

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (text: string, voiceInput?: boolean) => void;
  isGenerating: boolean;
  isListening: boolean;
  onToggleVoiceRecording: () => void;
  config: SystemConfig;
  onLoadProjectToBuilder: (project: ProjectModel) => void;
  voiceState: VoiceCallState;
  onStartVoiceCall: () => void;
  onStopVoiceCall: () => void;
  avatar: string | null;
}

export default function ChatWindow({
  messages,
  onSendMessage,
  isGenerating,
  isListening,
  onToggleVoiceRecording,
  config,
  onLoadProjectToBuilder,
  voiceState,
  onStartVoiceCall,
  onStopVoiceCall,
  avatar
}: ChatWindowProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSend = () => {
    if (input.trim() && !isGenerating) {
      onSendMessage(input.trim(), false);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Modern clean prompt suggestions
  const developerPrompts = [
    { text: "Build a secure ERC-20 Solidity token smart contract project.", label: "Solidity Smart Contract" },
    { text: "Create an Express backend server with JWT auth and route protection.", label: "JWT Auth Backend" },
    { text: "Fix this React bug: 'Cannot read properties of undefined (reading 'map')'.", label: "Troubleshooting" },
    { text: "Build a single page responsive dashboard with interactive charts.", label: "Interactive Dashboard" }
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8fafc] overflow-hidden text-slate-800">
      {/* Upper header */}
      <div className="h-16 border-b border-slate-200/80 px-6 flex items-center justify-between bg-white shadow-xs z-10">
        <div className="flex items-center gap-3">
          {/* Logo / Avatar Display */}
          <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-950 border border-slate-200 shadow-xs shrink-0">
            {avatar ? (
              <img 
                src={avatar} 
                alt="Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-xs">
                DB
              </div>
            )}
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 tracking-tight">
              DANEYBIL BTC AI
            </h2>
            <p className="text-[10px] text-slate-500 font-semibold tracking-wide">
              AI Coding Platform
            </p>
          </div>
        </div>

        {/* Live Voice System Dashboard Feature directly inside the main chat header */}
        <div className="flex items-center gap-3">
          {voiceState.isActive ? (
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <span className="text-[10px] font-mono font-bold text-red-600 tracking-wider mr-1">
                LIVE CALL ({voiceState.status.toUpperCase()})
              </span>
              <button
                onClick={onStopVoiceCall}
                className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all border border-red-200 shadow-sm"
                title="Disconnect Voice Call"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">End Call</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onStartVoiceCall}
              className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all border border-blue-100 shadow-sm"
              title="Start Voice Session"
            >
              <PhoneCall className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              <span>Voice Interaction</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-none bg-white">
        {messages.length === 0 ? (
          <div className="max-w-xl mx-auto py-16 flex flex-col items-center justify-center text-center space-y-8 animate-fadeIn">
            {/* Minimalist modern branding circle */}
            <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-950 border border-slate-200/80 shadow-md">
              {avatar ? (
                <img 
                  src={avatar} 
                  alt="Ghost Coder" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-sm">
                  DB
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight font-sans">
                DANEYBIL BTC AI
              </h1>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed font-sans">
                Type a command, speak a command, and the AI will help you. Experienced in full-stack, Solidity, and secure APIs.
              </p>
            </div>

            {/* Uploaded Video Showcase - Perfectly Centered */}
            <div className="w-full max-w-lg mx-auto bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-950 p-1.5 relative group transition-transform duration-300 hover:scale-[1.01]">
              <div className="absolute top-4 left-4 z-10 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 flex items-center gap-1.5 pointer-events-none">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 tracking-wider">STREAMING NOW</span>
              </div>
              <video 
                src="/e67bf6bc27e0def945a4b8ae14abebea.mp4" 
                controls
                autoPlay
                muted
                loop
                playsInline
                className="w-full aspect-video rounded-xl object-cover bg-black"
              />
            </div>

            {/* Quick clean action grid */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {developerPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(prompt.text, false)}
                  className="p-3.5 text-left bg-[#f8fafc] hover:bg-blue-50/40 border border-slate-200/60 hover:border-blue-500/25 rounded-xl transition-all duration-200 group text-slate-600 hover:text-slate-800"
                >
                  <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest mb-1 font-mono">
                    {prompt.label}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1 italic font-mono">
                    "{prompt.text}"
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role !== 'user' && (
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-950 border border-slate-200 shadow-xs shrink-0">
                    {avatar ? (
                      <img 
                        src={avatar} 
                        alt="DANEYBIL BTC AI" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-[10px]">
                        DB
                      </div>
                    )}
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl p-5 border ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 border-blue-700 text-white rounded-tr-none shadow-sm' 
                    : 'bg-slate-50 border-slate-200/80 text-slate-800 rounded-tl-none shadow-sm'
                }`}>
                  {/* Header Meta */}
                  <div className={`flex items-center justify-between mb-3 pb-2 border-b text-[10px] font-semibold tracking-wider font-mono ${
                    msg.role === 'user' ? 'border-white/10 text-blue-100' : 'border-slate-200/50 text-slate-400'
                  }`}>
                    <span>
                      {msg.role === 'user' ? 'Commander' : 'DANEYBIL BTC AI'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {msg.voiceInput && <span className={`${msg.role === 'user' ? 'bg-white/15 text-white' : 'bg-blue-100 text-blue-700'} px-1.5 py-0.5 rounded-md`}>VOICE</span>}
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="text-sm leading-relaxed space-y-4 font-sans select-text">
                    {parseMessageContent(msg.content, msg.generatedProject, onLoadProjectToBuilder)}
                  </div>
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white font-bold text-xs shadow-sm">
                    CM
                  </div>
                )}
              </div>
            ))}

            {isGenerating && (
              <div className="flex gap-4 justify-start">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-950 border border-slate-200 shadow-xs shrink-0">
                  {avatar ? (
                    <img 
                      src={avatar} 
                      alt="DANEYBIL BTC AI" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-[10px]">
                      DB
                    </div>
                  )}
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl rounded-tl-none p-5 max-w-[85%] text-slate-600 flex items-center gap-3">
                  <div className="flex space-x-1.5">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                  </div>
                  <span className="text-xs font-mono font-medium text-slate-400">Coding...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Suggestion triggers */}
      {messages.length > 0 && !isGenerating && (
        <div className="px-6 py-2.5 bg-slate-50 border-t border-slate-200/60 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
          <button 
            onClick={() => onSendMessage("Explain this code step-by-step.", false)}
            className="text-xs bg-white hover:bg-blue-50 border border-slate-200 text-slate-600 hover:text-blue-600 py-1.5 px-4 rounded-full transition-all font-medium shadow-sm"
          >
            Explain Step-by-Step
          </button>
          <button 
            onClick={() => onSendMessage("Write comprehensive unit tests for this code.", false)}
            className="text-xs bg-white hover:bg-blue-50 border border-slate-200 text-slate-600 hover:text-blue-600 py-1.5 px-4 rounded-full transition-all font-medium shadow-sm"
          >
            Write Unit Tests
          </button>
        </div>
      )}

      {/* Input controls panel */}
      <div className="p-5 bg-white border-t border-slate-200/80 flex flex-col gap-3">
        <div className="flex gap-3 max-w-3xl mx-auto w-full">
          {/* Microphone recording button */}
          <button
            onClick={onToggleVoiceRecording}
            className={`p-3.5 rounded-xl flex items-center justify-center transition-all border ${
              isListening
                ? 'bg-red-500 border-red-600 text-white shadow-lg shadow-red-500/10 animate-pulse'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm'
            }`}
            title={isListening ? "Stop Recording" : "Speak to DANEYBIL BTC AI"}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-blue-600" />}
          </button>

          {/* Text input container */}
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? "Listening to your voice..." : "Ask DANEYBIL BTC AI to write code or build systems..."}
              className="w-full bg-slate-50 text-slate-800 text-sm p-3.5 pr-12 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 resize-none h-12 overflow-hidden font-sans"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={isGenerating || !input.trim()}
              className="absolute right-3 top-2.5 p-1 rounded-md text-blue-600 hover:bg-blue-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Voice Status inside active chat workspace */}
        {voiceState.isActive && (
          <div className="max-w-3xl mx-auto w-full px-2 py-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-[11px] animate-fadeIn">
            <div className="flex items-center gap-2 font-mono font-bold text-slate-500">
              <Activity className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              <span>VOICE STATUS: <span className="text-blue-600">{voiceState.status.toUpperCase()}</span></span>
            </div>
            {voiceState.transcript && (
              <div className="flex-1 text-right truncate italic text-slate-500 font-mono pl-4">
                "{voiceState.transcript}"
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium font-sans max-w-3xl mx-auto w-full px-2">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-spin [animation-duration:8s]" /> Press <kbd className="bg-slate-100 px-1 py-0.5 rounded border border-slate-200 font-bold text-slate-500">Enter</kbd> to execute
          </span>
          <span>DANEYBIL BTC AI Workspace Active</span>
        </div>
      </div>
    </div>
  );
}

// ====================================================================
// PARSING LOGIC FOR CODE AND MARKDOWN
// ====================================================================

function parseMessageContent(
  text: string, 
  generatedProject: ProjectModel | null,
  onLoadProject: (project: ProjectModel) => void
) {
  if (!text) return null;

  let displayText = text;
  const projectBlockRegex = /```json-project[\s\S]*?```/g;
  displayText = text.replace(projectBlockRegex, '').trim();

  const parts = displayText.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-4">
      {parts.map((part, index) => {
        if (part.startsWith('```')) {
          const match = part.match(/```(\w*)\s*([\w\-./]*)?\n([\s\S]*?)```/);
          const lang = match?.[1] || 'plaintext';
          const filename = match?.[2] || '';
          const code = match?.[3] || part.replace(/```/g, '').trim();

          return (
            <CodeBlockViewer 
              key={index} 
              code={code} 
              language={lang} 
              filename={filename} 
            />
          );
        } else {
          return (
            <div key={index} className="space-y-2.5 whitespace-pre-wrap leading-relaxed text-slate-700 text-sm">
              {parseTextFormatting(part)}
            </div>
          );
        }
      })}

      {generatedProject && (
        <div className="mt-5 p-4 rounded-xl bg-blue-50 border border-blue-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex gap-3.5 items-center">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/10">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest font-mono">Dynamic Project Architecture</p>
              <h4 className="text-sm font-bold text-slate-900 mt-0.5">{generatedProject.name}</h4>
              <p className="text-xs text-slate-500 line-clamp-1">{generatedProject.description}</p>
            </div>
          </div>
          <button
            onClick={() => onLoadProject(generatedProject)}
            className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/10"
          >
            <Play className="w-3.5 h-3.5 fill-white text-white" />
            Load in Workspace
          </button>
        </div>
      )}
    </div>
  );
}

// Parse bold and bullets in text
function parseTextFormatting(text: string) {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    // Bullets
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      const bulletContent = line.replace(/^[\s*-]+/, '').trim();
      return (
        <div key={idx} className="flex gap-2 pl-4 text-slate-700">
          <span className="text-blue-600 font-bold shrink-0">•</span>
          <span>{parseInlineBold(bulletContent)}</span>
        </div>
      );
    }
    // Headings
    if (line.trim().startsWith('### ')) {
      return (
        <h3 key={idx} className="text-sm font-bold text-slate-900 uppercase tracking-wider mt-4 mb-2 font-mono">
          {line.replace(/^###\s*/, '')}
        </h3>
      );
    }
    if (line.trim().startsWith('## ')) {
      return (
        <h2 key={idx} className="text-base font-black text-slate-900 border-b border-slate-100 pb-1.5 mt-5 mb-2.5 font-sans">
          {line.replace(/^##\s*/, '')}
        </h2>
      );
    }
    if (line.trim().startsWith('# ')) {
      return (
        <h1 key={idx} className="text-lg font-black text-slate-900 border-l-4 border-blue-600 pl-3 py-1.5 bg-slate-50 rounded-r-xl inline-block mb-3.5 mt-2 font-sans">
          {line.replace(/^#\s*/, '')}
        </h1>
      );
    }
    return <p key={idx} className="min-h-[1rem] leading-relaxed">{parseInlineBold(line)}</p>;
  });
}

function parseInlineBold(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="text-slate-900 font-bold bg-slate-100 px-1.5 py-0.5 rounded text-xs border border-slate-200/40">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

// ==========================================
// CODEBLOCK COMPONENT WITH COPY/DOWNLOAD
// ==========================================

function CodeBlockViewer({ code, language, filename }: { code: string; language: string; filename?: string; key?: any }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const finalFilename = filename || `generated_file.${getFileExtension(language)}`;
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = finalFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#0c1017] my-5 shadow-xs font-mono text-slate-300">
      {/* Code window headbar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#121824] border-b border-[#1c2536]">
        <div className="flex items-center gap-3">
          {/* Mac window dots */}
          <div className="flex space-x-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-400"></span>
          </div>
          <div className="h-3 w-[1px] bg-[#1c2536]"></div>
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-slate-200 font-bold truncate max-w-[200px]" title={filename || 'source-code'}>
              {filename || `Buffer Code`}
            </span>
          </div>
        </div>

        {/* Copy / Download buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleDownload}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
            title="Download File"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Code contents scroll box */}
      <div className="p-4 overflow-x-auto text-xs text-slate-200 bg-[#0c1017] font-mono leading-relaxed max-h-[450px]">
        <pre className="select-text whitespace-pre">{code.trim()}</pre>
      </div>
    </div>
  );
}

function getFileExtension(lang: string): string {
  switch (lang.toLowerCase()) {
    case 'typescript':
    case 'ts':
      return 'ts';
    case 'tsx':
      return 'tsx';
    case 'javascript':
    case 'js':
      return 'js';
    case 'solidity':
    case 'sol':
      return 'sol';
    case 'json':
      return 'json';
    case 'html':
      return 'html';
    case 'css':
      return 'css';
    case 'python':
    case 'py':
      return 'py';
    case 'rust':
    case 'rs':
      return 'rs';
    default:
      return 'txt';
  }
}
