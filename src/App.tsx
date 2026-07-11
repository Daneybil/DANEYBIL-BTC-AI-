import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ProjectBuilder from './components/ProjectBuilder';
import VoiceMode from './components/VoiceMode';
import MemoryConsole from './components/MemoryConsole';
import { ChatSession, Message, SystemConfig, VoiceCallState, ProjectModel } from './types';
import confetti from 'canvas-confetti';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://daneybil-btc-ai-production.up.railway.app').replace(/\/$/, '');

export default function App() {
  const [currentTab, setCurrentTab] = useState<'chat' | 'project' | 'voice' | 'memory'>('chat');
  
  // Chat sessions state
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  
  // App system configuration state
  const [config, setConfig] = useState<SystemConfig>({
    nvidiaApiKey: '',
    useNvidia: false,
    activeModel: 'Gemini 3.5 Flash',
    voiceEnabled: true,
    voiceVoiceName: 'Google US English'
  });

  const [avatar, setAvatar] = useState<string | null>(() => {
    return localStorage.getItem('nbtc_avatar') || null;
  });

  const handleUpdateAvatar = (newAvatar: string | null) => {
    setAvatar(newAvatar);
    if (newAvatar) {
      localStorage.setItem('nbtc_avatar', newAvatar);
    } else {
      localStorage.removeItem('nbtc_avatar');
    }
  };

  // Voice Interaction state
  const [voiceState, setVoiceState] = useState<VoiceCallState>({
    isActive: false,
    status: 'idle',
    transcript: '',
    aiResponseText: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectModel | null>(null);

  // Recognition ref
  const speechRecognitionRef = React.useRef<any>(null);

  // ==========================================
  // SYNC & FETCH SESSIONS FROM EXPRESS BACKEND
  // ==========================================
  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/sessions`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
        if (data.length > 0 && !activeSessionId) {
          setActiveSessionId(data[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to load chat sessions from backend API');
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  // Save session helper
  const handleSaveSessionToBackend = async (session: ChatSession) => {
    try {
      await fetch(`${API_BASE_URL}/api/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(session)
      });
    } catch (e) {
      console.error('Failed to save session to backend API');
    }
  };

  // Delete session helper
  const handleDeleteSession = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/sessions/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const filtered = sessions.filter((s) => s.id !== id);
        setSessions(filtered);
        if (activeSessionId === id) {
          setActiveSessionId(filtered.length > 0 ? filtered[0].id : null);
        }
      }
    } catch (e) {
      console.error('Failed to delete session');
    }
  };

  const handleNewSession = () => {
    const id = 'chat_' + Math.random().toString(36).substring(2, 11);
    const newSession: ChatSession = {
      id,
      title: `Coding Chat ${sessions.length + 1}`,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setSessions([newSession, ...sessions]);
    setActiveSessionId(id);
    setCurrentTab('chat');
    handleSaveSessionToBackend(newSession);
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

  // ==========================================
  // SPEECH RECOGNITION (VOICE INPUT CONTROL)
  // ==========================================
  useEffect(() => {
    // Cross-browser setup
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionClass) {
      const rec = new SpeechRecognitionClass();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        setVoiceState(prev => ({ ...prev, status: 'listening' }));
      };

      rec.onresult = (e: any) => {
        const speechToText = e.results[0][0].transcript;
        setVoiceState(prev => ({
          ...prev,
          transcript: speechToText,
          status: 'thinking'
        }));
        // Send speech text as prompt to the AI!
        handleSendMessage(speechToText, true);
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error', e);
        setIsListening(false);
        setVoiceState(prev => ({ ...prev, status: 'idle' }));
      };

      rec.onend = () => {
        setIsListening(false);
      };

      speechRecognitionRef.current = rec;
    }
  }, [sessions, activeSessionId]);

  const handleToggleVoiceRecording = () => {
    if (!speechRecognitionRef.current) {
      alert("Voice speech recognition is currently unavailable in this browser engine.");
      return;
    }

    if (isListening) {
      speechRecognitionRef.current.stop();
    } else {
      speechRecognitionRef.current.start();
    }
  };

  // ==========================================
  // TEXT-TO-SPEECH (SPEECH SYNTHESIS)
  // ==========================================
  const triggerTextToSpeechPlayback = (textToSpeak: string) => {
    if (!config.voiceEnabled || !('speechSynthesis' in window)) return;

    // Stop current speaking cue
    window.speechSynthesis.cancel();

    // Clean markdown before speaking
    const cleanText = textToSpeak
      .replace(/```[\s\S]*?```/g, ' [Generating Code Block here] ') // skip code blocks in speaking
      .replace(/[\*#_`]/g, '')
      .trim();

    const finalSpeechText = cleanText.substring(0, 300) + (cleanText.length > 300 ? " and continuing..." : "");

    const utterance = new SpeechSynthesisUtterance(finalSpeechText);
    
    // Attempt selecting user preferred voice
    const voices = window.speechSynthesis.getVoices();
    const selectedVoice = voices.find(v => v.name.includes(config.voiceVoiceName));
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
      setVoiceState(prev => ({ ...prev, status: 'speaking' }));
    };

    utterance.onend = () => {
      setVoiceState(prev => ({ ...prev, status: 'idle' }));
    };

    window.speechSynthesis.speak(utterance);
  };

  // ==========================================
  // CORE SEND MESSAGE AND AI CONNECTIONS
  // ==========================================
  const handleSendMessage = async (textToSend: string, isFromVoice = false) => {
    if (!textToSend.trim() || isGenerating) return;

    let targetSession = activeSession;
    if (!targetSession) {
      // Create new session if none is currently active
      const id = 'chat_' + Math.random().toString(36).substring(2, 11);
      targetSession = {
        id,
        title: textToSend.substring(0, 24) + '...',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      setSessions(prev => [targetSession!, ...prev]);
      setActiveSessionId(id);
    }

    const userMessage: Message = {
      id: 'msg_' + Math.random().toString(36).substring(2, 11),
      role: 'user',
      content: textToSend,
      timestamp: Date.now(),
      voiceInput: isFromVoice
    };

    const updatedMessages = [...targetSession.messages, userMessage];
    const updatedSession = {
      ...targetSession,
      messages: updatedMessages,
      title: targetSession.title === 'Coding Chat ' + sessions.length || targetSession.title.startsWith('Coding Chat')
        ? textToSend.substring(0, 30) + (textToSend.length > 30 ? '...' : '')
        : targetSession.title
    };

    // Update client UI sessions lists instantly
    setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s));
    setIsGenerating(true);
    setVoiceState(prev => ({ ...prev, status: 'thinking' }));

    try {
      const chatEndpointResponse = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          isProjectMode: currentTab === 'project' || textToSend.toLowerCase().includes('project mode'),
          customApiKey: config.nvidiaApiKey
        })
      });

      if (!chatEndpointResponse.ok) {
        throw new Error(`AI Request error status: ${chatEndpointResponse.status}`);
      }

      const responseJson = await chatEndpointResponse.json();
      const assistantText = responseJson.content || 'No text content returned.';
      const modelUsedName = responseJson.modelUsed || 'AI Core';

      // 📦 PARSE DYNAMIC MODEL OUTPUTS FOR SPECIALIZED PROJECT STRUCTURES (json-project blocks)
      let parsedProject: ProjectModel | null = null;
      const projectBlockRegex = /```json-project\s*([\s\S]*?)\s*```/;
      const projectMatch = assistantText.match(projectBlockRegex);
      
      if (projectMatch && projectMatch[1]) {
        try {
          const rawJson = projectMatch[1].trim();
          const cleanProjectData = JSON.parse(rawJson);
          if (cleanProjectData.name && Array.isArray(cleanProjectData.files)) {
            parsedProject = {
              id: 'proj_' + Math.random().toString(36).substring(2, 11),
              name: cleanProjectData.name,
              description: cleanProjectData.description || 'Full applet repository',
              files: cleanProjectData.files,
              createdAt: Date.now()
            };
            
            // Auto trigger beautiful visual particles celebrating full source compiled!
            confetti({
              particleCount: 150,
              spread: 80,
              origin: { y: 0.6 },
              colors: ['#f7931a', '#ffb042', '#ffffff']
            });
            
            // Pre-load in the active workspace
            setActiveProject(parsedProject);
          }
        } catch (jsonErr) {
          console.error('Failed to parse model-generated software folder schema', jsonErr);
        }
      }

      const assistantMessage: Message = {
        id: 'msg_' + Math.random().toString(36).substring(2, 11),
        role: 'assistant',
        content: assistantText,
        timestamp: Date.now(),
        generatedProject: parsedProject,
        modelUsed: modelUsedName
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      const finalSession = {
        ...updatedSession,
        messages: finalMessages,
        updatedAt: Date.now()
      };

      setSessions(prev => prev.map(s => s.id === finalSession.id ? finalSession : s));
      handleSaveSessionToBackend(finalSession);

      // Trigger active Text-to-Speech playback if voice enabled or tab active
      if (config.voiceEnabled || voiceState.isActive) {
        setVoiceState(prev => ({
          ...prev,
          aiResponseText: assistantText,
          status: 'speaking'
        }));
        triggerTextToSpeechPlayback(assistantText);
      } else {
        setVoiceState(prev => ({ ...prev, status: 'idle' }));
      }

    } catch (apiErr: any) {
      console.error('Core AI connection failed', apiErr);
      
      const errorMessage: Message = {
        id: 'msg_' + Math.random().toString(36).substring(2, 11),
        role: 'assistant',
        content: `Error: Unable to connect with the AI Synapse modules. Ensure your API keys are securely loaded.\n\nDetails: ${apiErr.message}`,
        timestamp: Date.now(),
        error: true
      };

      const finalSessionWithError = {
        ...updatedSession,
        messages: [...updatedMessages, errorMessage],
        updatedAt: Date.now()
      };
      
      setSessions(prev => prev.map(s => s.id === finalSessionWithError.id ? finalSessionWithError : s));
      setVoiceState(prev => ({ ...prev, status: 'idle' }));
    } finally {
      setIsGenerating(false);
    }
  };

  // ==========================================
  // VOICE CALL / REAL-TIME COMMS SIMULATOR
  // ==========================================
  const handleStartVoiceCall = () => {
    setVoiceState({
      isActive: true,
      status: 'listening',
      transcript: '',
      aiResponseText: ''
    });
    // Trigger mic recording automatically on voice call initiation
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.start();
    }
  };

  const handleStopVoiceCall = () => {
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState({
      isActive: false,
      status: 'idle',
      transcript: '',
      aiResponseText: ''
    });
  };

  const handleToggleMute = () => {
    setConfig(prev => ({
      ...prev,
      voiceEnabled: !prev.voiceEnabled
    }));
    if (config.voiceEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-800 overflow-hidden font-sans">
      
      {/* Sidebar Panel Navigation */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => {
          setActiveSessionId(id);
          setCurrentTab('chat');
        }}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        currentTab={currentTab}
        onChangeTab={setCurrentTab}
        config={config}
        onChangeConfig={setConfig}
        avatar={avatar}
        onUpdateAvatar={handleUpdateAvatar}
      />

      {/* Main Panel Content Render Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {currentTab === 'chat' && (
          <ChatWindow
            messages={activeSession?.messages || []}
            onSendMessage={handleSendMessage}
            isGenerating={isGenerating}
            isListening={isListening}
            onToggleVoiceRecording={handleToggleVoiceRecording}
            config={config}
            onLoadProjectToBuilder={(project) => {
              setActiveProject(project);
              setCurrentTab('project');
            }}
            voiceState={voiceState}
            onStartVoiceCall={handleStartVoiceCall}
            onStopVoiceCall={handleStopVoiceCall}
            avatar={avatar}
          />
        )}

        {currentTab === 'project' && (
          <ProjectBuilder
            activeProject={activeProject}
            onSendMessage={handleSendMessage}
            isGenerating={isGenerating}
          />
        )}

        {currentTab === 'voice' && (
          <VoiceMode
            voiceState={voiceState}
            onStartVoiceCall={handleStartVoiceCall}
            onStopVoiceCall={handleStopVoiceCall}
            onToggleMute={handleToggleMute}
            onSendMessage={handleSendMessage}
            config={config}
            onChangeConfig={setConfig}
            avatar={avatar}
          />
        )}

        {currentTab === 'memory' && (
          <MemoryConsole
            onSendMessage={handleSendMessage}
          />
        )}
      </div>
    </div>
  );
}
