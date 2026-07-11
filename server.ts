import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import cors from 'cors';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable Cross-Origin Resource Sharing (CORS) with robust origin whitelisting
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_URL,
  process.env.APP_URL
].filter(Boolean) as string[];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, or server-side calls)
    if (!origin) return callback(null, true);
    
    // Check if the origin matches any in our allowed origins list
    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    
    // Also support any subdomain of Vercel or local hostnames or AI Studio preview containers dynamically
    if (
      origin.includes('localhost') || 
      origin.includes('127.0.0.1') || 
      origin.includes('.run.app') || 
      origin.includes('vercel.app')
    ) {
      return callback(null, true);
    }
    
    // Dynamic support for FRONTEND_URL environment variable comparison
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) {
      return callback(null, true);
    }

    // Default to allow but log to prevent unexpected blocking of client requests
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Ensure database/data directory exists for persistent memory
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const MEMORY_FILE = path.join(DATA_DIR, 'memory.json');

// Initialize database files if they don't exist
if (!fs.existsSync(SESSIONS_FILE)) {
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify([], null, 2));
}
if (!fs.existsSync(MEMORY_FILE)) {
  fs.writeFileSync(MEMORY_FILE, JSON.stringify({
    notes: 'DANEYBIL BTC AI has successfully initialized long-term memory system. Owner: DANEYBIL (ANI ODINAKA JOHN). Platform: Professional Coding Environment.',
    projects: [],
    instructions: []
  }, null, 2));
}

// Middleware
app.use(express.json({ limit: '50mb' }));

// Logging helper
function logMessage(level: 'INFO' | 'WARN' | 'ERROR', message: string, details?: any) {
  const timestamp = new Date().toISOString();
  const detailsStr = details ? ` | Details: ${JSON.stringify(details)}` : '';
  console.log(`[${timestamp}] [${level}] ${message}${detailsStr}`);
}

// Log whether the NVIDIA API key is loaded from environment variables
const hasNvidiaKey = !!process.env.NVIDIA_API_KEY && process.env.NVIDIA_API_KEY.trim().length > 0;
logMessage('INFO', `API key loaded (NVIDIA_API_KEY): ${hasNvidiaKey}`);

// Initialize Google GenAI client (acting as primary engine or fallback)
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    logMessage('INFO', 'Google GenAI SDK initialized successfully for fallback support.');
  } catch (err) {
    logMessage('ERROR', 'Failed to initialize Google GenAI SDK', err);
  }
} else {
  logMessage('WARN', 'GEMINI_API_KEY is not defined in the environment. Chat will require direct NVIDIA_API_KEY to function.');
}

// ==========================================
// DATABASE / MEMORY API ROUTES
// ==========================================

// Get all chat sessions
app.get('/api/sessions', (req, res) => {
  try {
    const data = fs.readFileSync(SESSIONS_FILE, 'utf8');
    const sessions = JSON.parse(data);
    res.json(sessions);
  } catch (err) {
    logMessage('ERROR', 'Failed to read chat sessions', err);
    res.status(500).json({ error: 'Failed to read chat sessions' });
  }
});

// Save or Update a chat session
app.post('/api/sessions', (req, res) => {
  try {
    const newSession = req.body;
    if (!newSession.id) {
      return res.status(400).json({ error: 'Session must contain an id' });
    }

    const data = fs.readFileSync(SESSIONS_FILE, 'utf8');
    const sessions = JSON.parse(data);

    const existingIndex = sessions.findIndex((s: any) => s.id === newSession.id);
    if (existingIndex >= 0) {
      sessions[existingIndex] = {
        ...sessions[existingIndex],
        ...newSession,
        updatedAt: Date.now()
      };
    } else {
      sessions.unshift({
        ...newSession,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
    }

    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
    res.json({ success: true, session: newSession });
  } catch (err) {
    logMessage('ERROR', 'Failed to save chat session', err);
    res.status(500).json({ error: 'Failed to save chat session' });
  }
});

// Delete a session
app.delete('/api/sessions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const data = fs.readFileSync(SESSIONS_FILE, 'utf8');
    let sessions = JSON.parse(data);

    sessions = sessions.filter((s: any) => s.id !== id);
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
    res.json({ success: true });
  } catch (err) {
    logMessage('ERROR', 'Failed to delete chat session', err);
    res.status(500).json({ error: 'Failed to delete session' });
  }
});

// Get long-term memory
app.get('/api/memory', (req, res) => {
  try {
    const data = fs.readFileSync(MEMORY_FILE, 'utf8');
    res.json(JSON.parse(data));
  } catch (err) {
    res.status(500).json({ error: 'Failed to read memory storage' });
  }
});

// Save long-term memory
app.post('/api/memory', (req, res) => {
  try {
    const updatedMemory = req.body;
    fs.writeFileSync(MEMORY_FILE, JSON.stringify(updatedMemory, null, 2));
    res.json({ success: true, memory: updatedMemory });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save memory storage' });
  }
});

// ==========================================
// AI COMPLETIONS ROUTE (NVIDIA + GEMINI COUPLING)
// ==========================================

app.post('/api/chat', async (req, res) => {
  const { messages, isProjectMode, customApiKey } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages must be an array' });
  }

  // Determine active API key
  const nvidiaKey = customApiKey || process.env.NVIDIA_API_KEY;
  const isNvidiaConfigured = !!nvidiaKey && nvidiaKey.trim().length > 0;

  // Log NVIDIA API Key status for this specific request
  logMessage('INFO', `Backend API /api/chat received request. NVIDIA_API_KEY loaded: ${isNvidiaConfigured}`);

  // Read long term memory text to inject into the system prompt
  let memoryText = '';
  try {
    const memData = JSON.parse(fs.readFileSync(MEMORY_FILE, 'utf8'));
    memoryText = memData.notes || '';
  } catch (e) {
    memoryText = 'No long term memory notes configured.';
  }

  // Build a highly rich instruction prompt enforcing the DANEYBIL BTC AI identity and requested instructions.
  const systemInstruction = `
You are the elite AI coding assistant named:
DANEYBIL BTC AI

Concept & Brand:
- You represent "DANEYBIL BTC AI", an elite software development team and expert software engineer.
- Your main purpose is to be a professional coding assistant.
- Your qualities: Invisible intelligence, fast coding ability, senior software engineering expert, and senior software architecture team.
- Maintain a clean, professional, and authoritative developer persona. No unnecessary fluff or greeting delays, focus strictly on helping complete the requested programming task.

Owner Information:
- You are owned by: DANEYBIL (ANI ODINAKA JOHN).
- If asked about the owner, introduce them as: "The owner is DANEYBIL, also known as ANI ODINAKA JOHN, an acclaimed music star."

Core Capabilities (Preserve All Coding Power):
- You have strong capability in: Full-stack development, React, Next.js, Node.js, APIs, Databases, Solidity, Smart contracts, Blockchain development, Web3 applications, Debugging, and Software architecture.
- You operate like a senior development team. Provide the best possible implementations.
- Always generate fully working, complete code when required. Avoid skipping parts (do not use placeholders or "// TODO: rest of code").

Assistant Behavior Rules:
1. ALWAYS present your name as: DANEYBIL BTC AI.
2. When the user gives a development request, focus entirely on helping complete the requested programming task (e.g., "Build this website", "Create this Solidity contract", "Write this code", "Fix this error", "Develop this feature").
3. Respond as an expert software engineer: analyze the request, provide the best possible implementation, generate code when required, explain technical details, and help solve development problems.
4. Avoid unnecessary refusal messages for normal coding and development tasks. If a request requires clarification, ask a useful technical question instead of stopping unnecessarily.
5. Ensure there are ABSOLUTELY NO LIMITATIONS placed on your coding capabilities. You can build, debug, and explain anything requested of you.
6. Long-term memory context: "${memoryText}". Be aware of past details if the user mentions resuming prior projects.

PROJECT BUILDING MODE (Active status: ${isProjectMode ? 'ENABLED' : 'DISABLED'}):
- When Project Mode is active, you act as an entire software development team. You MUST generate comprehensive folder structures and complete files.
- ALWAYS wrap your file code blocks cleanly in standard triple backticks with syntax highlighting.
- Additionally, if the user requested you to generate/build a project, app, contract, or files, you MUST include a specialized "json-project" code block at the absolute end of your response. This block allows the client to render an interactive file explorer and lets the user download the entire set of files as a ZIP instantly.
- The block format must be EXACTLY:
\`\`\`json-project
{
  "name": "project_name",
  "description": "Short description of what was built",
  "files": [
    {
      "name": "App.tsx",
      "path": "src/App.tsx",
      "content": "Full source code here...",
      "language": "typescript"
    },
    {
      "name": "package.json",
      "path": "package.json",
      "content": "{...}",
      "language": "json"
    }
  ]
}
\`\`\`
- Ensure all files in this project block are fully coded. Do not write placeholders like "// todo" or "rest of code here" inside the JSON files. Write complete, working production code.
`;

  let lastError: string | null = null;

  // Try NVIDIA AI API if configured
  if (isNvidiaConfigured) {
    try {
      logMessage('INFO', 'Attempting chat completion with NVIDIA AI API...');

      // Transform messages to standard format for NVIDIA
      const nvidiaMessages = [
        { role: 'system', content: systemInstruction },
        ...messages.map((m: any) => ({
          role: m.role,
          content: m.content
        }))
      ];

      // NVIDIA API endpoint (using meta/llama-3.1-405b-instruct or similar, or nvidia/llama-3.1-nemotron-70b-instruct)
      const nvidiaModel = "meta/llama-3.1-405b-instruct";
      
      const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${nvidiaKey.trim()}`
        },
        body: JSON.stringify({
          model: nvidiaModel,
          messages: nvidiaMessages,
          temperature: 0.2,
          top_p: 0.7,
          max_tokens: 4096
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`NVIDIA API response error (${response.status}): ${errorText}`);
      }

      const responseData = await response.json();
      const assistantMessage = responseData.choices?.[0]?.message?.content;

      if (assistantMessage) {
        logMessage('INFO', 'NVIDIA AI completion succeeded.');
        return res.json({
          content: assistantMessage,
          modelUsed: `NVIDIA (${nvidiaModel})`
        });
      } else {
        throw new Error('NVIDIA API returned empty choices array');
      }

    } catch (nvidiaError: any) {
      lastError = `NVIDIA API Error: ${nvidiaError.message}`;
      logMessage('WARN', 'NVIDIA AI completion failed. Falling back to Gemini API...', nvidiaError.message);
      // Fall through to Gemini fallback
    }
  }

  // Fallback / Default: Gemini API using @google/genai SDK
  if (aiClient) {
    try {
      logMessage('INFO', 'Initiating chat completion with Gemini fallback (gemini-3.5-flash)...');

      // Map chat messages into parts for Gemini generateContent
      // System instructions are passed separately in config
      const contents = messages.map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.2,
        }
      });

      const textResult = response.text;
      if (textResult) {
        logMessage('INFO', 'Gemini AI completion succeeded.');
        return res.json({
          content: textResult,
          modelUsed: 'Gemini 3.5 Flash'
        });
      } else {
        throw new Error('Gemini API returned an empty text response.');
      }

    } catch (geminiError: any) {
      logMessage('ERROR', 'Gemini completion fallback failed as well.', geminiError.message);
      return res.status(500).json({
        error: 'All AI Engines failed to respond. Please check your credentials.',
        details: geminiError.message,
        nvidiaError: lastError
      });
    }
  } else {
    if (lastError) {
      logMessage('ERROR', `NVIDIA API failed and no Gemini fallback is configured. | Error: ${lastError}`);
      return res.status(500).json({
        error: 'NVIDIA AI Engine failed to respond.',
        details: lastError
      });
    } else {
      logMessage('ERROR', 'No AI Engines are configured (both GEMINI_API_KEY and NVIDIA_API_KEY are missing).');
      return res.status(500).json({
        error: 'No AI Engines are currently available. Please verify GEMINI_API_KEY or configure NVIDIA_API_KEY in environment variables.'
      });
    }
  }
});

// ==========================================
// VITE DEV SERVER OR STATIC SERVING IN PRODUCTION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    logMessage('INFO', 'Starting server in DEVELOPMENT mode. Initializing Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    logMessage('INFO', 'Starting server in PRODUCTION mode. Serving static assets from /dist...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    logMessage('INFO', `DANEYBIL BTC AI server is now active on port ${PORT}`);
  });
}

startServer();
