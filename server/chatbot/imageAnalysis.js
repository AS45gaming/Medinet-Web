import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config({ path: '../.env' });

// Debug: Check if environment variables are loaded
console.log('OPENAI_API_KEY loaded:', process.env.OPENAI_API_KEY ? 'YES' : 'NO');
console.log('OPENAI_API_KEY length:', process.env.OPENAI_API_KEY?.length || 0);

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG and PNG are allowed.'), false);
    }
  }
});

// Initialize OpenAI with OpenRouter support
let openai;
try {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not found in environment variables');
  }
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_API_KEY?.startsWith('sk-or-v1')
      ? "https://openrouter.ai/api/v1"
      : undefined,
  });
  console.log('✅ OpenAI client initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize OpenAI client:', error.message);
  // Create a mock client that returns error messages
  openai = {
    chat: {
      completions: {
        create: async () => {
          throw new Error('OpenAI service not available - API key missing');
        }
      }
    }
  };
}

/**
 * Analyze skin disease image using GPT-4 Vision
 */
router.post("/analyze-skin", upload.single("image"), async (req, res) => {
  try {
    // Validate file exists
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided"
      });
    }

    const imagePath = req.file.path;

    // Read and convert image to base64
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString("base64");
    const mimeType = req.file.mimetype;

    // Get additional patient data if provided
    const { symptoms, duration, painLevel, medicalHistory } = req.body;

    // Create comprehensive system prompt
    const systemPrompt = `
You are an advanced dermatology AI assistant with expertise in skin condition analysis.

ANALYSIS STEPS:
1. Visually inspect the skin lesion/image carefully
2. Identify key characteristics: color, texture, border irregularity, size, shape
3. Compare with known dermatological conditions
4. Apply ABCDE rule for melanoma detection:
   - A: Asymmetry
   - B: Border irregularity
   - C: Color variation
   - D: Diameter (>6mm)
   - E: Evolution/changing
5. Provide possible differential diagnoses (not final diagnosis)
6. Assess severity and risk level
7. Suggest appropriate treatment approach
8. Provide clear recommendations

RESPONSE FORMAT:
{
  "analysis": {
    "possibleConditions": ["condition1", "condition2"],
    "primaryCondition": "most likely condition",
    "severity": "mild/moderate/severe",
    "riskLevel": "low/moderate/high",
    "cancerWarning": true/false,
    "abcdeFindings": {
      "asymmetry": "description",
      "border": "description", 
      "color": "description",
      "diameter": "description",
      "evolution": "description"
    },
    "characteristics": {
      "color": "description",
      "texture": "description",
      "size": "estimated size",
      "location": "if visible"
    },
    "treatmentRecommendations": ["recommendation1", "recommendation2"],
    "whenToSeeDoctor": "specific guidance",
    "followUpCare": "care instructions"
  }
}

IMPORTANT SAFETY NOTES:
- This is NOT a final medical diagnosis
- Always recommend professional dermatologist consultation
- Include clear medical disclaimer
- Flag any potential cancer warning signs immediately
- If high cancer risk detected, emphasize urgent medical attention
`;

    // Build user message with image and additional context
    const userMessage = {
      role: "user",
      content: [
        {
          type: "text",
          text: `Analyze this skin condition image.${symptoms ? `\n\nPatient reported symptoms: ${symptoms}` : ''
            }${duration ? `\nDuration: ${duration}` : ''
            }${painLevel ? `\nPain level (1-10): ${painLevel}` : ''
            }${medicalHistory ? `\nRelevant medical history: ${medicalHistory}` : ''
            }`
        },
        {
          type: "image_url",
          image_url: {
            url: `data:${mimeType};base64,${base64Image}`,
          },
        },
      ],
    };

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        userMessage
      ],
      max_tokens: 1200,
      temperature: 0.3, // Lower temperature for more consistent medical analysis
      response_format: { type: "json_object" }
    });

    // Clean up temporary file
    fs.unlinkSync(imagePath);

    // Parse the response
    let analysisData;
    try {
      analysisData = JSON.parse(response.choices[0].message.content);
    } catch (parseError) {
      // If JSON parsing fails, return raw text
      analysisData = {
        rawAnalysis: response.choices[0].message.content,
        parseError: true
      };
    }

    // Add metadata
    const result = {
      success: true,
      timestamp: new Date().toISOString(),
      imageInfo: {
        filename: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      },
      analysis: analysisData,
      medicalDisclaimer: "This AI analysis is for informational purposes only and is NOT a substitute for professional medical diagnosis. Always consult with a qualified dermatologist for proper evaluation and treatment.",
      recommendations: [
        "Schedule appointment with dermatologist",
        "Monitor for changes in size, color, or shape",
        "Take clear photos for documentation",
        "Avoid self-diagnosis and self-treatment"
      ]
    };

    res.json(result);

  } catch (error) {
    console.error("Skin analysis error:", error);

    // Clean up file if it exists
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error("File cleanup error:", cleanupError);
      }
    }

    // Handle specific API credit errors
    if (error.status === 402) {
      res.status(402).json({
        success: false,
        message: "API credits insufficient. Please reduce image resolution or try again later.",
        error: "Insufficient credits for analysis",
        suggestion: "Try using a smaller image or contact support",
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Failed to analyze medical image",
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }
});

/**
 * Quick skin analysis for mobile apps (simplified version)
 */
router.post("/analyze-skin-quick", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided"
      });
    }

    const imagePath = req.file.path;
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString("base64");
    const mimeType = req.file.mimetype;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `
You are a dermatology AI assistant. Provide quick analysis of skin image:
- Possible condition (top 3)
- Risk level (Low/Moderate/High)
- Cancer warning signs (yes/no)
- Immediate action needed
Keep response concise and include medical disclaimer.
          `
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Quick skin analysis" },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 500,
    });

    fs.unlinkSync(imagePath);

    res.json({
      success: true,
      quickAnalysis: response.choices[0].message.content,
      medicalDisclaimer: "This is not a medical diagnosis. Consult a dermatologist.",
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("Quick skin analysis error:", error);

    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error("File cleanup error:", cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      message: "Failed to analyze image",
      error: error.message
    });
  }
});

/**
 * Get analysis history for a patient
 */
router.get("/analysis-history/:patientId", async (req, res) => {
  try {
    const { patientId } = req.params;

    // This would typically fetch from database
    // For now, return empty array
    res.json({
      success: true,
      patientId,
      history: [],
      message: "Analysis history feature - implement database integration"
    });

  } catch (error) {
    console.error("History fetch error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch analysis history"
    });
  }
});

export default router;