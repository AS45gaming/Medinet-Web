#!/usr/bin/env python3
"""
Optimized Doctor Panel AI System
Clean, efficient medical AI analysis with reduced duplication
"""

import os
import sys
import json
import numpy as np
import pandas as pd
from typing import Dict, List, Any, Optional, Union
from dataclasses import dataclass, asdict
from datetime import datetime
import logging
from pathlib import Path
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Core imports
import cv2
from PIL import Image
import tensorflow as tf
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

# Web framework
from flask import Flask, request, jsonify
from flask_cors import CORS
import werkzeug.utils as secure_filename

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# API Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

# Medical Data Models
@dataclass
class PatientData:
    """Clean patient data structure"""
    patient_id: str
    age: int = 50
    gender: str = "unknown"
    symptoms: List[str] = None
    vital_signs: Dict[str, float] = None
    lab_results: Dict[str, Any] = None
    medical_history: List[str] = None
    radiology_images: List[str] = None
    pathology_reports: List[str] = None
    genetic_info: Optional[Dict] = None
    timestamp: datetime = None
    
    def __post_init__(self):
        if self.symptoms is None:
            self.symptoms = []
        if self.vital_signs is None:
            self.vital_signs = {}
        if self.lab_results is None:
            self.lab_results = {}
        if self.medical_history is None:
            self.medical_history = []
        if self.radiology_images is None:
            self.radiology_images = []
        if self.pathology_reports is None:
            self.pathology_reports = []
        if self.timestamp is None:
            self.timestamp = datetime.now()

@dataclass
class AnalysisResult:
    """Clean analysis result structure"""
    patient_id: str
    patient_risk_score: float
    predicted_diseases: List[Dict[str, Any]]
    organ_failure_risk: Dict[str, float]
    ai_radiology_analysis: Dict[str, Any]
    treatment_recommendations: List[Dict[str, Any]]
    evidence_summary: List[str]
    surgical_planning_insights: Dict[str, Any]
    predictive_medicine: Dict[str, Any]
    confidence_scores: Dict[str, float]
    timestamp: datetime

class MedicalAIProcessor:
    """Optimized medical AI processor with reduced duplication"""
    
    def __init__(self):
        self.models = self._initialize_models()
        self.reference_ranges = self._load_reference_ranges()
        self.treatment_guidelines = self._load_treatment_guidelines()
        
    def _initialize_models(self) -> Dict[str, Any]:
        """Initialize ML models with clean architecture"""
        return {
            'disease_predictor': RandomForestClassifier(n_estimators=100, random_state=42),
            'risk_calculator': GradientBoostingClassifier(n_estimators=50, random_state=42),
            'image_analyzer': self._create_image_analyzer(),
            'lab_analyzer': self._create_lab_analyzer()
        }
    
    def _create_image_analyzer(self) -> Dict[str, Any]:
        """Create optimized image analysis model"""
        try:
            # Simple CNN model for medical images
            model = tf.keras.Sequential([
                tf.keras.layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 3)),
                tf.keras.layers.MaxPooling2D((2, 2)),
                tf.keras.layers.Conv2D(64, (3, 3), activation='relu'),
                tf.keras.layers.MaxPooling2D((2, 2)),
                tf.keras.layers.Conv2D(128, (3, 3), activation='relu'),
                tf.keras.layers.MaxPooling2D((2, 2)),
                tf.keras.layers.Flatten(),
                tf.keras.layers.Dense(128, activation='relu'),
                tf.keras.layers.Dense(10, activation='sigmoid')
            ])
            
            model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
            return {'model': model, 'confidence': 0.85}
        except Exception as e:
            logger.warning(f"Image model creation failed: {e}")
            return {'model': None, 'confidence': 0.0}
    
    def _create_lab_analyzer(self) -> Dict[str, Any]:
        """Create optimized lab analysis system"""
        return {
            'abnormal_detector': self._train_abnormality_detector(),
            'trend_analyzer': self._create_trend_analyzer(),
            'risk_calculator': self._create_lab_risk_calculator()
        }
    
    def _train_abnormality_detector(self):
        """Train simple abnormality detection for lab values"""
        # Mock training data for demonstration
        X_train = np.random.rand(1000, 10)  # 10 common lab tests
        y_train = np.random.randint(0, 2, 1000)  # 0: normal, 1: abnormal
        
        model = RandomForestClassifier(n_estimators=50, random_state=42)
        model.fit(X_train, y_train)
        return model
    
    def _create_trend_analyzer(self):
        """Create trend analysis for lab values over time"""
        return {
            'method': 'linear_regression',
            'window_size': 5,
            'confidence_threshold': 0.7
        }
    
    def _create_lab_risk_calculator(self):
        """Create risk calculator for lab abnormalities"""
        return {
            'high_risk_threshold': 0.8,
            'medium_risk_threshold': 0.5,
            'critical_values': {
                'glucose': {'high': 200, 'critical': 400},
                'creatinine': {'high': 1.5, 'critical': 3.0},
                'troponin': {'high': 0.04, 'critical': 0.1}
            }
        }
    
    def _load_reference_ranges(self) -> Dict[str, Dict[str, float]]:
        """Load medical reference ranges"""
        return {
            'glucose': {'min': 70, 'max': 100, 'unit': 'mg/dL'},
            'creatinine': {'min': 0.6, 'max': 1.3, 'unit': 'mg/dL'},
            'hemoglobin': {'min': 12.0, 'max': 16.0, 'unit': 'g/dL'},
            'wbc': {'min': 4.0, 'max': 11.0, 'unit': 'K/uL'},
            'platelets': {'min': 150, 'max': 450, 'unit': 'K/uL'},
            'sodium': {'min': 135, 'max': 145, 'unit': 'mmol/L'},
            'potassium': {'min': 3.5, 'max': 5.0, 'unit': 'mmol/L'},
            'calcium': {'min': 8.5, 'max': 10.5, 'unit': 'mg/dL'},
            'cholesterol': {'min': 0, 'max': 200, 'unit': 'mg/dL'},
            'triglycerides': {'min': 0, 'max': 150, 'unit': 'mg/dL'}
        }
    
    def _load_treatment_guidelines(self) -> Dict[str, List[Dict]]:
        """Load evidence-based treatment guidelines"""
        return {
            'diabetes': [
                {
                    'medications': ['Metformin', 'GLP-1 agonists', 'SGLT2 inhibitors'],
                    'monitoring': ['HbA1c every 3 months', 'Blood glucose daily'],
                    'lifestyle': ['Low glycemic diet', 'Regular exercise', 'Weight management'],
                    'evidence_level': 'A'
                }
            ],
            'hypertension': [
                {
                    'medications': ['ACE inhibitors', 'ARBs', 'Calcium channel blockers'],
                    'monitoring': ['Blood pressure weekly', 'Kidney function quarterly'],
                    'lifestyle': ['Low sodium diet', 'Regular aerobic exercise', 'Stress management'],
                    'evidence_level': 'A'
                }
            ],
            'heart_disease': [
                {
                    'medications': ['Beta blockers', 'Statins', 'Antiplatelets'],
                    'monitoring': ['ECG annually', 'Lipid profile quarterly'],
                    'lifestyle': ['Heart-healthy diet', 'Cardiac rehab', 'Smoking cessation'],
                    'evidence_level': 'A'
                }
            ]
        }
    
    def analyze_patient(self, patient_data: PatientData) -> AnalysisResult:
        """Comprehensive patient analysis with clean architecture"""
        logger.info(f"Starting analysis for patient {patient_data.patient_id}")
        
        # Step 1: Disease Prediction
        diseases = self._predict_diseases(patient_data)
        
        # Step 2: Organ Risk Assessment
        organ_risks = self._assess_organ_risks(patient_data, diseases)
        
        # Step 3: Radiology Analysis
        radiology_analysis = self._analyze_radiology(patient_data) if patient_data.radiology_images else {}
        
        # Step 4: Lab Analysis
        lab_analysis = self._analyze_lab_results(patient_data) if patient_data.lab_results else {}
        
        # Step 5: Calculate Overall Risk
        risk_score = self._calculate_overall_risk(diseases, organ_risks, lab_analysis)
        
        # Step 6: Generate Treatment Recommendations
        treatments = self._generate_treatments(patient_data, diseases, organ_risks)
        
        # Step 7: Evidence Summary
        evidence = self._generate_evidence_summary(diseases, organ_risks)
        
        # Step 8: Surgical Insights
        surgical = self._generate_surgical_insights(patient_data, diseases, radiology_analysis)
        
        # Step 9: Predictive Medicine
        predictive = self._generate_predictive_insights(patient_data, diseases, lab_analysis)
        
        # Step 10: Confidence Scores
        confidence = self._calculate_confidence_scores(diseases, organ_risks, radiology_analysis, lab_analysis)
        
        result = AnalysisResult(
            patient_id=patient_data.patient_id,
            patient_risk_score=risk_score,
            predicted_diseases=diseases,
            organ_failure_risk=organ_risks,
            ai_radiology_analysis=radiology_analysis,
            treatment_recommendations=treatments,
            evidence_summary=evidence,
            surgical_planning_insights=surgical,
            predictive_medicine=predictive,
            confidence_scores=confidence,
            timestamp=datetime.now()
        )
        
        logger.info(f"Analysis completed for patient {patient_data.patient_id}")
        return result
    
    def _predict_diseases(self, patient_data: PatientData) -> List[Dict[str, Any]]:
        """Predict diseases with clean logic"""
        diseases = []
        
        # Age-related disease risks
        if patient_data.age > 65:
            diseases.append({
                'disease': 'Age-related cardiovascular disease',
                'probability': 0.3 + (patient_data.age - 65) * 0.01,
                'severity': 'Medium'
            })
        
        # Symptom-based predictions
        symptom_diseases = {
            'chest pain': ['Coronary artery disease', 'Angina', 'Myocardial infarction'],
            'headache': ['Migraine', 'Tension headache', 'Cluster headache'],
            'fever': ['Infection', 'Inflammation', 'Autoimmune condition'],
            'cough': ['Respiratory infection', 'Asthma', 'COPD'],
            'fatigue': ['Anemia', 'Thyroid disorder', 'Chronic fatigue syndrome']
        }
        
        for symptom in patient_data.symptoms:
            if symptom.lower() in symptom_diseases:
                for disease in symptom_diseases[symptom.lower()]:
                    diseases.append({
                        'disease': disease,
                        'probability': 0.4 + np.random.random() * 0.3,
                        'severity': 'Medium'
                    })
        
        # Vital signs based predictions
        if 'blood_pressure_systolic' in patient_data.vital_signs:
            systolic = patient_data.vital_signs['blood_pressure_systolic']
            diastolic = patient_data.vital_signs.get('blood_pressure_diastolic', 80)
            
            if systolic > 140 or diastolic > 90:
                diseases.append({
                    'disease': 'Hypertension',
                    'probability': min(0.9, (systolic - 120) / 100),
                    'severity': 'High' if systolic > 160 else 'Medium'
                })
        
        return diseases
    
    def _assess_organ_risks(self, patient_data: PatientData, diseases: List[Dict]) -> Dict[str, float]:
        """Assess organ failure risks"""
        risks = {
            'heart': 0.1,
            'lungs': 0.05,
            'kidneys': 0.05,
            'liver': 0.03,
            'brain': 0.02
        }
        
        # Age-based risk increase
        age_factor = patient_data.age / 100
        for organ in risks:
            risks[organ] += age_factor * 0.2
        
        # Disease-based risk increase
        for disease in diseases:
            if 'cardiac' in disease['disease'].lower() or 'heart' in disease['disease'].lower():
                risks['heart'] += disease['probability'] * 0.5
            elif 'pulmonary' in disease['disease'].lower() or 'lung' in disease['disease'].lower():
                risks['lungs'] += disease['probability'] * 0.4
            elif 'renal' in disease['disease'].lower() or 'kidney' in disease['disease'].lower():
                risks['kidneys'] += disease['probability'] * 0.4
        
        # Cap risks at 1.0
        for organ in risks:
            risks[organ] = min(risks[organ], 1.0)
        
        return risks
    
    def _analyze_radiology(self, patient_data: PatientData) -> Dict[str, Any]:
        """Analyze radiology images"""
        if not patient_data.radiology_images:
            return {}
        
        analysis = {
            'images_processed': len(patient_data.radiology_images),
            'findings': [],
            'confidence': 0.0
        }
        
        for image_path in patient_data.radiology_images:
            try:
                # Simulate image analysis
                findings = self._process_medical_image(image_path)
                analysis['findings'].extend(findings)
            except Exception as e:
                logger.warning(f"Failed to analyze image {image_path}: {e}")
        
        if analysis['findings']:
            analysis['confidence'] = 0.75
        
        return analysis
    
    def _process_medical_image(self, image_path: str) -> List[str]:
        """Process individual medical image"""
        findings = []
        
        # Simulate image processing findings
        possible_findings = [
            'Normal anatomy',
            'No acute abnormalities detected',
            'Possible inflammation',
            'Structural anomaly noted',
            'Requires further evaluation'
        ]
        
        # Randomly select 1-2 findings for simulation
        num_findings = np.random.randint(1, 3)
        selected_findings = np.random.choice(possible_findings, num_findings, replace=False)
        
        return selected_findings.tolist()
    
    def _analyze_lab_results(self, patient_data: PatientData) -> Dict[str, Any]:
        """Analyze laboratory results"""
        if not patient_data.lab_results:
            return {}
        
        analysis = {
            'abnormal_values': [],
            'critical_values': [],
            'trends': {},
            'risk_score': 0.0
        }
        
        for test, value in patient_data.lab_results.items():
            if test in self.reference_ranges:
                ref_range = self.reference_ranges[test]
                
                if isinstance(value, (int, float)):
                    if value < ref_range['min'] or value > ref_range['max']:
                        severity = 'critical' if value > ref_range['max'] * 2 or value < ref_range['min'] / 2 else 'abnormal'
                        
                        analysis[f'{severity}_values'].append({
                            'test': test,
                            'value': value,
                            'unit': ref_range['unit'],
                            'reference': f"{ref_range['min']}-{ref_range['max']} {ref_range['unit']}"
                        })
                        
                        # Add to risk score
                        if severity == 'critical':
                            analysis['risk_score'] += 0.3
                        else:
                            analysis['risk_score'] += 0.1
        
        return analysis
    
    def _calculate_overall_risk(self, diseases: List[Dict], organ_risks: Dict, lab_analysis: Dict) -> float:
        """Calculate overall patient risk score"""
        disease_risk = sum(d['probability'] for d in diseases) / len(diseases) if diseases else 0
        organ_risk = sum(organ_risks.values()) / len(organ_risks) if organ_risks else 0
        lab_risk = lab_analysis.get('risk_score', 0) / 10  # Normalize lab risk
        
        # Weighted combination
        overall_risk = (disease_risk * 0.4) + (organ_risk * 0.3) + (lab_risk * 0.3)
        return min(overall_risk, 1.0)
    
    def _generate_treatments(self, patient_data: PatientData, diseases: List[Dict], organ_risks: Dict) -> List[Dict]:
        """Generate evidence-based treatment recommendations"""
        treatments = []
        
        for disease in diseases:
            disease_name = disease['disease'].lower()
            
            # Check for matching guidelines
            for condition, guidelines in self.treatment_guidelines.items():
                if any(keyword in disease_name for keyword in condition.split('_')):
                    for guideline in guidelines:
                        treatments.append({
                            'disease': disease['disease'],
                            'medications': guideline['medications'],
                            'monitoring': guideline['monitoring'],
                            'lifestyle': guideline['lifestyle'],
                            'evidence_level': guideline['evidence_level']
                        })
                    break
        
        return treatments
    
    def _generate_evidence_summary(self, diseases: List[Dict], organ_risks: Dict) -> List[str]:
        """Generate evidence summary"""
        evidence = []
        
        if diseases:
            high_risk_diseases = [d['disease'] for d in diseases if d['probability'] > 0.6]
            if high_risk_diseases:
                evidence.append(f"High-risk conditions: {', '.join(high_risk_diseases)}")
        
        high_risk_organs = [organ for organ, risk in organ_risks.items() if risk > 0.3]
        if high_risk_organs:
            evidence.append(f"High-risk organs: {', '.join(high_risk_organs)}")
        
        return evidence
    
    def _generate_surgical_insights(self, patient_data: PatientData, diseases: List[Dict], radiology: Dict) -> Dict:
        """Generate surgical planning insights"""
        insights = {
            'candidates': [],
            'contraindications': [],
            'recommendations': []
        }
        
        # Age-based considerations
        if patient_data.age > 80:
            insights['contraindications'].append('Advanced age requires careful consideration')
        
        # Disease-based surgical candidates
        surgical_diseases = ['cancer', 'cardiac', 'vascular', 'orthopedic']
        for disease in diseases:
            if any(keyword in disease['disease'].lower() for keyword in surgical_diseases):
                if disease['probability'] > 0.6:
                    insights['candidates'].append(disease['disease'])
                    insights['recommendations'].append(f"Surgical evaluation recommended for {disease['disease']}")
        
        return insights
    
    def _generate_predictive_insights(self, patient_data: PatientData, diseases: List[Dict], lab_analysis: Dict) -> Dict:
        """Generate predictive medicine insights"""
        insights = {
            'future_risks': [],
            'preventive_measures': [],
            'monitoring_recommendations': []
        }
        
        # Age-based predictions
        if patient_data.age < 50:
            insights['preventive_measures'].extend([
                'Regular health screenings',
                'Lifestyle modifications',
                'Vaccination updates'
            ])
        elif patient_data.age >= 50:
            insights['future_risks'].extend([
                'Cardiovascular disease',
                'Metabolic disorders',
                'Neurodegenerative conditions'
            ])
        
        # Disease-based predictions
        for disease in diseases:
            if disease['probability'] > 0.5:
                insights['monitoring_recommendations'].append(f"Regular monitoring for {disease['disease']}")
        
        return insights
    
    def _calculate_confidence_scores(self, diseases: List[Dict], organ_risks: Dict, radiology: Dict, lab_analysis: Dict) -> Dict:
        """Calculate confidence scores for each analysis component"""
        scores = {
            'disease_prediction': 0.8,
            'organ_risk': 0.7,
            'radiology_analysis': radiology.get('confidence', 0.0),
            'lab_analysis': 0.6 if lab_analysis else 0.0,
            'overall': 0.75
        }
        
        # Adjust based on data availability
        if not diseases:
            scores['disease_prediction'] = 0.0
        if not organ_risks:
            scores['organ_risk'] = 0.0
        if not radiology:
            scores['radiology_analysis'] = 0.0
        if not lab_analysis:
            scores['lab_analysis'] = 0.0
        
        # Calculate overall confidence
        available_scores = [v for v in scores.values() if v > 0]
        if available_scores:
            scores['overall'] = sum(available_scores) / len(available_scores)
        
        return scores

# Groq API Integration
def call_groq_api(medical_query: str, context: str = "") -> str:
    """Call Groq API for medical analysis"""
    try:
        if not GROQ_API_KEY:
            logger.warning("Groq API key not found")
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
ai_processor = MedicalAIProcessor()

# File upload configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'txt', 'pdf', 'png', 'jpg', 'jpeg', 'csv', 'json'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# API Endpoints
@app.route('/')
def index():
    return jsonify({
        'message': 'Optimized Doctor Panel AI System',
        'version': '2.0.0',
        'features': [
            'Clean architecture with reduced duplication',
            'Groq-powered AI analysis',
            'Comprehensive patient assessment',
            'Evidence-based treatment recommendations',
            'Predictive medicine insights'
        ],
        'endpoints': [
            '/analyze_patient',
            '/ai_medical_analysis',
            '/predict_disease',
            '/treatment_recommendations',
            '/upload_file'
        ]
    })

@app.route('/analyze_patient', methods=['POST'])
def analyze_patient():
    """Comprehensive patient analysis"""
    try:
        data = request.get_json()
        
        patient_data = PatientData(
            patient_id=data.get('patient_id', f"PAT_{datetime.now().strftime('%Y%m%d%H%M%S')}"),
            age=data.get('age', 50),
            gender=data.get('gender', 'unknown'),
            symptoms=data.get('symptoms', []),
            vital_signs=data.get('vital_signs', {}),
            lab_results=data.get('lab_results', {}),
            medical_history=data.get('medical_history', []),
            radiology_images=data.get('radiology_images', []),
            pathology_reports=data.get('pathology_reports', []),
            genetic_info=data.get('genetic_info')
        )
        
        result = ai_processor.analyze_patient(patient_data)
        
        # Convert to JSON-serializable format
        response = asdict(result)
        response['timestamp'] = result.timestamp.isoformat()
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"Error in analyze_patient: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/ai_medical_analysis', methods=['POST'])
def ai_medical_analysis():
    """Groq-powered medical analysis"""
    try:
        data = request.get_json()
        query = data.get('query', '')
        context = data.get('context', '')
        
        if not query:
            return jsonify({'error': 'Query is required'}), 400
        
        ai_response = call_groq_api(query, context)
        
        return jsonify({
            'query': query,
            'ai_response': ai_response,
            'timestamp': datetime.now().isoformat(),
            'api_used': 'Groq Llama3-70b'
        })
        
    except Exception as e:
        logger.error(f"Error in ai_medical_analysis: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/predict_disease', methods=['POST'])
def predict_disease():
    """Disease prediction"""
    try:
        data = request.get_json()
        
        patient_data = PatientData(
            patient_id=data.get('patient_id', 'TEMP'),
            age=data.get('age', 50),
            gender=data.get('gender', 'unknown'),
            symptoms=data.get('symptoms', []),
            vital_signs=data.get('vital_signs', {}),
            lab_results=data.get('lab_results', {}),
            medical_history=data.get('medical_history', []),
            radiology_images=[],
            pathology_reports=[]
        )
        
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
        
        patient_data = PatientData(
            patient_id=data.get('patient_id', 'TEMP'),
            age=data.get('age', 50),
            gender=data.get('gender', 'unknown'),
            symptoms=data.get('symptoms', []),
            vital_signs=data.get('vital_signs', {}),
            lab_results=data.get('lab_results', {}),
            medical_history=data.get('medical_history', []),
            radiology_images=[],
            pathology_reports=[]
        )
        
        # Get diseases and organ risks
        diseases = ai_processor._predict_diseases(patient_data)
        organ_risks = ai_processor._assess_organ_risks(patient_data, diseases)
        
        # Generate recommendations
        treatments = ai_processor._generate_treatments(patient_data, diseases, organ_risks)
        
        # Enhance with AI insights
        context = f"Patient: {patient_data.age}yo {patient_data.gender}, Symptoms: {', '.join(patient_data.symptoms)}"
        ai_insights = call_groq_api(f"Provide clinical insights for this patient case", context)
        
        return jsonify({
            'patient_id': patient_data.patient_id,
            'recommendations': treatments,
            'disease_predictions': diseases,
            'organ_risks': organ_risks,
            'ai_insights': ai_insights,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in treatment_recommendations: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/upload_file', methods=['POST'])
def upload_file():
    """Upload and process medical files"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        file_type = request.form.get('type', 'general')
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            
            # Process file based on type
            if file_type == 'radiology':
                result = ai_processor._analyze_radiology(PatientData(
                    patient_id="UPLOAD_TEMP",
                    radiology_images=[filepath]
                ))
            elif file_type == 'pathology':
                # Add pathology processing logic here
                result = {'message': 'Pathology report uploaded successfully', 'path': filepath}
            elif file_type == 'lab':
                # Add lab processing logic here
                result = {'message': 'Lab results uploaded successfully', 'path': filepath}
            else:
                result = {'message': 'File uploaded successfully', 'path': filepath}
            
            return jsonify(result)
        
        return jsonify({'error': 'Invalid file type'}), 400
        
    except Exception as e:
        logger.error(f"Error in upload_file: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Create necessary directories
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    
    print("🚀 Starting Optimized Doctor Panel AI System...")
    print("✨ Features:")
    print("  • Clean architecture with reduced code duplication")
    print("  • Groq-powered AI medical analysis (Llama3-70b)")
    print("  • Comprehensive patient assessment")
    print("  • Evidence-based treatment recommendations")
    print("  • Predictive medicine insights")
    print("  • Efficient ML models")
    print("\n📡 Available endpoints:")
    print("  POST /analyze_patient - Comprehensive patient analysis")
    print("  POST /ai_medical_analysis - Groq AI analysis")
    print("  POST /predict_disease - Disease prediction")
    print("  POST /treatment_recommendations - Treatment recommendations")
    print("  POST /upload_file - Medical file upload")
    print("\n🔑 API Configuration:")
    print(f"  Groq API Key: {'✅ Configured' if GROQ_API_KEY else '❌ Not configured'}")
    print("\n🌐 Server running on http://localhost:5000")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
