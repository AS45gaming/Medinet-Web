import axios from 'axios';
import fs from 'fs';
import FormData from 'form-data';
import Conversation from './Conversation.js';
import UserModel from '../models/Patient.js';
import symptomExtractor from './services/symptomExtractor.js';
import alertService from './services/alertService.js';
import areaAlertService from './services/AreaAlertService.js';
import locationService from './services/locationService.js';
import SymptomReport from './SymptomReport.js';

const CHATBOT_URL = process.env.CHATBOT_SERVICE_URL || 'http://127.0.0.1:5001';

const chatWithPDF = async (req, res) => {
  try {
    const {
      question,
      userLocation: browserLocation,
      userId: bodyUserId,
      profileAddress: providedProfileAddress
    } = req.body;
    const authenticatedUserId = req.user?._id || req.user?.id;
    const resolvedUserId = authenticatedUserId || bodyUserId || req.headers['x-user-id'];
    const userIdentifier = resolvedUserId || req.ip;
    const sessionId = req.sessionID || req.headers['x-session-id'] || req.headers['x-request-id'] || `${userIdentifier}-${Date.now()}`;

    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    console.log('📨 Forwarding question to chatbot:', question);

    // Get user profile for enhanced analysis and storage
    let userProfile = null;
    let userName = 'Guest User';
    let userEmail = 'guest@medinet.com';
    let medicalData = {
      age: 30,
      gender: 'unknown',
      conditions: [],
      medications: []
    };

    if (resolvedUserId && resolvedUserId.length > 10) {
      try {
        userProfile = await UserModel.findById(resolvedUserId);
        if (userProfile) {
          userName = userProfile.fullName || userProfile.name || userName;
          userEmail = userProfile.email || userEmail;
          medicalData = {
            age: userProfile.age || 30,
            gender: userProfile.gender || 'unknown',
            conditions: userProfile.conditions?.map(c => c.name) || [],
            medications: userProfile.medications?.map(m => m.name) || []
          };
        }
      } catch (err) {
        console.log('⚠️ Could not fetch user profile for conversation storage');
      }
    }

    // Get user location with area information (profile > browser > IP)
    let userLocation = null;
    if (resolvedUserId) {
      userLocation = await getLocationFromUserProfile(resolvedUserId);
    }

    if (!userLocation && providedProfileAddress) {
      userLocation = buildLocationFromAddress(providedProfileAddress);
    }

    if (!userLocation && browserLocation && browserLocation.latitude && browserLocation.longitude) {
      userLocation = {
        coordinates: {
          latitude: browserLocation.latitude,
          longitude: browserLocation.longitude
        },
        city: 'Browser Location',
        region: 'Unknown',
        street: 'Unknown',
        country: 'Unknown',
        area: 'Browser Location, Unknown',
        source: 'browser'
      };
    }

    if (!userLocation) {
      userLocation = await locationService.getLocationFromIP(req.ip);
      userLocation.area = locationService.getAreaKey(userLocation);
    }

    // Call Enhanced Python chatbot
    const chatbotPayload = {
      question: question,
      userLocation: userLocation,
      userId: resolvedUserId,
      age: medicalData.age,
      gender: medicalData.gender,
      pre_existing_conditions: medicalData.conditions,
      current_medications: medicalData.medications
    };

    const response = await axios.post(`${CHATBOT_URL}/api/enhanced-chat`, chatbotPayload);
    const chatbotData = response.data;

    // Extract symptoms and track conversation (Node.js fallback extractor)
    const symptoms = chatbotData.symptom_analysis?.symptoms || symptomExtractor.extractSymptoms(question);
    const possibleConditions = chatbotData.symptom_analysis?.conditions || symptomExtractor.predictPossibleConditions(symptoms);

    // Save conversation to database with all metadata
    const conversation = new Conversation({
      userId: userIdentifier,
      userName: userName,
      userEmail: userEmail,
      sessionId,
      message: question,
      response: chatbotData.answer,
      symptoms,
      possibleConditions,
      location: userLocation,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    await conversation.save();
    console.log(`💾 Saved conversation for ${userName} (${userEmail}) at ${userLocation.area} with ${symptoms.length} symptoms`);

    let symptomReport = null;
    if (symptoms.length > 0 || possibleConditions.length > 0) {
      symptomReport = await SymptomReport.create({
        conversationId: conversation._id,
        userId: userIdentifier,
        sessionId,
        question,
        symptoms,
        possibleConditions: possibleConditions.map(condition => ({
          condition: condition.condition || condition,
          confidence: condition.confidence || 0.8
        })),
        location: userLocation
      });
    }

    // Check for area-wise disease outbreaks
    let areaAlert = null;
    if (symptoms.length > 0) {
      areaAlert = await areaAlertService.checkAreaWiseAlert({
        symptoms,
        location: userLocation,
        userId: userIdentifier,
        conversationId: conversation._id
      });

      if (areaAlert && req.app.get('io')) {
        // Broadcast real-time area alert
        req.app.get('broadcastAreaAlert')(areaAlert);
      }
    }

    if (symptomReport && areaAlert) {
      await SymptomReport.findByIdAndUpdate(symptomReport._id, {
        alertTriggered: true
      });
    }

    res.json({
      answer: chatbotData.answer,
      success: true,
      relevant_chunks: chatbotData.relevant_chunks || 0,
      symptoms_detected: symptoms,
      possible_conditions: possibleConditions,
      triage_level: chatbotData.triage_level || 'low',
      emergency_detected: chatbotData.emergency_detected || false,
      location: userLocation.area,
      alert_triggered: areaAlert !== null,
      area_alert: areaAlert ? {
        area: areaAlert.area,
        spike_level: areaAlert.spikeLevel,
        report_count: areaAlert.reportCount
      } : null
    });

  } catch (error) {
    console.error('❌ Chat service error:', error.message);
    res.status(500).json({
      error: 'Chat service unavailable',
      details: error.message
    });
  }
};

const uploadPDF = async (req, res) => {
  const uploadedFile = req.file;

  if (!uploadedFile) {
    return res.status(400).json({ error: 'PDF file is required' });
  }

  try {
    console.log(`📤 Forwarding PDF upload to chatbot: ${uploadedFile.originalname}`);

    const formData = new FormData();
    formData.append('file', fs.createReadStream(uploadedFile.path), {
      filename: uploadedFile.originalname,
      contentType: uploadedFile.mimetype || 'application/pdf'
    });

    const response = await axios.post(`${CHATBOT_URL}/upload`, formData, {
      headers: formData.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });

    res.json(response.data);
  } catch (error) {
    console.error('❌ PDF upload proxy error:', error.message);
    res.status(500).json({
      error: 'PDF upload failed',
      details: error.response?.data?.detail || error.message
    });
  } finally {
    fs.unlink(uploadedFile.path, () => { });
  }
};

const visionChat = async (req, res) => {
  const uploadedFile = req.file;

  // Extract form fields (multer stores them in req.body)
  const userContext = req.body?.userContext || req.body?.user_context;
  const age = req.body?.age;
  const provider = req.body?.provider;

  console.log('📸 Vision request received:', {
    hasFile: !!uploadedFile,
    filename: uploadedFile?.originalname,
    age,
    provider,
    userContext: userContext ? 'provided' : 'none',
    bodyKeys: Object.keys(req.body || {})
  });

  if (!uploadedFile) {
    console.error('❌ No image file in request');
    return res.status(400).json({
      error: 'Image file is required',
      received: {
        hasFile: false,
        bodyKeys: Object.keys(req.body || {}),
        files: req.files
      }
    });
  }

  try {
    console.log(`🖼️ Forwarding vision request to chatbot: ${uploadedFile.originalname}`);

    const formData = new FormData();
    formData.append('image', fs.createReadStream(uploadedFile.path), {
      filename: uploadedFile.originalname,
      contentType: uploadedFile.mimetype || 'image/jpeg'
    });

    const contextParts = [];
    if (age || age === 0) {
      contextParts.push(`Approximate patient age: ${age} years.`);
      formData.append('age', String(age));
    }
    if (userContext) {
      contextParts.push(userContext);
      formData.append('user_context', userContext);
    }

    if (provider) {
      formData.append('provider', provider);
    }

    console.log(`📤 Sending to Python service: ${CHATBOT_URL}/vision-chat`);

    const response = await axios.post(`${CHATBOT_URL}/vision-chat`, formData, {
      headers: formData.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      timeout: 60000 // 60 second timeout for image processing
    });

    console.log('✅ Vision response received from Python service');
    res.json(response.data);
  } catch (error) {
    console.error('❌ Vision chat proxy error:', error.message);
    console.error('Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url
    });

    // Check if Python service is running
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return res.status(503).json({
        error: 'Chatbot service unavailable',
        details: `Cannot connect to Python chatbot service at ${CHATBOT_URL}. Please ensure the Python service is running on port 5001.`,
        message: error.message
      });
    }

    res.status(error.response?.status || 500).json({
      error: 'Image analysis failed',
      details: error.response?.data?.detail || error.message,
      status: error.response?.status
    });
  } finally {
    // Clean up uploaded file
    if (uploadedFile && uploadedFile.path) {
      fs.unlink(uploadedFile.path, (err) => {
        if (err) console.error('Error deleting temp file:', err);
      });
    }
  }
};

const healthCheck = async (req, res) => {
  try {
    const response = await axios.get(`${CHATBOT_URL}/health`);
    res.json({
      server: 'healthy',
      chatbot: response.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(200).json({
      server: 'healthy',
      chatbot: { status: 'unavailable', error: error.message },
      timestamp: new Date().toISOString()
    });
  }
};

// Get area-wise alert statistics
const getAreaAlertStats = async (req, res) => {
  try {
    const activeAlerts = await areaAlertService.getActiveAreaAlerts();
    const areaStats = await areaAlertService.getAreaWiseStats();
    const totalConversations = await Conversation.countDocuments();

    res.json({
      active_area_alerts: activeAlerts.length,
      total_conversations: totalConversations,
      area_stats: areaStats,
      alerts: activeAlerts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function getLocationFromUserProfile(userId) {
  try {
    const user = await UserModel.findById(userId).select('address');
    if (!user || !user.address) {
      return null;
    }

    const { city, state, country, street, zipCode } = user.address;

    if (!city && !state && !country) {
      return null;
    }

    const normalizedCity = city || 'Unknown City';
    const normalizedState = state || 'Unknown Region';
    const normalizedCountry = country || 'Unknown Country';

    return {
      coordinates: {
        latitude: null,
        longitude: null
      },
      city: normalizedCity,
      region: normalizedState,
      district: street || normalizedState,
      country: normalizedCountry,
      zipcode: zipCode || '',
      area: `${normalizedCity}, ${normalizedState}`,
      source: 'profile'
    };
  } catch (error) {
    console.log(' Failed to derive profile location:', error.message);
    return null;
  }
}

function buildLocationFromAddress(address = {}) {
  const {
    city,
    state,
    country,
    street,
    zipCode,
    zipcode,
    pincode
  } = address;

  if (!city && !state && !country && !street && !zipCode && !zipcode && !pincode) {
    return null;
  }

  const location = {
    coordinates: {
      latitude: null,
      longitude: null
    },
    city: city || '',
    region: state || '',
    street: street || state || city || '',
    country: country || '',
    source: 'profile'
  };

  const postalCode = zipCode || zipcode || pincode || '';
  if (postalCode) {
    location.zipcode = postalCode;
  }

  if (typeof locationService.getAreaKey === 'function') {
    location.area = locationService.getAreaKey(location);
  }

  if (!location.area) {
    const areaParts = [location.city, location.region, location.country].filter(Boolean);
    location.area = areaParts.join(', ') || 'Profile Location';
  }

  return location;
}

/**
 * Enhanced chat proxy — forwards the full payload from the frontend directly
 * to Python's /api/enhanced-chat. Used when the client already knows the
 * user's age, conditions, etc. (unlike chatWithPDF which pulls from DB).
 */
const enhancedChat = async (req, res) => {
  try {
    const {
      question,
      userLocation,
      userId,
      age,
      gender,
      pre_existing_conditions,
      current_medications,
      symptoms_severity,
      symptoms_duration,
      language,
      profileAddress
    } = req.body;

    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const aiEndpoint = `${CHATBOT_URL}/api/enhanced-chat`;
    console.log('🧠 [PROXY] Forwarding to AI Service:', aiEndpoint);
    console.log('📦 [PAYLOAD]:', {
      question: question.substring(0, 50) + '...',
      userId,
      age
    });

    const payload = {
      question,
      userLocation: userLocation || profileAddress || null,
      userId: userId || req.user?._id || req.user?.id || null,
      age: age ?? 30,
      gender: gender ?? 'unknown',
      pre_existing_conditions: pre_existing_conditions ?? [],
      current_medications: current_medications ?? [],
      symptoms_severity: symptoms_severity ?? 'moderate',
      symptoms_duration: symptoms_duration ?? 'unknown',
      language: language ?? 'en',
      profileAddress: profileAddress ?? null
    };

    const response = await axios.post(`${CHATBOT_URL}/api/enhanced-chat`, payload, {
      timeout: 30000  // 30 second timeout for AI processing
    });

    res.json(response.data);
  } catch (error) {
    console.error('❌ Enhanced chat proxy error:', error.message);

    // Check if Python service is down
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return res.status(503).json({
        error: 'AI chatbot service unavailable',
        details: `Cannot connect to Python AI service at ${CHATBOT_URL}. Please ensure the Python service is running on port 5001.`,
        answer: 'The medical AI service is temporarily unavailable. Please try again in a moment.',
        success: false
      });
    }

    res.status(error.response?.status || 500).json({
      error: 'Enhanced chat failed',
      details: error.response?.data?.detail || error.message,
      answer: 'An error occurred while processing your request. Please try again.',
      success: false
    });
  }
};

export {
  chatWithPDF,
  uploadPDF,
  visionChat,
  healthCheck,
  getAreaAlertStats,
  enhancedChat
};