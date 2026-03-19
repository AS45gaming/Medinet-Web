#!/usr/bin/env python3
"""
Simple Doctor Panel AI - Minimal Dependencies
Works without heavy ML packages for immediate functionality
"""

import os
import sys
import json
import random
from typing import Dict, List, Any, Optional
from datetime import datetime
import logging
from pathlib import Path
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Web framework only
from flask import Flask, request, jsonify
from flask_cors import CORS

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# API Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

# Simple medical data structures
class SimplePatientData:
    def __init__(self, **kwargs):
        self.patient_id = kwargs.get('patient_id', f"PAT_{datetime.now().strftime('%Y%m%d%H%M%S')}")
        self.age = kwargs.get('age', 50)
        self.gender = kwargs.get('gender', 'unknown')
        self.symptoms = kwargs.get('symptoms', [])
        self.vital_signs = kwargs.get('vital_signs', {})
        self.lab_results = kwargs.get('lab_results', {})
        self.medical_history = kwargs.get('medical_history', [])
        self.timestamp = datetime.now()

class SimpleAnalysisResult:
    def __init__(self, **kwargs):
        self.patient_id = kwargs.get('patient_id', 'UNKNOWN')
        self.patient_risk_score = kwargs.get('patient_risk_score', 0.0)
        self.predicted_diseases = kwargs.get('predicted_diseases', [])
        self.organ_failure_risk = kwargs.get('organ_failure_risk', {})
        self.ai_radiology_analysis = kwargs.get('ai_radiology_analysis', {})
        self.treatment_recommendations = kwargs.get('treatment_recommendations', [])
        self.evidence_summary = kwargs.get('evidence_summary', [])
        self.surgical_planning_insights = kwargs.get('surgical_planning_insights', {})
        self.predictive_medicine = kwargs.get('predictive_medicine', {})
        self.confidence_scores = kwargs.get('confidence_scores', {})
        self.timestamp = datetime.now()

class SimpleMedicalAI:
    """Simple medical AI without heavy ML dependencies"""
    
    def __init__(self):
        self.disease_database = self._load_disease_database()
        self.treatment_guidelines = self._load_treatment_guidelines()
        self.risk_factors = self._load_risk_factors()
    
    def _load_disease_database(self) -> Dict[str, Dict]:
        """Simple disease database"""
        return {
            'headache': {
                'symptoms': ['headache', 'migraine', 'head pain'],
                'risk_factors': ['stress', 'lack of sleep', 'dehydration'],
                'treatments': ['rest', 'hydration', 'pain relievers'],
                'severity': 'low'
            },
            'chest_pain': {
                'symptoms': ['chest pain', 'heart pain', 'chest tightness'],
                'risk_factors': ['age', 'smoking', 'high cholesterol'],
                'treatments': ['immediate medical evaluation', 'ECG', 'blood tests'],
                'severity': 'high'
            },
            'fever': {
                'symptoms': ['fever', 'temperature', 'hot', 'chills'],
                'risk_factors': ['infection', 'inflammation'],
                'treatments': ['fever reducers', 'hydration', 'rest'],
                'severity': 'medium'
            },
            'cough': {
                'symptoms': ['cough', 'coughing', 'chest congestion'],
                'risk_factors': ['respiratory infection', 'allergies'],
                'treatments': ['cough medicine', 'hydration', 'rest'],
                'severity': 'low'
            },
            'fatigue': {
                'symptoms': ['fatigue', 'tired', 'exhausted', 'weak'],
                'risk_factors': ['lack of sleep', 'anemia', 'stress'],
                'treatments': ['rest', 'blood tests', 'stress management'],
                'severity': 'medium'
            }
        }
    
    def _load_treatment_guidelines(self) -> Dict[str, List[str]]:
        """Simple treatment guidelines"""
        return {
            'headache': [
                'Rest in quiet environment',
                'Stay hydrated',
                'Over-the-counter pain relievers',
                'Consider stress management'
            ],
            'chest_pain': [
                'Seek immediate medical attention',
                'Call emergency services if severe',
                'Avoid physical exertion',
                'Monitor vital signs'
            ],
            'fever': [
                'Monitor temperature regularly',
                'Stay hydrated',
                'Fever reducers if needed',
                'Seek medical attention if high or persistent'
            ],
            'cough': [
                'Stay hydrated',
                'Use cough suppressants if needed',
                'Avoid irritants',
                'Seek medical attention if persistent'
            ],
            'fatigue': [
                'Ensure adequate sleep',
                'Check for anemia',
                'Manage stress',
                'Consider nutritional assessment'
            ]
        }
    
    def _load_risk_factors(self) -> Dict[str, float]:
        """Age-based risk factors"""
        return {
            'under_30': 0.1,
            '30_50': 0.3,
            '50_65': 0.5,
            'over_65': 0.7
        }
    
    def analyze_patient(self, patient_data: SimplePatientData) -> SimpleAnalysisResult:
        """Simple patient analysis"""
        logger.info(f"Analyzing patient {patient_data.patient_id}")
        
        # Predict diseases based on symptoms
        predicted_diseases = self._predict_diseases(patient_data)
        
        # Calculate organ risks
        organ_risks = self._calculate_organ_risks(patient_data, predicted_diseases)
        
        # Generate treatment recommendations
        treatments = self._generate_treatments(patient_data, predicted_diseases)
        
        # Calculate overall risk
        risk_score = self._calculate_overall_risk(patient_data, predicted_diseases, organ_risks)
        
        # Generate evidence summary
        evidence = self._generate_evidence_summary(predicted_diseases, organ_risks)
        
        # Confidence scores
        confidence = self._calculate_confidence_scores(predicted_diseases, organ_risks)
        
        result = SimpleAnalysisResult(
            patient_id=patient_data.patient_id,
            patient_risk_score=risk_score,
            predicted_diseases=predicted_diseases,
            organ_failure_risk=organ_risks,
            treatment_recommendations=treatments,
            evidence_summary=evidence,
            confidence_scores=confidence
        )
        
        logger.info(f"Analysis completed for patient {patient_data.patient_id}")
        return result
    
    def _predict_diseases(self, patient_data: SimplePatientData) -> List[Dict[str, Any]]:
        """Simple disease prediction based on symptoms"""
        diseases = []
        symptoms_text = ' '.join(patient_data.symptoms).lower()
        
        for disease_name, disease_info in self.disease_database.items():
            symptom_matches = 0
            for symptom in disease_info['symptoms']:
                if symptom in symptoms_text:
                    symptom_matches += 1
            
            if symptom_matches > 0:
                probability = min(0.9, symptom_matches * 0.3)
                diseases.append({
                    'disease': disease_name.replace('_', ' ').title(),
                    'probability': probability,
                    'severity': disease_info['severity'],
                    'matched_symptoms': symptom_matches
                })
        
        return sorted(diseases, key=lambda x: x['probability'], reverse=True)
    
    def _calculate_organ_risks(self, patient_data: SimplePatientData, diseases: List[Dict]) -> Dict[str, float]:
        """Simple organ risk calculation"""
        risks = {
            'heart': 0.1,
            'lungs': 0.05,
            'kidneys': 0.05,
            'liver': 0.03,
            'brain': 0.02
        }
        
        # Age-based risk
        if patient_data.age < 30:
            age_factor = self.risk_factors['under_30']
        elif patient_data.age < 50:
            age_factor = self.risk_factors['30_50']
        elif patient_data.age < 65:
            age_factor = self.risk_factors['50_65']
        else:
            age_factor = self.risk_factors['over_65']
        
        for organ in risks:
            risks[organ] += age_factor * 0.2
        
        # Disease-based risk
        for disease in diseases:
            if 'chest' in disease['disease'].lower():
                risks['heart'] += disease['probability'] * 0.3
            if 'respiratory' in disease['disease'].lower() or 'cough' in disease['disease'].lower():
                risks['lungs'] += disease['probability'] * 0.2
        
        # Cap risks at 1.0
        for organ in risks:
            risks[organ] = min(risks[organ], 1.0)
        
        return risks
    
    def _generate_treatments(self, patient_data: SimplePatientData, diseases: List[Dict]) -> List[Dict[str, Any]]:
        """Generate treatment recommendations"""
        treatments = []
        
        for disease in diseases:
            disease_key = disease['disease'].lower().replace(' ', '_')
            if disease_key in self.treatment_guidelines:
                treatments.append({
                    'condition': disease['disease'],
                    'recommendations': self.treatment_guidelines[disease_key],
                    'priority': 'high' if disease['severity'] == 'high' else 'medium',
                    'evidence_level': 'clinical_guidelines'
                })
        
        return treatments
    
    def _calculate_overall_risk(self, patient_data: SimplePatientData, diseases: List[Dict], organ_risks: Dict) -> float:
        """Calculate overall patient risk"""
        disease_risk = sum(d['probability'] for d in diseases) / len(diseases) if diseases else 0
        organ_risk = sum(organ_risks.values()) / len(organ_risks) if organ_risks else 0
        
        overall_risk = (disease_risk * 0.6) + (organ_risk * 0.4)
        return min(overall_risk, 1.0)
    
    def _generate_evidence_summary(self, diseases: List[Dict], organ_risks: Dict) -> List[str]:
        """Generate evidence summary"""
        evidence = []
        
        if diseases:
            high_risk = [d['disease'] for d in diseases if d['probability'] > 0.6]
            if high_risk:
                evidence.append(f"High-risk conditions detected: {', '.join(high_risk)}")
        
        high_risk_organs = [organ for organ, risk in organ_risks.items() if risk > 0.3]
        if high_risk_organs:
            evidence.append(f"High-risk organs: {', '.join(high_risk_organs)}")
        
        return evidence
    
    def _calculate_confidence_scores(self, diseases: List[Dict], organ_risks: Dict) -> Dict[str, float]:
        """Calculate confidence scores"""
        scores = {
            'disease_prediction': 0.7 if diseases else 0.0,
            'organ_risk': 0.6 if organ_risks else 0.0,
            'treatment_recommendations': 0.8 if diseases else 0.0,
            'overall': 0.65
        }
        
        # Adjust overall confidence
        available_scores = [v for v in scores.values() if v > 0]
        if available_scores:
            scores['overall'] = sum(available_scores) / len(available_scores)
        
        return scores

# Groq API Integration
def call_groq_api(medical_query: str, context: str = "") -> str:
    """Call Groq API for medical analysis"""
    try:
        if not GROQ_API_KEY:
            return "AI service unavailable - API key not configured"
        
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        
        system_prompt = """You are an advanced medical AI assistant. Provide accurate, evidence-based medical information. 
        Always include appropriate disclaimers and emphasize that your advice should supplement, not replace, professional medical judgment."""
        
        payload = {
            "model": "llama3-70b-8192",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Medical Query: {medical_query}\n\nContext: {context}"}
            ],
            "max_tokens": 1024,
            "temperature": 0.3
        }
        
        response = requests.post(GROQ_API_URL, headers=headers, json=payload, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            return result["choices"][0]["message"]["content"]
        else:
            logger.error(f"Groq API error: {response.status_code}")
            return f"AI service temporarily unavailable (Error: {response.status_code})"
            
    except Exception as e:
        logger.error(f"Error calling Groq API: {e}")
        return "AI service temporarily unavailable"

# Flask Application
app = Flask(__name__)
CORS(app)

# Initialize AI processor
ai_processor = SimpleMedicalAI()

# API Endpoints
@app.route('/')
def index():
    return jsonify({
        'message': 'Simple Doctor Panel AI System',
        'version': '1.0.0',
        'features': [
            'No heavy ML dependencies',
            'Groq-powered AI analysis',
            'Simple patient assessment',
            'Evidence-based recommendations',
            'Immediate functionality'
        ],
        'endpoints': [
            '/analyze_patient',
            '/ai_medical_analysis',
            '/predict_disease',
            '/treatment_recommendations'
        ]
    })

@app.route('/analyze_patient', methods=['POST'])
def analyze_patient():
    """Comprehensive patient analysis"""
    try:
        data = request.get_json()
        
        patient_data = SimplePatientData(**data)
        result = ai_processor.analyze_patient(patient_data)
        
        # Convert to JSON-serializable format
        response = {
            'patient_id': result.patient_id,
            'patient_risk_score': result.patient_risk_score,
            'predicted_diseases': result.predicted_diseases,
            'organ_failure_risk': result.organ_failure_risk,
            'ai_radiology_analysis': result.ai_radiology_analysis,
            'treatment_recommendations': result.treatment_recommendations,
            'evidence_summary': result.evidence_summary,
            'surgical_planning_insights': result.surgical_planning_insights,
            'predictive_medicine': result.predictive_medicine,
            'confidence_scores': result.confidence_scores,
            'timestamp': result.timestamp.isoformat()
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"Error in analyze_patient: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/ai_medical_analysis', methods=['POST'])
def ai_medical_analysis():
    """Groq-powered medical analysis"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
            
        query = data.get('query', '').strip()
        context = data.get('context', '').strip()
        
        if not query:
            return jsonify({'error': 'Query parameter is required and cannot be empty'}), 400
        
        if len(query) < 3:
            return jsonify({'error': 'Query too short - please provide a more detailed medical question'}), 400
        
        ai_response = call_groq_api(query, context)
        
        return jsonify({
            'query': query,
            'ai_response': ai_response,
            'timestamp': datetime.now().isoformat(),
            'api_used': 'Groq Llama3-70b'
        })
        
    except Exception as e:
        logger.error(f"Error in ai_medical_analysis: {e}")
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/predict_disease', methods=['POST'])
def predict_disease():
    """Disease prediction"""
    try:
        data = request.get_json()
        
        patient_data = SimplePatientData(**data)
        diseases = ai_processor._predict_diseases(patient_data)
        
        return jsonify({
            'patient_id': patient_data.patient_id,
            'predicted_diseases': diseases,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in predict_disease: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/treatment_recommendations', methods=['POST'])
def treatment_recommendations():
    """Treatment recommendations"""
    try:
        data = request.get_json()
        
        patient_data = SimplePatientData(**data)
        
        # Get diseases
        diseases = ai_processor._predict_diseases(patient_data)
        
        # Generate recommendations
        treatments = ai_processor._generate_treatments(patient_data, diseases)
        
        # Enhance with AI insights
        context = f"Patient: {patient_data.age}yo {patient_data.gender}, Symptoms: {', '.join(patient_data.symptoms)}"
        ai_insights = call_groq_api(f"Provide clinical insights for this patient case", context)
        
        return jsonify({
            'patient_id': patient_data.patient_id,
            'recommendations': treatments,
            'disease_predictions': diseases,
            'ai_insights': ai_insights,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in treatment_recommendations: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("Starting Simple Doctor Panel AI System...")
    print("Features:")
    print("  • No heavy ML dependencies")
    print("  • Groq-powered AI medical analysis (Llama3-70b)")
    print("  • Simple patient assessment")
    print("  • Evidence-based treatment recommendations")
    print("  • Immediate functionality")
    print("\nAvailable endpoints:")
    print("  POST /analyze_patient - Comprehensive patient analysis")
    print("  POST /ai_medical_analysis - Groq AI analysis")
    print("  POST /predict_disease - Disease prediction")
    print("  POST /treatment_recommendations - Treatment recommendations")
    print("\nAPI Configuration:")
    print(f"  Groq API Key: {'Configured' if GROQ_API_KEY else 'Not configured'}")
    print("\nServer running on http://localhost:5000")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
