import React, { useState, useEffect } from 'react';
import { VoiceCallState, SystemConfig } from '../types';
import { 
  PhoneCall, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Radio, 
  ShieldCheck, 
  Play, 
  Square, 
  Activity, 
  Sparkles 
} from 'lucide-react';

interface VoiceModeProps {
  voiceState: VoiceCallState;
  onStartVoiceCall: () => void;
  onStopVoiceCall: () => void;
  onToggleMute: () => void;
  onSendMessage: (text: string, voiceInput?: boolean) => void;
  config: SystemConfig;
  onChangeConfig: (newConfig: SystemConfig) => void;
  avatar: string | null;
}

export default function VoiceMode({
  voiceState,
  onStartVoiceCall,
  onStopVoiceCall,
  onToggleMute,
  onSendMessage,
  config,
  onChangeConfig,
  avatar
}: VoiceModeProps) {
  const [bouncingBars, setBouncingBars] = useState<number[]>([15, 15, 15, 15, 15, 15, 15, 15, 15, 15]);

  // Generate interactive waves/oscilloscope simulation when speaking or listening
  useEffect(() => {
    if (!voiceState.isActive) return;

    const interval = setInterval(() => {
      setBouncingBars((prev) => 
        prev.map(() => {
          if (voiceState.status === 'listening') {
            return Math.floor(Math.random() * 50) + 10; // modest bouncing
          } else if (voiceState.status === 'speaking') {
            return Math.floor(Math.random() * 80) + 20; // high bouncing
          } else if (voiceState.status === 'thinking') {
            return Math.floor(Math.random() * 20) + 5; // slow breathing pulse
          }
          return 10;
        })
      );
    }, 100);

    return () => clearInterval(interval);
  }, [voiceState.isActive, voiceState.status]);

  const quickSpeakingPrompts = [
    "Build a clean responsive landing page using Tailwind",
    "Explain Solidity reentrancy protection best practices",
    "Create a secure Express.js template with JWT authentication",
    "Write a quick TypeScript function to debounce user input"
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-y-auto p-6 text-slate-700">
      {/* Upper branding layout */}
      <div className="max-w-4xl mx-auto w-full flex flex-col items-center py-6">
        <div className="flex items-center gap-2 mb-2">
          <Radio className="w-5 h-5 text-blue-600 animate-pulse" />
          <span className="text-[10px] font-black tracking-widest font-mono text-blue-600 uppercase bg-blue-50 border border-blue-100/60 px-3 py-1 rounded-full">
            REAL-TIME VOICE SYSTEM
          </span>
        </div>
        <h1 className="text-xl font-extrabold font-sans text-slate-900 text-center uppercase tracking-tight">
          Neural Voice Comms
        </h1>
        <p className="text-xs text-slate-500 text-center mt-1 font-sans">
          Fast speech recognition and voice synthesis. Talk directly to DANEYBIL BTC AI.
        </p>
      </div>

      {/* Main Voice visualizer board */}
      <div className="max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-6 my-4 flex-1 items-stretch animate-fadeIn">
        
        {/* Left Side: Voice controls & identity details */}
        <div className="md:col-span-1 rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between space-y-6 shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-950 border border-slate-200 shadow-xs shrink-0">
                {avatar ? (
                  <img 
                    src={avatar} 
                    alt="Logo" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-[10px]">
                    DB
                  </div>
                )}
              </div>
              <h3 className="text-xs font-bold font-sans uppercase text-slate-900 tracking-wider">AI Voice Profile</h3>
            </div>

            <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100/60 space-y-2">
              <p className="text-xs font-bold text-blue-700 font-sans uppercase tracking-wider">
                DANEYBIL BTC AI
              </p>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "I am DANEYBIL BTC AI, your professional software engineering assistant. Speak naturally."
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-sans pb-2 border-b border-slate-100">
              <span className="text-slate-400 font-semibold uppercase">SPEECH SYNTHESIS</span>
              <span className="text-blue-600 font-extrabold">{config.voiceEnabled ? 'ACTIVE' : 'MUTED'}</span>
            </div>

            <button
              onClick={onToggleMute}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all border flex items-center justify-center gap-2 ${
                config.voiceEnabled
                  ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-700 shadow-sm'
                  : 'bg-white hover:bg-slate-50 text-slate-500 border-slate-200 shadow-xs'
              }`}
            >
              {config.voiceEnabled ? <Volume2 className="w-4 h-4 shrink-0" /> : <VolumeX className="w-4 h-4 shrink-0" />}
              {config.voiceEnabled ? 'Mute AI Voice Speech' : 'Enable AI Voice Speech'}
            </button>

            {config.voiceEnabled && (
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-sans">Select Voice Tone</label>
                <select
                  value={config.voiceVoiceName}
                  onChange={(e) => onChangeConfig({ ...config, voiceVoiceName: e.target.value })}
                  className="w-full bg-slate-50 text-xs p-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-blue-500"
                >
                  <option value="Google US English">Default Professional Male</option>
                  <option value="Microsoft David">Natural System David</option>
                  <option value="Microsoft Zira">Natural System Zira</option>
                  <option value="Google UK English Female">UK British Royal Female</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Center: Large animated microphone circle & wave visualizer */}
        <div className="md:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between items-center text-center relative overflow-hidden shadow-sm">
          
          {/* Signal active badge */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-full text-[10px] font-semibold text-slate-500 self-start">
            <Activity className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Voice Status: {voiceState.isActive ? 'Connected' : 'Offline'}</span>
          </div>

          {/* Big mic circular pulse */}
          <div className="my-8 relative flex items-center justify-center">
            {/* Pulsing waves */}
            {voiceState.isActive && (
              <>
                <div className="absolute w-44 h-44 rounded-full bg-blue-500/10 animate-ping [animation-duration:3s]"></div>
                <div className="absolute w-54 h-54 rounded-full bg-blue-500/5 animate-ping [animation-duration:4s] [animation-delay:1s]"></div>
              </>
            )}

            <button
              onClick={voiceState.isActive ? onStopVoiceCall : onStartVoiceCall}
              className={`w-36 h-36 rounded-full flex flex-col items-center justify-center transition-all duration-300 relative border ${
                voiceState.isActive
                  ? 'bg-red-500 border-red-600 text-white shadow-lg shadow-red-500/20 hover:bg-red-600'
                  : 'bg-blue-600 hover:bg-blue-700 border-blue-700 text-white shadow-lg shadow-blue-500/15 hover:scale-105'
              }`}
            >
              <Mic className="w-11 h-11 stroke-[2.2]" />
              <span className="text-[10px] font-bold font-mono tracking-widest mt-2 uppercase">
                {voiceState.isActive ? 'STOP SESSION' : 'TAP TO CONNECT'}
              </span>
            </button>
          </div>

          {/* Bouncing spectrum / wave oscilloscope visualizer */}
          <div className="w-full flex justify-center items-end gap-1 h-20 px-6 my-4 border-b border-slate-100 pb-4">
            {bouncingBars.map((h, i) => (
              <div
                key={i}
                className={`w-2.5 rounded-t transition-all duration-100 ${
                  voiceState.status === 'speaking'
                    ? 'bg-blue-600'
                    : voiceState.status === 'listening'
                    ? 'bg-emerald-500'
                    : 'bg-indigo-300'
                }`}
                style={{ height: `${voiceState.isActive ? h : 4}%` }}
              ></div>
            ))}
          </div>

          {/* State descriptions */}
          <div className="w-full">
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
              STATUS: <span className="text-slate-900">{voiceState.status.toUpperCase()}</span>
            </p>
            <div className="mt-2 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-500 max-w-lg mx-auto flex items-center justify-center font-medium">
              {voiceState.isActive 
                ? voiceState.status === 'listening'
                  ? 'Listening... Speak your programming instructions aloud.'
                  : voiceState.status === 'thinking'
                  ? 'DANEYBIL BTC AI is processing your instructions...'
                  : voiceState.status === 'speaking'
                  ? 'DANEYBIL BTC AI speaking...'
                  : 'Idle. Waiting for voice trigger.'
                : 'Click "TAP TO CONNECT" to start real-time speech interaction.'
              }
            </div>
          </div>

        </div>
      </div>

      {/* Live transcript log */}
      {voiceState.isActive && (
        <div className="max-w-4xl mx-auto w-full p-5 rounded-2xl bg-white border border-slate-200 space-y-4 animate-fadeIn shadow-sm">
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Active Call Transcript</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Your Voice</span>
              <p className="text-xs text-slate-800 leading-relaxed min-h-[30px] font-mono">
                {voiceState.transcript || 'Speak now...'}
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">AI Response</span>
              <p className="text-xs text-slate-700 leading-relaxed min-h-[30px]">
                {voiceState.aiResponseText || 'Waiting for spoken input...'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick speech topics selectors */}
      <div className="max-w-4xl mx-auto w-full p-5 rounded-2xl border border-dashed border-slate-300 bg-white/50 space-y-4 mt-4 text-center sm:text-left">
        <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center justify-center sm:justify-start gap-2 font-sans">
          <Sparkles className="w-4 h-4 text-blue-600" /> Or trigger sample commands directly
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {quickSpeakingPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (voiceState.isActive) {
                  onSendMessage(p, true);
                } else {
                  onStartVoiceCall();
                  onSendMessage(p, true);
                }
              }}
              className="text-left p-3.5 rounded-xl bg-white hover:bg-blue-50/50 border border-slate-200 text-xs text-slate-600 hover:text-blue-600 transition-all font-mono"
            >
              "{p}"
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
