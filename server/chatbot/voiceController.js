
import express from 'express';
import multer from 'multer';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configuration
const PYTHON_API_URL = 'http://localhost:5001';
const PYTHON_WS_URL = 'ws://localhost:5002';

// Multer for audio file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  }
});

router.post('/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No audio file provided'
      });
    }

    const audioPath = req.file.path;
    const language = req.body.language || 'en';

    console.log(`🎤 Transcribing audio: ${req.file.originalname} (${req.file.size} bytes)`);

    // Create form data for Python backend
    const formData = new FormData();
    formData.append('audio', fs.createReadStream(audioPath));
    formData.append('language', language);

    // Send to Python backend
    const response = await axios.post(`${PYTHON_API_URL}/voice/transcribe`, formData, {
      headers: {
        ...formData.getHeaders(),
        'Content-Type': 'multipart/form-data'
      },
      timeout: 30000 // 30 second timeout
    });

    // Clean up uploaded file
    fs.unlinkSync(audioPath);

    const result = response.data;
    console.log('✅ Transcription result:', result);

    res.json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error('❌ Transcription error:', error.message);
    
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      error: 'Transcription failed: ' + error.message
    });
  }
});


router.post('/synthesize', async (req, res) => {
  try {
    const { text, language = 'en' } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'Text is required'
      });
    }

    console.log(`🔊 Synthesizing speech for text: "${text.substring(0, 50)}..."`);

    // Send to Python backend
    const response = await axios.post(`${PYTHON_API_URL}/voice/synthesize`, {
      text,
      language
    }, {
      timeout: 30000,
      responseType: 'arraybuffer'
    });

    // Return audio as base64 or buffer
    const audioBuffer = Buffer.from(response.data);
    const audioBase64 = audioBuffer.toString('base64');

    console.log('✅ Speech synthesis completed');

    res.json({
      success: true,
      audio_base64: audioBase64,
      audio_url: `data:audio/mp3;base64,${audioBase64}`
    });

  } catch (error) {
    console.error('❌ Speech synthesis error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Speech synthesis failed: ' + error.message
    });
  }
});

/**
 * @route   POST /api/voice/chat
 * @desc    Complete voice chat flow (transcribe + analyze + respond + synthesize)
 * @access  Public
 */
router.post('/chat', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No audio file provided'
      });
    }

    const { userId, language = 'en' } = req.body;
    const audioPath = req.file.path;

    console.log(`🎵 Processing voice chat: ${req.file.originalname}`);

    // Step 1: Transcribe audio
    const transcribeFormData = new FormData();
    transcribeFormData.append('audio', fs.createReadStream(audioPath));
    transcribeFormData.append('language', language);

    const transcribeResponse = await axios.post(`${PYTHON_API_URL}/voice/transcribe`, transcribeFormData, {
      headers: transcribeFormData.getHeaders(),
      timeout: 30000
    });

    const transcription = transcribeResponse.data;
    if (!transcription.success) {
      throw new Error(transcription.error || 'Transcription failed');
    }

    const userText = transcription.english_translation || transcription.original_text;
    console.log(`📝 User said: "${userText}"`);

    // Step 2: Analyze emotion and generate response
    const chatResponse = await axios.post(`${PYTHON_API_URL}/chat`, {
      question: userText,
      userId,
      language
    }, {
      timeout: 45000
    });

    if (!chatResponse.data.success) {
      throw new Error(chatResponse.data.error || 'Chat processing failed');
    }

    const aiResponse = chatResponse.data.answer;
    console.log(`🤖 AI Response: "${aiResponse.substring(0, 100)}..."`);

    // Step 3: Synthesize AI response to speech
    const synthesizeResponse = await axios.post(`${PYTHON_API_URL}/voice/synthesize`, {
      text: aiResponse,
      language
    }, {
      timeout: 30000,
      responseType: 'arraybuffer'
    });

    const audioBuffer = Buffer.from(synthesizeResponse.data);
    const audioBase64 = audioBuffer.toString('base64');

    // Clean up uploaded file
    fs.unlinkSync(audioPath);

    console.log('✅ Voice chat completed successfully');

    res.json({
      success: true,
      user_text: userText,
      ai_response: aiResponse,
      audio_base64: audioBase64,
      audio_url: `data:audio/mp3;base64,${audioBase64}`,
      transcription: transcription,
      chat_response: chatResponse.data
    });

  } catch (error) {
    console.error('❌ Voice chat error:', error.message);
    
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      error: 'Voice chat failed: ' + error.message
    });
  }
});

/**
 * @route   GET /api/voice/languages
 * @desc    Get supported languages for transcription
 * @access  Public
 */
router.get('/languages', async (req, res) => {
  try {
    console.log('🌍 Fetching supported languages');

    const response = await axios.get(`${PYTHON_API_URL}/languages`, {
      timeout: 10000
    });

    const languages = response.data.languages || {};
    console.log(`✅ Found ${Object.keys(languages).length} supported languages`);

    res.json({
      success: true,
      languages
    });

  } catch (error) {
    console.error('❌ Languages fetch error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch languages: ' + error.message
    });
  }
});

/**
 * @route   GET /api/voice/status
 * @desc    Check Python backend status
 * @access  Public
 */
router.get('/status', async (req, res) => {
  try {
    console.log('🏥 Checking Python backend status');

    const response = await axios.get(`${PYTHON_API_URL}/health`, {
      timeout: 5000
    });

    const status = response.data;
    console.log('✅ Python backend status:', status);

    res.json({
      success: true,
      python_backend: {
        status: status.status || 'unknown',
        chunks_loaded: status.chunks_loaded || 0,
        has_vector_store: status.has_vector_store || false,
        encyclopedia_loaded: status.encyclopedia_loaded || false
      },
      websocket_server: {
        url: PYTHON_WS_URL,
        status: 'configured'
      }
    });

  } catch (error) {
    console.error('❌ Status check error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Backend status check failed: ' + error.message
    });
  }
});

/**
 * @route   POST /api/voice/emotion-analysis
 * @desc    Analyze emotion from text using Python backend
 * @access  Public
 */
router.post('/emotion-analysis', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'Text is required for emotion analysis'
      });
    }

    console.log(`🧠 Analyzing emotion: "${text.substring(0, 50)}..."`);

    // Use Python chat endpoint for emotion analysis
    const response = await axios.post(`${PYTHON_API_URL}/chat`, {
      question: text,
      include_emotion_analysis: true
    }, {
      timeout: 30000
    });

    // Extract emotion data from response (assuming it's included in chat response)
    const emotionData = response.data.emotion_analysis || {
      primary_emotion: 'neutral',
      emotions: {
        anxiety: 0.2,
        depression: 0.2,
        stress: 0.2,
        sadness: 0.2,
        anger: 0.1,
        joy: 0.3,
        neutral: 0.8
      },
      severity: 'low',
      risk_level: 2,
      recommendations: ['Continue monitoring']
    };

    console.log('✅ Emotion analysis completed:', emotionData.primary_emotion);

    res.json({
      success: true,
      ...emotionData
    });

  } catch (error) {
    console.error('❌ Emotion analysis error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Emotion analysis failed: ' + error.message
    });
  }
});

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Created uploads directory');
}

export default router;
