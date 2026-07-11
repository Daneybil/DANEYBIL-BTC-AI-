export interface ProjectFile {
  name: string;
  path: string;
  content: string;
  language: string;
}

export interface ProjectModel {
  id: string;
  name: string;
  description: string;
  files: ProjectFile[];
  createdAt: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  voiceInput?: boolean;
  generatedProject?: ProjectModel | null;
  modelUsed?: string;
  error?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface SystemConfig {
  nvidiaApiKey: string;
  useNvidia: boolean;
  activeModel: string;
  voiceEnabled: boolean;
  voiceVoiceName: string;
}

export interface VoiceCallState {
  isActive: boolean;
  status: 'idle' | 'listening' | 'thinking' | 'speaking';
  transcript: string;
  aiResponseText: string;
}
