import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { chatWithPDF, uploadPDF, visionChat, healthCheck, getAreaAlertStats, enhancedChat } from './ChatController.js';
import Conversation from './Conversation.js';
import imageAnalysisRouter from './imageAnalysis.js';

const router = express.Router();

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, '..', 'uploads_temp');

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
    dest: uploadsDir,
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== 'application/pdf') {
            return cb(new Error('Only PDF files are allowed'));
        }
        cb(null, true);
    }
});

// Image upload (vision) middleware
const imageUpload = multer({
    dest: uploadsDir,
    fileFilter: (req, file, cb) => {
        const allowed = [
            'image/jpeg',
            'image/png',
            'image/jpg',
            'image/webp',
            'image/heic',
            'image/heif'
        ];
        if (!allowed.includes(file.mimetype)) {
            return cb(new Error('Only image files are allowed'));
        }
        cb(null, true);
    }
});

// Main chat endpoint with disease tracking (saves conversation to DB)
router.post('/', chatWithPDF);
// Enhanced chat endpoint — lightweight proxy to Python /api/enhanced-chat
// Frontend calls: POST /api/chat/enhanced-chat  (via Node.js port 4000)
router.post('/enhanced-chat', enhancedChat);

// PDF upload endpoint -> forwards to Python service
router.post('/upload', upload.single('pdf'), uploadPDF);

// Handle OPTIONS for CORS preflight
router.options('/vision', (req, res) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.sendStatus(200);
});

// Vision upload endpoint -> forwards to Python vision-chat
router.post('/vision', (req, res, next) => {
    console.log('📸 Vision route hit:', {
        method: req.method,
        path: req.path,
        url: req.url,
        originalUrl: req.originalUrl,
        hasBody: !!req.body,
        contentType: req.headers['content-type']
    });
    next();
}, imageUpload.single('image'), visionChat);

// Debug: Test if vision route is accessible
router.get('/vision/test', (req, res) => {
    res.json({
        message: 'Vision endpoint is accessible',
        path: '/api/chat/vision',
        method: 'POST',
        note: 'Use POST method with FormData containing "image" field'
    });
});

// Also add a simple POST test endpoint (without file requirement)
router.post('/vision/test', (req, res) => {
    res.json({
        message: 'Vision POST endpoint is accessible',
        path: '/api/chat/vision',
        received: {
            hasFile: !!req.file,
            body: req.body,
            contentType: req.headers['content-type']
        }
    });
});

// Health check for chatbot service
router.get('/health', healthCheck);

// Get active disease alerts
router.get('/alerts', getAreaAlertStats);

// Skin disease analysis routes
router.use('/skin', imageAnalysisRouter);

// Get conversation history (optional)
router.get('/conversations', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const conversations = await Conversation.find()
            .sort({ timestamp: -1 })
            .limit(limit);

        res.json({
            success: true,
            data: conversations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Test endpoint to simulate disease search (for testing)
router.post('/test-alert', async (req, res) => {
    try {
        const { disease = 'dengue', area = 'Mumbai, Maharashtra', userCount = 5 } = req.body;

        const AreaAlert = (await import('./models/AreaAlert.js')).default;

        // Create or update test alert
        let alert = await AreaAlert.findOne({ area, status: 'active' });

        if (alert) {
            alert.reportCount += userCount;
            alert.userCount += userCount;
            alert.spikeLevel = alert.reportCount >= 10 ? 'HIGH_SPIKE' :
                alert.reportCount >= 5 ? 'MEDIUM_SPIKE' : 'LOW_SPIKE';
            alert.lastReported = new Date();
            await alert.save();
        } else {
            alert = new AreaAlert({
                area,
                city: area.split(',')[0].trim(),
                region: area.split(',')[1]?.trim() || 'Unknown',
                primarySymptoms: ['fever', 'headache', 'body ache'],
                possibleDiseases: [{
                    disease,
                    confidence: 85,
                    matchingSymptoms: 3,
                    totalSymptoms: 4
                }],
                userCount,
                reportCount: userCount,
                alertLevel: 'MEDIUM',
                spikeLevel: userCount >= 10 ? 'HIGH_SPIKE' : userCount >= 5 ? 'MEDIUM_SPIKE' : 'LOW_SPIKE',
                similarityScore: 0.85,
                status: 'active'
            });
            await alert.save();
        }

        // Broadcast the alert
        if (req.app.get('broadcastAreaAlert')) {
            req.app.get('broadcastAreaAlert')(alert);
        }

        res.json({
            success: true,
            message: 'Test alert created/updated and broadcasted',
            data: alert
        });
    } catch (error) {
        console.error('Test alert error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;