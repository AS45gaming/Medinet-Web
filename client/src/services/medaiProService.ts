/**
 * MedAI Pro Service - AI-Driven Smart Hospital Assistant
 * Frontend service for comprehensive medical analysis and clinical decision support
 */

import axios from 'axios';

const CHATBOT_URL = import.meta.env.VITE_CHATBOT_URL || 'http://localhost:5001';

// Types for MedAI Pro responses
export interface MedicalAlert {
  alert_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  recommendation: string;
  evidence: string[];
  urgency: 'immediate' | 'urgent' | 'routine';
}

export interface PrescriptionAnalysis {
  original_text: string;
  corrected_text: string;
  alerts: MedicalAlert[];
  suggested_alternatives: any[];
  confidence_score: number;
  requires_doctor_review: boolean;
}

export interface LabAnalysis {
  test_name: string;
  patient_value: number;
  reference_range: [number, number];
  status: 'normal' | 'low' | 'high' | 'critical';
  clinical_significance: string;
  recommendations: string[];
  possible_conditions: string[];
}

export interface RiskAssessment {
  risk_type: string;
  risk_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  contributing_factors: string[];
  preventive_measures: string[];
  monitoring_recommendations: string[];
  confidence_interval: [number, number];
}

export interface ClinicalAnalysis {
  summary: string;
  key_findings: string[];
  risk_alerts: MedicalAlert[];
  recommendations: string[];
  possible_diagnoses: any[];
  risk_assessments: RiskAssessment[];
  medical_disclaimer: string;
  confidence_score: number;
  sources_cited: string[];
}

export interface MedAIResponse {
  success: boolean;
  analysis_type: string;
  results: any;
  medical_disclaimer: string;
  confidence_score: number;
}

class MedAIProService {
  private apiClient;

  constructor() {
    this.apiClient = axios.create({
      baseURL: CHATBOT_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Check if MedAI Pro service is available
   */
  async checkServiceHealth(): Promise<boolean> {
    try {
      const response = await this.apiClient.get('/health');
      return response.status === 200;
    } catch (error) {
      console.error('MedAI Pro service health check failed:', error);
      return false;
    }
  }

  /**
   * Analyze prescription for errors, interactions, and safety issues
   */
  async analyzePrescription(prescriptionText: string, patientAllergies: string[] = []): Promise<PrescriptionAnalysis> {
    try {
      const response = await this.apiClient.post('/api/medai/prescription/analyze', {
        prescription_text: prescriptionText,
        patient_allergies: patientAllergies
      });

      if (response.data.success) {
        return response.data.results as PrescriptionAnalysis;
      } else {
        throw new Error('Prescription analysis failed');
      }
    } catch (error: any) {
      console.error('Prescription analysis error:', error);
      throw new Error(error.response?.data?.detail || 'Failed to analyze prescription');
    }
  }

  /**
   * Analyze lab results and provide clinical interpretation
   */
  async analyzeLabResults(labResults: Record<string, number>): Promise<LabAnalysis[]> {
    try {
      const response = await this.apiClient.post('/api/medai/lab/analyze', {
        lab_results: labResults
      });

      if (response.data.success) {
        return response.data.results.analyses as LabAnalysis[];
      } else {
        throw new Error('Lab analysis failed');
      }
    } catch (error: any) {
      console.error('Lab analysis error:', error);
      throw new Error(error.response?.data?.detail || 'Failed to analyze lab results');
    }
  }

  /**
   * Assess patient risk factors for various conditions
   */
  async assessRiskFactors(patientData: Record<string, any>): Promise<RiskAssessment[]> {
    try {
      const response = await this.apiClient.post('/api/medai/risk/assess', {
        patient_data: patientData
      });

      if (response.data.success) {
        return response.data.results.assessments as RiskAssessment[];
      } else {
        throw new Error('Risk assessment failed');
      }
    } catch (error: any) {
      console.error('Risk assessment error:', error);
      throw new Error(error.response?.data?.detail || 'Failed to assess risk factors');
    }
  }

  /**
   * Analyze PDF medical encyclopedia content and answer queries
   */
  async analyzePDFMedicalContent(pdfText: string, userQuery: string): Promise<ClinicalAnalysis> {
    try {
      const response = await this.apiClient.post('/api/medai/pdf/analyze', {
        pdf_text: pdfText,
        user_query: userQuery
      });

      if (response.data.success) {
        return response.data.results as ClinicalAnalysis;
      } else {
        throw new Error('PDF analysis failed');
      }
    } catch (error: any) {
      console.error('PDF analysis error:', error);
      throw new Error(error.response?.data?.detail || 'Failed to analyze medical content');
    }
  }

  /**
   * Get severity color for alerts
   */
  getSeverityColor(severity: string): string {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  }

  /**
   * Get urgency icon
   */
  getUrgencyIcon(urgency: string): string {
    switch (urgency) {
      case 'immediate':
        return '🚨';
      case 'urgent':
        return '⚡';
      case 'routine':
        return '📋';
      default:
        return 'ℹ️';
    }
  }

  /**
   * Get risk level color
   */
  getRiskLevelColor(riskLevel: string): string {
    switch (riskLevel) {
      case 'critical':
        return 'text-red-600 font-bold';
      case 'high':
        return 'text-orange-600 font-semibold';
      case 'medium':
        return 'text-yellow-600 font-medium';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  }

  /**
   * Get lab status color
   */
  getLabStatusColor(status: string): string {
    switch (status) {
      case 'critical':
        return 'bg-red-500 text-white';
      case 'high':
        return 'bg-orange-500 text-white';
      case 'low':
        return 'bg-blue-500 text-white';
      case 'normal':
        return 'bg-green-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  }

  /**
   * Format confidence score
   */
  formatConfidenceScore(score: number): string {
    return `${(score * 100).toFixed(1)}%`;
  }

  /**
   * Check if analysis requires immediate attention
   */
  requiresImmediateAttention(alerts: MedicalAlert[]): boolean {
    return alerts.some(alert => 
      alert.severity === 'critical' || alert.urgency === 'immediate'
    );
  }

  /**
   * Get alert summary statistics
   */
  getAlertSummary(alerts: MedicalAlert[]): {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  } {
    const summary = {
      total: alerts.length,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    };

    alerts.forEach(alert => {
      switch (alert.severity) {
        case 'critical':
          summary.critical++;
          break;
        case 'high':
          summary.high++;
          break;
        case 'medium':
          summary.medium++;
          break;
        case 'low':
          summary.low++;
          break;
      }
    });

    return summary;
  }

  /**
   * Generate medical disclaimer text
   */
  getMedicalDisclaimer(): string {
    return 'This AI analysis is for informational purposes only and does not replace professional medical advice. Always consult with a qualified healthcare provider for diagnosis and treatment.';
  }

  /**
   * Format lab value with reference range
   */
  formatLabValue(analysis: LabAnalysis): string {
    const { patient_value, reference_range, status } = analysis;
    const [min, max] = reference_range;
    return `${patient_value} (Reference: ${min}-${max}) - ${status.toUpperCase()}`;
  }

  /**
   * Get risk score interpretation
   */
  getRiskInterpretation(score: number): string {
    if (score >= 80) return 'Very High Risk - Immediate medical attention required';
    if (score >= 60) return 'High Risk - Medical consultation recommended';
    if (score >= 40) return 'Moderate Risk - Monitor and consider lifestyle changes';
    if (score >= 20) return 'Low Risk - Maintain healthy habits';
    return 'Very Low Risk - Continue regular health monitoring';
  }
}

// Export singleton instance
export const medaiProService = new MedAIProService();
