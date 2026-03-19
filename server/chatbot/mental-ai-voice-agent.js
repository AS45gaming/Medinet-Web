
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// ─── Configuration ────────────────────────────────────────────────────────────
// Configuration is resolved dynamically to ensure dotenv has loaded
const getPythonApiUrl = () => process.env.PYTHON_API_URL || 'http://localhost:5001';
const getPythonWsUrl = () => process.env.PYTHON_WS_URL || 'ws://localhost:5001/ws/voice';
const getJwtSecret = () => process.env.JWT_SECRET || 'medinet_secret_fallback_key';

// ─── Mental Health Dataset Loader ─────────────────────────────────────────────
const DATASET_DIR = path.join(__dirname, '../../Chatbot/data/mentalhealth-data');

function loadMentalHealthDatasets() {
    const datasets = {};
    try {
        if (!fs.existsSync(DATASET_DIR)) {
            console.warn('⚠️ Mental health dataset directory not found:', DATASET_DIR);
            return datasets;
        }

        const files = fs.readdirSync(DATASET_DIR).filter(f => f.endsWith('.csv'));
        for (const file of files) {
            const filePath = path.join(DATASET_DIR, file);
            const content = fs.readFileSync(filePath, 'utf-8');
            const lines = content.split('\n').filter(l => l.trim());

            datasets[file] = {
                name: file,
                rows: lines.length - 1, // subtract header
                header: lines[0],
                preview: lines.slice(1, 6) // first 5 data rows
            };
            console.log(`✅ Loaded mental health dataset: ${file} (${lines.length - 1} rows)`);
        }
    } catch (err) {
        console.error('❌ Error loading mental health datasets:', err.message);
    }
    return datasets;
}

const mentalHealthDatasets = loadMentalHealthDatasets();

// ─── REST Routes ───────────────────────────────────────────────────────────────

/**
 * GET /api/mental-voice/status
 * Returns the status of the voice AI system and datasets loaded
 */
router.get('/status', (req, res) => {
    const datasetSummary = Object.values(mentalHealthDatasets).map(d => ({
        name: d.name,
        rows: d.rows
    }));

    res.json({
        success: true,
        service: 'Mental Health AI Voice Agent',
        python_endpoint: PYTHON_API_URL,
        websocket_proxy: 'ws://localhost:4000/ws/voice',
        python_websocket: PYTHON_WS_URL,
        datasets_loaded: datasetSummary.length,
        datasets: datasetSummary,
        status: 'active'
    });
});

/**
 * GET /api/mental-voice/datasets
 * Returns metadata and previews for all mental health datasets
 */
router.get('/datasets', (req, res) => {
    res.json({
        success: true,
        datasets: mentalHealthDatasets,
        total: Object.keys(mentalHealthDatasets).length
    });
});

/**
 * POST /api/mental-voice/analyze-text
 * Proxy to Python emotion analysis with mental health context enrichment
 */
router.post('/analyze-text', async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ success: false, error: 'Text is required' });
        }

        // Forward to Python backend
        const { default: axios } = await import('axios');
        const response = await axios.post(`${getPythonApiUrl()}/api/voice/emotion-analysis`,
            { text },
            { timeout: 15000 }
        );

        res.json({ success: true, ...response.data });
    } catch (err) {
        console.error('❌ Emotion analysis proxy error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

export default router;

// ─── WebSocket Proxy Server ────────────────────────────────────────────────────
/**
 * Sets up a WebSocket proxy on the given HTTP server at path /ws/voice.
 * Frontend connects here → we validate JWT → proxy to Python /ws/voice.
 * 
 * @param {http.Server} httpServer - The existing Node.js HTTP server
 */
export function setupVoiceWebSocketProxy() {
    const wss = new WebSocketServer({
        noServer: true
    });

    console.log('🎤 Mental Health Voice WebSocket server initialized (No-Server mode)');

    wss.on('connection', (clientWs, req) => {
        // Parse URL to get query parameters from the upgrade request
        const url = new URL(req.url, `ws://${req.headers.host}`);
        const token = url.searchParams.get('token');

        // Validate JWT (fail-open in dev if no token provided)
        if (token) {
            try {
                jwt.verify(token, getJwtSecret());
            } catch (err) {
                console.warn('⚠️ Invalid JWT token for voice WS:', err.message);
                clientWs.send(JSON.stringify({ type: 'error', msg: 'Invalid authentication token' }));
                clientWs.close(4001, 'Unauthorized');
                return;
            }
        }

        console.log('🌐 New voice WebSocket client connected, proxying to Python...');

        // Connect to Python backend WebSocket
        const pythonWs = new WebSocket(getPythonWsUrl());

        pythonWs.on('open', () => {
            console.log('🐍 Connected to Python voice AI backend');
        });

        // Forward messages from Python → Client
        pythonWs.on('message', (data, isBinary) => {
            if (clientWs.readyState === WebSocket.OPEN) {
                // Ensure text messages are not misinterpreted as binary blobs by the browser
                clientWs.send(data, { binary: isBinary });
            }
        });

        // Forward messages from Client → Python  
        clientWs.on('message', (data, isBinary) => {
            if (pythonWs.readyState === WebSocket.OPEN) {
                pythonWs.send(data, { binary: isBinary });
            }
        });

        // Handle Python disconnection
        pythonWs.on('close', (code, reason) => {
            console.log(`🐍 Python WebSocket closed: ${code} ${reason}`);
            if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(JSON.stringify({
                    type: 'error',
                    msg: 'Voice AI backend disconnected. Please reconnect.'
                }));
                clientWs.close(1011, 'Backend disconnected');
            }
        });

        pythonWs.on('error', (err) => {
            console.error('❌ Python WebSocket error:', err.message);
            if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(JSON.stringify({
                    type: 'error',
                    msg: 'Voice AI service temporarily unavailable'
                }));
            }
        });

        // Handle client disconnection
        clientWs.on('close', () => {
            console.log('🔌 Voice WebSocket client disconnected');
            if (pythonWs.readyState === WebSocket.OPEN) {
                pythonWs.close();
            }
        });

        clientWs.on('error', (err) => {
            console.error('❌ Client WebSocket error:', err.message);
            if (pythonWs.readyState === WebSocket.OPEN) {
                pythonWs.close();
            }
        });
    });

    return wss;
}
