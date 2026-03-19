import express from 'express';
import cors from 'cors';
import axios from 'axios';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import FormData from 'form-data';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configuration from main server environment
const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:5000';
const CANCER_API_URL = process.env.CANCER_API_URL || 'http://localhost:5001';
const MAIN_PORT = process.env.PORT || 8000;

// Middleware
router.use(cors());
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

// File upload configuration
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
    dest: uploadsDir,
    limits: {
        fileSize: 16 * 1024 * 1024 // 16MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/jpg',
            'image/webp',
            'application/pdf',
            'text/plain',
            'application/json',
            'text/csv'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'));
        }
    }
});

// Health check endpoint
router.get('/health', (req, res) => {
    res.json({
        status: 'Doctor Panel Chatbot Service Running',
        python_api: PYTHON_API_URL,
        cancer_api: CANCER_API_URL,
        main_server: `http://localhost:${MAIN_PORT}`,
        timestamp: new Date().toISOString()
    });
});

// Enhanced AI analysis endpoint
router.post('/ai-analysis', async (req, res) => {
    try {
        const { query, context } = req.body;
        
        if (!query) {
            return res.status(400).json({ error: 'Query is required' });
        }

        // Call Python backend
        const response = await axios.post(`${PYTHON_API_URL}/ai_medical_analysis`, {
            query: query,
            context: context || ''
        }, {
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error('AI Analysis Error:', error.message);
        res.status(500).json({ 
            error: 'AI analysis service unavailable',
            details: error.message 
        });
    }
});

// Comprehensive patient analysis
router.post('/analyze-patient', async (req, res) => {
    try {
        const patientData = req.body;
        
        // Call Python backend
        const response = await axios.post(`${PYTHON_API_URL}/analyze_patient`, patientData, {
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error('Patient Analysis Error:', error.message);
        res.status(500).json({ 
            error: 'Patient analysis service unavailable',
            details: error.message 
        });
    }
});

// Disease prediction
router.post('/predict-disease', async (req, res) => {
    try {
        const patientData = req.body;
        
        const response = await axios.post(`${PYTHON_API_URL}/predict_disease`, patientData, {
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error('Disease Prediction Error:', error.message);
        res.status(500).json({ 
            error: 'Disease prediction service unavailable',
            details: error.message 
        });
    }
});

// Treatment recommendations
router.post('/treatment-recommendations', async (req, res) => {
    try {
        const patientData = req.body;
        
        const response = await axios.post(`${PYTHON_API_URL}/treatment_recommendations`, patientData, {
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error('Treatment Recommendations Error:', error.message);
        res.status(500).json({ 
            error: 'Treatment recommendations service unavailable',
            details: error.message 
        });
    }
});

// Cancer detection from image
router.post('/detect-cancer', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Create form data for Python backend
        const formData = new FormData();
        formData.append('image', fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype
        });

        const response = await axios.post(`${CANCER_API_URL}/detect_cancer_image`, formData, {
            timeout: 60000,
            headers: {
                ...formData.getHeaders()
            }
        });

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json(response.data);
    } catch (error) {
        console.error('Cancer Detection Error:', error.message);
        
        // Clean up uploaded file on error
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        
        res.status(500).json({ 
            error: 'Cancer detection service unavailable',
            details: error.message 
        });
    }
});

// Multi-modal cancer detection
router.post('/detect-cancer-multimodal', upload.single('image'), async (req, res) => {
    try {
        const { biomarkers, patient_info } = req.body;
        
        if (!req.file && !biomarkers) {
            return res.status(400).json({ error: 'Either image or biomarkers required' });
        }

        const formData = new FormData();
        
        if (req.file) {
            formData.append('image', fs.createReadStream(req.file.path), {
                filename: req.file.originalname,
                contentType: req.file.mimetype
            });
        }
        
        if (biomarkers) {
            formData.append('biomarkers', JSON.stringify(biomarkers));
        }
        
        if (patient_info) {
            formData.append('patient_info', JSON.stringify(patient_info));
        }

        const response = await axios.post(`${CANCER_API_URL}/multi_modal_detection`, formData, {
            timeout: 60000,
            headers: {
                ...formData.getHeaders()
            }
        });

        // Clean up uploaded file
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }

        res.json(response.data);
    } catch (error) {
        console.error('Multi-modal Cancer Detection Error:', error.message);
        
        // Clean up uploaded file on error
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        
        res.status(500).json({ 
            error: 'Multi-modal cancer detection service unavailable',
            details: error.message 
        });
    }
});

// File upload for medical analysis
router.post('/upload-medical-file', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file provided' });
        }

        const { type } = req.body; // radiology, pathology, lab
        
        // Create form data for Python backend
        const formData = new FormData();
        formData.append('file', fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype
        });
        formData.append('type', type || 'general');

        const response = await axios.post(`${PYTHON_API_URL}/upload_file`, formData, {
            timeout: 60000,
            headers: {
                ...formData.getHeaders()
            }
        });

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json(response.data);
    } catch (error) {
        console.error('File Upload Error:', error.message);
        
        // Clean up uploaded file on error
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        
        res.status(500).json({ 
            error: 'File upload service unavailable',
            details: error.message 
        });
    }
});

// Radiology image analysis
router.post('/analyze-radiology', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image provided' });
        }

        const formData = new FormData();
        formData.append('image', fs.createReadStream(req.file.path), {
            filename: req.file.originalname,
            contentType: req.file.mimetype
        });

        const response = await axios.post(`${PYTHON_API_URL}/analyze_radiology`, formData, {
            timeout: 60000,
            headers: {
                ...formData.getHeaders()
            }
        });

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json(response.data);
    } catch (error) {
        console.error('Radiology Analysis Error:', error.message);
        
        // Clean up uploaded file on error
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        
        res.status(500).json({ 
            error: 'Radiology analysis service unavailable',
            details: error.message 
        });
    }
});

// Enhanced chat endpoint
router.post('/chat', async (req, res) => {
    try {
        const { message, context, patientData } = req.body;
        
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // First try AI analysis
        const aiResponse = await axios.post(`${PYTHON_API_URL}/ai_medical_analysis`, {
            query: message,
            context: context || ''
        }, {
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        let response = {
            message: aiResponse.data.ai_response,
            type: 'ai_analysis',
            confidence: 'high',
            sources: ['Groq Llama3-70b'],
            timestamp: new Date().toISOString()
        };

        // If patient data is provided, also get comprehensive analysis
        if (patientData) {
            try {
                const patientAnalysis = await axios.post(`${PYTHON_API_URL}/analyze_patient`, patientData, {
                    timeout: 30000,
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                response.patientAnalysis = patientAnalysis.data;
                response.type = 'comprehensive_analysis';
            } catch (analysisError) {
                console.warn('Patient analysis failed:', analysisError.message);
            }
        }

        res.json(response);
    } catch (error) {
        console.error('Chat Error:', error.message);
        res.status(500).json({ 
            error: 'Chat service unavailable',
            details: error.message 
        });
    }
});

// Service status check
router.get('/status', async (req, res) => {
    try {
        const services = {
            doctorpanel: 'checking...',
            cancer_detection: 'checking...'
        };

        // Check Python API
        try {
            const pythonResponse = await axios.get(`${PYTHON_API_URL}/`, { timeout: 5000 });
            services.doctorpanel = 'online';
            services.doctorpanel_info = pythonResponse.data;
        } catch (error) {
            services.doctorpanel = 'offline';
            services.doctorpanel_error = error.message;
        }

        // Check Cancer API
        try {
            const cancerResponse = await axios.get(`${CANCER_API_URL}/`, { timeout: 5000 });
            services.cancer_detection = 'online';
            services.cancer_detection_info = cancerResponse.data;
        } catch (error) {
            services.cancer_detection = 'offline';
            services.cancer_detection_error = error.message;
        }

        res.json({
            status: 'services_checked',
            services: services,
            main_server: `http://localhost:${MAIN_PORT}`,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ error: 'Status check failed', details: error.message });
    }
});

export default router;
