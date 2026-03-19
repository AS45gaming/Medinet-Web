import axios from 'axios';

class AISocketService {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.openrouterApiKey = process.env.OPENAI_API_KEY; // Using same key for OpenRouter
  }

  // AI-powered symptom analysis during chat
  async analyzeSymptoms(message, appointmentContext) {
    try {
      const prompt = `As a medical AI assistant, analyze the following patient message for symptoms and provide insights:

Patient Message: "${message}"
Appointment Context: ${JSON.stringify(appointmentContext)}

Please provide:
1. Potential symptoms mentioned
2. Urgency level (low/medium/high)
3. Suggested questions for the doctor to ask
4. Possible conditions (with disclaimer that this is not a diagnosis)

Format your response as JSON with keys: symptoms, urgency, suggestedQuestions, possibleConditions`;

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'anthropic/claude-3-haiku',
          messages: [
            {
              role: 'system',
              content: 'You are a medical AI assistant helping doctors during consultations. Always provide medical disclaimers and never give definitive diagnoses.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 500,
          temperature: 0.3
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openrouterApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiResponse = response.data.choices[0].message.content;
      return JSON.parse(aiResponse);
    } catch (error) {
      console.error('Error analyzing symptoms with AI:', error);
      return {
        symptoms: [],
        urgency: 'low',
        suggestedQuestions: [],
        possibleConditions: [],
        error: 'AI analysis failed'
      };
    }
  }

  // AI-powered prescription suggestions
  async suggestPrescription(symptoms, patientInfo, doctorNotes) {
    try {
      const prompt = `As a medical AI assistant, provide general medication suggestions based on the following information:

Symptoms: ${JSON.stringify(symptoms)}
Patient Information: ${JSON.stringify(patientInfo)}
Doctor Notes: "${doctorNotes}"

IMPORTANT: This is for suggestion purposes only. The final prescription is the doctor's responsibility.

Please provide:
1. General medication categories that might help
2. Common medications in each category
3. Dosage guidelines (general)
4. Important contraindications to consider
5. Lifestyle recommendations

Format your response as JSON with keys: medicationCategories, commonMedications, dosageGuidelines, contraindications, lifestyleRecommendations`;

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'anthropic/claude-3-haiku',
          messages: [
            {
              role: 'system',
              content: 'You are a medical AI assistant providing general medication suggestions. Always emphasize that these are suggestions and the doctor must use their clinical judgment.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 800,
          temperature: 0.2
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openrouterApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiResponse = response.data.choices[0].message.content;
      return JSON.parse(aiResponse);
    } catch (error) {
      console.error('Error getting prescription suggestions from AI:', error);
      return {
        medicationCategories: [],
        commonMedications: [],
        dosageGuidelines: [],
        contraindications: [],
        lifestyleRecommendations: [],
        error: 'AI suggestion failed'
      };
    }
  }

  // AI-powered call summary generation
  async generateCallSummary(callTranscript, appointmentContext) {
    try {
      const prompt = `As a medical AI assistant, analyze the following call transcript and generate a structured summary:

Call Transcript: "${callTranscript}"
Appointment Context: ${JSON.stringify(appointmentContext)}

Please provide:
1. Chief complaints
2. Symptoms discussed
3. Doctor's assessment
4. Treatment plan discussed
5. Follow-up recommendations
6. Urgency level for follow-up
7. Key patient concerns

Format your response as JSON with keys: chiefComplaints, symptoms, doctorAssessment, treatmentPlan, followUpRecommendations, urgencyLevel, keyConcerns`;

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'anthropic/claude-3-haiku',
          messages: [
            {
              role: 'system',
              content: 'You are a medical AI assistant creating structured summaries from medical consultations. Extract key medical information accurately.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 600,
          temperature: 0.3
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openrouterApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiResponse = response.data.choices[0].message.content;
      return JSON.parse(aiResponse);
    } catch (error) {
      console.error('Error generating call summary with AI:', error);
      return {
        chiefComplaints: [],
        symptoms: [],
        doctorAssessment: '',
        treatmentPlan: '',
        followUpRecommendations: [],
        urgencyLevel: 'medium',
        keyConcerns: [],
        error: 'AI summary generation failed'
      };
    }
  }

  // AI-powered real-time translation for multilingual support
  async translateMessage(message, targetLanguage, sourceLanguage = 'auto') {
    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'anthropic/claude-3-haiku',
          messages: [
            {
              role: 'system',
              content: `You are a medical translator. Translate the following message to ${targetLanguage}. Maintain medical accuracy and context. Only return the translated message, no explanations.`
            },
            {
              role: 'user',
              content: message
            }
          ],
          max_tokens: 200,
          temperature: 0.1
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openrouterApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error('Error translating message with AI:', error);
      return message; // Return original message if translation fails
    }
  }

  // AI-powered medical emergency detection
  async detectEmergency(message, patientVitals = {}) {
    try {
      const prompt = `As a medical AI assistant, analyze the following message for potential medical emergencies:

Patient Message: "${message}"
Patient Vitals: ${JSON.stringify(patientVitals)}

Check for:
1. Emergency keywords (chest pain, difficulty breathing, severe bleeding, etc.)
2. Urgent symptoms described
3. Red flag combinations
4. Immediate action needed

Return ONLY "EMERGENCY" if immediate medical attention is needed, "URGENT" if should be seen within 24 hours, or "ROUTINE" for regular follow-up.`;

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'anthropic/claude-3-haiku',
          messages: [
            {
              role: 'system',
              content: 'You are a medical emergency detection AI. Analyze messages for emergency indicators and respond with only EMERGENCY, URGENT, or ROUTINE.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 10,
          temperature: 0.1
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openrouterApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const result = response.data.choices[0].message.content.trim().toUpperCase();
      return ['EMERGENCY', 'URGENT', 'ROUTINE'].includes(result) ? result : 'ROUTINE';
    } catch (error) {
      console.error('Error detecting emergency with AI:', error);
      return 'ROUTINE'; // Default to routine if analysis fails
    }
  }

  // AI-powered health tips based on appointment context
  async generateHealthTips(appointmentContext, patientInfo) {
    try {
      const prompt = `As a medical AI assistant, provide personalized health tips based on:

Appointment Context: ${JSON.stringify(appointmentContext)}
Patient Information: ${JSON.stringify(patientInfo)}

Provide 3-5 actionable health tips related to:
1. Their current symptoms/condition
2. Prevention strategies
3. Lifestyle improvements
4. When to seek further medical attention

Format your response as JSON with keys: tips (array of strings), category (prevention/lifestyle/warning)`;

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'anthropic/claude-3-haiku',
          messages: [
            {
              role: 'system',
              content: 'You are a medical AI assistant providing personalized health tips. Always include a disclaimer that these are general tips and patients should follow their doctor\'s specific advice.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 300,
          temperature: 0.4
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openrouterApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiResponse = response.data.choices[0].message.content;
      return JSON.parse(aiResponse);
    } catch (error) {
      console.error('Error generating health tips with AI:', error);
      return {
        tips: [],
        category: 'general',
        error: 'AI health tips generation failed'
      };
    }
  }
}

export default new AISocketService();
