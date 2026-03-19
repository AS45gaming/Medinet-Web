import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const CHATBOT_URL = import.meta.env.VITE_CHATBOT_URL || 'http://localhost:5001';

export interface AIAnalysis {
  predicted_no_show_probability: number;
  optimal_reminder_timing: string[];
  personalized_message: string;
  risk_factors: string[];
  recommendations: string[];
  confidence_score: number;
}

export interface SmartReminder {
  id: string;
  type: string;
  title: string;
  description: string;
  scheduled_time: string;
  reminder_times: string[];
  priority: string;
  method: string;
  ai_analysis?: AIAnalysis;
  patient_id: string;
  appointment_id?: string;
  metadata?: Record<string, any>;
  status: string;
}

export interface ReminderResponse {
  success: boolean;
  reminder_id: string;
  ai_analysis: AIAnalysis;
  recommendations: string[];
  message: string;
}

export interface MedicineAdherenceAnalysis {
  adherence_risk_score: number;
  optimal_reminder_frequency: string;
  personalized_tips: string[];
  confidence_score: number;
}

export interface PatientInsights {
  total_reminders: number;
  average_no_show_risk: number;
  most_common_appointment_type: string | null;
  high_risk_appointments: number;
  recommendations: string[];
}

class AIReminderService {
  // Create AI-powered smart reminder for appointment
  async createSmartReminder(appointmentData: any, patientId: string): Promise<ReminderResponse> {
    try {
      const response = await axios.post(
        `${CHATBOT_URL}/api/reminder/create`,
        {
          appointment_data: appointmentData,
          patient_id: patientId,
          reminder_type: 'appointment'
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('Error creating AI reminder:', error);
      throw new Error(
        error.response?.data?.detail || 
        error.message || 
        'Failed to create AI reminder'
      );
    }
  }

  // Analyze medicine adherence and get AI recommendations
  async analyzeMedicineAdherence(medicineData: any, patientId: string): Promise<MedicineAdherenceAnalysis> {
    try {
      const response = await axios.post(
        `${CHATBOT_URL}/api/reminder/medicine/analyze`,
        {
          medicine_data: medicineData,
          patient_id: patientId
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );
      
      return response.data.analysis;
    } catch (error: any) {
      console.error('Error analyzing medicine adherence:', error);
      throw new Error(
        error.response?.data?.detail || 
        error.message || 
        'Failed to analyze medicine adherence'
      );
    }
  }

  // Get upcoming reminders for a patient
  async getUpcomingReminders(patientId: string, hoursAhead: number = 24): Promise<{reminders: SmartReminder[], count: number}> {
    try {
      const response = await axios.get(
        `${CHATBOT_URL}/api/reminder/patient/${patientId}/upcoming`,
        {
          params: { hours_ahead: hoursAhead },
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('Error getting upcoming reminders:', error);
      throw new Error(
        error.response?.data?.detail || 
        error.message || 
        'Failed to get upcoming reminders'
      );
    }
  }

  // Get AI insights about patient's reminder patterns
  async getPatientInsights(patientId: string): Promise<PatientInsights> {
    try {
      const response = await axios.get(
        `${CHATBOT_URL}/api/reminder/patient/${patientId}/insights`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );
      
      return response.data.insights;
    } catch (error: any) {
      console.error('Error getting patient insights:', error);
      throw new Error(
        error.response?.data?.detail || 
        error.message || 
        'Failed to get patient insights'
      );
    }
  }

  // Update reminder status
  async updateReminderStatus(reminderId: string, status: string): Promise<{success: boolean, message: string}> {
    try {
      const response = await axios.put(
        `${CHATBOT_URL}/api/reminder/${reminderId}/status`,
        { status },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('Error updating reminder status:', error);
      throw new Error(
        error.response?.data?.detail || 
        error.message || 
        'Failed to update reminder status'
      );
    }
  }

  // Helper method to get risk level color
  getRiskLevelColor(probability: number): string {
    if (probability > 0.35) return 'text-red-600 bg-red-100';
    if (probability > 0.20) return 'text-orange-600 bg-orange-100';
    return 'text-green-600 bg-green-100';
  }

  // Helper method to get risk level text
  getRiskLevelText(probability: number): string {
    if (probability > 0.35) return 'High Risk';
    if (probability > 0.20) return 'Medium Risk';
    return 'Low Risk';
  }

  // Helper method to get priority color
  getPriorityColor(priority: string): string {
    switch (priority.toLowerCase()) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  }

  // Format reminder time for display
  formatReminderTime(timeString: string): string {
    const timeMap: Record<string, string> = {
      '1 week before': '1 week before',
      '3 days before': '3 days before',
      '2 days before': '2 days before',
      '1 day before': '1 day before',
      '4 hours before': '4 hours before',
      '2 hours before': '2 hours before',
      '1 hour before': '1 hour before'
    };
    
    return timeMap[timeString] || timeString;
  }

  // Check if AI service is available
  async checkServiceHealth(): Promise<boolean> {
    try {
      const response = await axios.get(`${CHATBOT_URL}/health`, { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      console.error('AI reminder service health check failed:', error);
      return false;
    }
  }
}

export const aiReminderService = new AIReminderService();
export default aiReminderService;
