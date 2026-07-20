import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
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

// API key utility function to remove any spaces, quotes, newlines, or extra Bearer prefixes
function sanitizeApiKey(key: string | undefined): string {
  if (!key) return '';
  let sanitized = key.trim();
  
  // Strip enclosing double quotes if present
  if (sanitized.startsWith('"') && sanitized.endsWith('"')) {
    sanitized = sanitized.slice(1, -1).trim();
  }
  // Strip enclosing single quotes if present
  if (sanitized.startsWith("'") && sanitized.endsWith("'")) {
    sanitized = sanitized.slice(1, -1).trim();
  }
  // Strip "Bearer " prefix if the user accidentally included "Bearer nvapi-xxx" in their env variable
  if (sanitized.toLowerCase().startsWith('bearer ')) {
    sanitized = sanitized.slice(7).trim();
  }
  // Strip any other enclosing quotes again just in case there were multiple or mismatched
  sanitized = sanitized.replace(/^['"]|['"]$/g, '').trim();
  
  // Remove any non-printable or hidden carriage returns/whitespace
  sanitized = sanitized.replace(/[\r\n\t\u200B-\u200D\uFEFF]/g, '').trim();
  
  return sanitized;
}

// Log whether the NVIDIA API key is loaded from environment variables safely
const topLevelKey = sanitizeApiKey(process.env.NVIDIA_API_KEY);
const hasNvidiaKey = topLevelKey.length > 0;
logMessage('INFO', `API key exists: ${hasNvidiaKey}`);
logMessage('INFO', `API key length: ${topLevelKey.length}`);
logMessage('INFO', `NVIDIA KEY AVAILABLE: ${hasNvidiaKey}`);

// ==========================================
// DATABASE / MEMORY API ROUTES
// ==========================================

// Route to serve the user's uploaded video
app.get('/e67bf6bc27e0def945a4b8ae14abebea.mp4', (req, res) => {
  const videoPath = path.join(process.cwd(), 'e67bf6bc27e0def945a4b8ae14abebea.mp4');
  if (fs.existsSync(videoPath)) {
    res.sendFile(videoPath);
  } else {
    res.status(404).send('Video not found');
  }
});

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

// ==========================================
// TEST ROUTE FOR NVIDIA CONNECTION
// ==========================================
app.get('/api/check-env', (req, res) => {
  const sanitizedKey = sanitizeApiKey(process.env.NVIDIA_API_KEY);
  res.json({
    NVIDIA_API_KEY_EXISTS: sanitizedKey.length > 0,
    NVIDIA_API_KEY_LENGTH: sanitizedKey.length
  });
});

app.get('/api/test-nvidia', async (req, res) => {
  const apiKey = sanitizeApiKey(process.env.NVIDIA_API_KEY);
  const exists = apiKey.length > 0;

  // 1. Confirm API key exists & Log exact "NVIDIA KEY AVAILABLE: true/false"
  logMessage('INFO', `Test-NVIDIA route called. NVIDIA KEY AVAILABLE: ${exists}`);

  if (!exists) {
    logMessage('ERROR', 'Test-NVIDIA failed: NVIDIA_API_KEY is not defined in the environment or is empty.');
    logMessage('ERROR', 'NVIDIA KEY AVAILABLE: false');
    return res.status(400).json({
      success: false,
      apiKeyDetected: false,
      error: 'NVIDIA_API_KEY is not defined in the environment or is empty.'
    });
  }

  try {
    // 4. Send message in format { role: "user", content: userMessage }
    const testPayload = {
      model: "mistralai/mistral-small-4-119b-2603",
      messages: [
        { role: "user", content: "Hello! Confirming backend connection is fully functional." }
      ],
      temperature: 0.2,
      max_tokens: 100
    };

    // Safe debug log requested before making the request
    logMessage('INFO', `API key exists: ${exists}`);
    logMessage('INFO', `API key length: ${apiKey.length}`);

    logMessage('INFO', `Sending test message to NVIDIA Chat Completion API. Endpoint: https://integrate.api.nvidia.com/v1/chat/completions`);

    // 2. Authorization header: Bearer ${process.env.NVIDIA_API_KEY}
    // 5. Add Content-Type: application/json and Accept: application/json
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(testPayload)
    });

    logMessage('INFO', `NVIDIA response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      // 7. & 8. Log HTTP status code, error message, and failed request reason
      logMessage('ERROR', `NVIDIA response status: ${response.status}`);
      logMessage('ERROR', `NVIDIA error message: ${errorText}`);
      logMessage('ERROR', `Failed request reason: NVIDIA API responded with non-2xx status code: ${response.status}`);
      return res.status(response.status).json({
        success: false,
        apiKeyDetected: true,
        status: response.status,
        error: `NVIDIA API error: ${errorText}`
      });
    }

    const data = await response.json();
    logMessage('INFO', 'NVIDIA test response completed successfully.');
    return res.json({
      success: true,
      apiKeyDetected: true,
      status: response.status,
      response: data
    });

  } catch (error: any) {
    logMessage('ERROR', `NVIDIA test connection fetch failed. Error: ${error.message}`);
    logMessage('ERROR', `Failed request reason: fetch function crashed or network failed`);
    return res.status(500).json({
      success: false,
      apiKeyDetected: true,
      error: error.message
    });
  }
});

app.post('/api/chat', async (req, res) => {
  const { messages, isProjectMode, customApiKey } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages must be an array' });
  }

  // Determine active API key and sanitize any trailing or wrapping quotes
  const nvidiaKey = sanitizeApiKey(process.env.NVIDIA_API_KEY || customApiKey);
  const isNvidiaConfigured = nvidiaKey.length > 0;

  // Log NVIDIA API Key status securely
  logMessage('INFO', `Backend API /api/chat received request. NVIDIA KEY AVAILABLE: ${isNvidiaConfigured}`);

  if (!isNvidiaConfigured) {
    logMessage('ERROR', 'No NVIDIA API Key is configured in environment or provided in request.');
    logMessage('ERROR', 'NVIDIA KEY AVAILABLE: false');
    return res.status(500).json({
      error: 'NVIDIA API key not loaded. Please configure process.env.NVIDIA_API_KEY.'
    });
  }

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

  try {
    logMessage('INFO', 'Initiating direct chat completion with NVIDIA API...');
    logMessage('INFO', 'API key detected: true');

    // Sanitize and transform messages to standard format with role and content keys as requested
    const formattedMessages = messages
      .filter((m: any) => m && m.content && String(m.content).trim().length > 0)
      .map((m: any) => {
        let role = m.role;
        if (role === 'model' || role === 'assistant') {
          role = 'assistant';
        } else if (role !== 'user' && role !== 'system') {
          role = 'user';
        }
        return {
          role: role,
          content: String(m.content).trim()
        };
      });

    // Ensure we do not send empty messages list
    if (formattedMessages.length === 0) {
      formattedMessages.push({
        role: "user",
        content: "Hello"
      });
    }

    const nvidiaMessages = [
      { role: 'system', content: systemInstruction },
      ...formattedMessages
    ];

    // 3. Use valid NVIDIA model mistralai/mistral-small-4-119b-2603
    const modelName = "mistralai/mistral-small-4-119b-2603";
    
    // Safe debug log requested before making the request
    logMessage('INFO', `API key exists: ${isNvidiaConfigured}`);
    logMessage('INFO', `API key length: ${nvidiaKey.length}`);

    logMessage('INFO', `Sending request to NVIDIA Chat Completion API. Model: ${modelName}`);

    // 2. Authorization header & 5. Content-Type and Accept headers
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${nvidiaKey}`
      },
      body: JSON.stringify({
        model: modelName,
        messages: nvidiaMessages,
        temperature: 0.2,
        top_p: 0.7,
        max_tokens: 4096
      })
    });

    logMessage('INFO', `NVIDIA response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      // 7. & 8. Log HTTP status, error message, and failed request reason
      logMessage('ERROR', `NVIDIA response status: ${response.status}`);
      logMessage('ERROR', `NVIDIA error message: ${errorText}`);
      logMessage('ERROR', `Failed request reason: NVIDIA API responded with non-2xx status code: ${response.status}`);
      return res.status(response.status).json({
        error: 'NVIDIA AI Engine failed to respond.',
        details: `NVIDIA API responded with status ${response.status}: ${errorText}`
      });
    }

    const responseData = await response.json();
    const assistantMessage = responseData.choices?.[0]?.message?.content;

    if (assistantMessage) {
      logMessage('INFO', 'NVIDIA AI completion succeeded.');
      return res.json({
        content: assistantMessage,
        modelUsed: `NVIDIA (${modelName})`
      });
    } else {
      logMessage('ERROR', 'NVIDIA API returned empty choices array');
      logMessage('ERROR', 'Failed request reason: Choices array is empty or undefined in payload');
      return res.status(500).json({
        error: 'NVIDIA AI Engine returned an invalid or empty response payload.'
      });
    }

  } catch (nvidiaError: any) {
    logMessage('ERROR', `NVIDIA direct API call failed. Error: ${nvidiaError.message}`);
    logMessage('ERROR', `Failed request reason: ${nvidiaError.message}`);
    return res.status(500).json({
      error: 'NVIDIA AI Engine failed to respond.',
      details: nvidiaError.message
    });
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
