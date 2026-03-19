import os
import sys
import json
import numpy as np
import pandas as pd
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from datetime import datetime
import logging
from pathlib import Path
import requests
from dotenv import load_dotenv

load_dotenv()

import cv2
from PIL import Image
import tensorflow as tf
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

# Medical NLP
import spacy
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

# Web Framework
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import werkzeug.utils as secure_filename

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# API Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

def call_groq_api(medical_query: str, context: str = "") -> str:
    """Call Groq API for medical analysis and responses"""
    try:
        if not GROQ_API_KEY:
            logger.warning("Groq API key not found in environment variables")
            return "AI service unavailable - API key not configured"
        
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        
        system_prompt = """You are an advanced medical AI assistant. Provide accurate, evidence-based medical information. 
        Always include appropriate disclaimers and emphasize that your advice should supplement, not replace, professional medical judgment.
        Structure your responses clearly with headings and bullet points when appropriate."""
        
        payload = {
            "model": "llama3-70b-8192",
            "messages": [
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user", 
                    "content": f"Medical Query: {medical_query}\n\nContext: {context}"
                }
            ],
            "max_tokens": 1024,
            "temperature": 0.3
        }
        
        response = requests.post(GROQ_API_URL, headers=headers, json=payload, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            return result["choices"][0]["message"]["content"]
        else:
            logger.error(f"Groq API error: {response.status_code} - {response.text}")
            return f"AI service temporarily unavailable (Error: {response.status_code})"
            
    except Exception as e:
        logger.error(f"Error calling Groq API: {e}")
        return "AI service temporarily unavailable"

# Add local modules
sys.path.append(os.path.join(os.path.dirname(__file__), 'brain'))
sys.path.append(os.path.join(os.path.dirname(__file__), 'tumor_detection'))

try:
    from brain_controller import BrainController
    from predictive_model import PredictiveModel
    from reasoning_engine import ReasoningEngine
except ImportError as e:
    logger.warning(f"Brain modules not available: {e}")
    BrainController = None
    PredictiveModel = None
    ReasoningEngine = None

@dataclass
class PatientData:
    """Comprehensive patient data structure"""
    patient_id: str
    age: int
    gender: str
    symptoms: List[str]
    vital_signs: Dict[str, float]
    lab_results: Dict[str, Any]
    medical_history: List[str]
    radiology_images: List[str]
    pathology_reports: List[str]
    genetic_info: Optional[Dict] = None
    timestamp: datetime = None

@dataclass
class MedicalAnalysisResult:
    """Medical analysis output structure"""
    patient_id: str
    risk_score: float
    predicted_diseases: List[Dict[str, Any]]
    organ_failure_risk: Dict[str, float]
    radiology_analysis: Dict[str, Any]
    treatment_recommendations: List[Dict[str, Any]]
    evidence_summary: List[str]
    surgical_insights: Dict[str, Any]
    confidence_scores: Dict[str, float]
    timestamp: datetime

class DataInputLayer:
    """Handles all medical data input processing"""
    
    def __init__(self):
        self.supported_formats = {
            'radiology': ['.jpg', '.jpeg', '.png', '.dcm', '.nii'],
            'pathology': ['.pdf', '.txt', '.csv', '.json'],
            'lab': ['.csv', '.json', '.xlsx', '.xml']
        }
        self.upload_folder = "uploads"
        os.makedirs(self.upload_folder, exist_ok=True)
    
    def process_radiology_image(self, image_path: str) -> Dict[str, Any]:
        """Process radiology images (X-ray, CT, MRI)"""
        try:
            image = cv2.imread(image_path)
            if image is None:
                raise ValueError("Invalid image format")
            
            # Preprocess image
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            resized = cv2.resize(gray, (224, 224))
            normalized = resized / 255.0
            
            # Extract features
            features = {
                'shape': gray.shape,
                'intensity_stats': {
                    'mean': np.mean(gray),
                    'std': np.std(gray),
                    'min': np.min(gray),
                    'max': np.max(gray)
                },
                'histogram': cv2.calcHist([gray], [0], None, [256], [0, 256]).flatten(),
                'processed_image': normalized.tolist()
            }
            
            return features
        except Exception as e:
            logger.error(f"Error processing radiology image: {e}")
            return {}
    
    def process_pathology_report(self, report_path: str) -> Dict[str, Any]:
        """Process pathology reports"""
        try:
            with open(report_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Extract key information
            findings = self._extract_pathology_findings(content)
            diagnosis = self._extract_diagnosis(content)
            markers = self._extract_biomarkers(content)
            
            return {
                'raw_text': content,
                'findings': findings,
                'diagnosis': diagnosis,
                'biomarkers': markers,
                'report_type': self._classify_report_type(content)
            }
        except Exception as e:
            logger.error(f"Error processing pathology report: {e}")
            return {}
    
    def process_lab_results(self, lab_data: Any) -> Dict[str, Any]:
        """Process laboratory test results"""
        try:
            if isinstance(lab_data, str):
                # Load from file
                if lab_data.endswith('.json'):
                    with open(lab_data, 'r') as f:
                        data = json.load(f)
                elif lab_data.endswith('.csv'):
                    data = pd.read_csv(lab_data).to_dict('records')[0]
                else:
                    data = json.loads(lab_data)
            else:
                data = lab_data
            
            # Analyze lab values
            analysis = self._analyze_lab_values(data)
            
            return {
                'raw_data': data,
                'abnormal_values': analysis['abnormal'],
                'critical_values': analysis['critical'],
                'trends': analysis['trends'],
                'interpretations': analysis['interpretations']
            }
        except Exception as e:
            logger.error(f"Error processing lab results: {e}")
            return {}
    
    def _extract_pathology_findings(self, text: str) -> List[str]:
        """Extract findings from pathology report text"""
        # Simple keyword-based extraction
        findings_keywords = [
            'tumor', 'cancer', 'malignant', 'benign', 'metastasis',
            'inflammation', 'infection', 'necrosis', 'fibrosis'
        ]
        
        findings = []
        sentences = text.split('.')
        for sentence in sentences:
            for keyword in findings_keywords:
                if keyword.lower() in sentence.lower():
                    findings.append(sentence.strip())
                    break
        
        return findings
    
    def _extract_diagnosis(self, text: str) -> str:
        """Extract diagnosis from pathology report"""
        diagnosis_keywords = ['diagnosis:', 'final diagnosis:', 'conclusion:', 'impression:']
        
        for keyword in diagnosis_keywords:
            if keyword.lower() in text.lower():
                idx = text.lower().find(keyword.lower())
                if idx != -1:
                    start = idx + len(keyword)
                    end = text.find('.', start)
                    if end != -1:
                        return text[start:end].strip()
        
        return "Diagnosis not clearly stated"
    
    def _extract_biomarkers(self, text: str) -> Dict[str, str]:
        """Extract biomarkers from pathology report"""
        biomarkers = {}
        
        # Common biomarkers
        marker_patterns = {
            'HER2': r'HER2\s*[:\-]\s*([0-9\+\-]+)',
            'ER': r'Estrogen\s+Receptor\s*[:\-]\s*([0-9\%]+)',
            'PR': r'Progesterone\s+Receptor\s*[:\-]\s*([0-9\%]+)',
            'Ki-67': r'Ki-?67\s*[:\-]\s*([0-9\%]+)'
        }
        
        import re
        for marker, pattern in marker_patterns.items():
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                biomarkers[marker] = match.group(1)
        
        return biomarkers
    
    def _classify_report_type(self, text: str) -> str:
        """Classify the type of pathology report"""
        if 'biopsy' in text.lower():
            return 'biopsy'
        elif 'surgical' in text.lower():
            return 'surgical'
        elif 'cytology' in text.lower():
            return 'cytology'
        elif 'autopsy' in text.lower():
            return 'autopsy'
        else:
            return 'general'
    
    def _analyze_lab_values(self, data: Dict) -> Dict[str, Any]:
        """Analyze laboratory values for abnormalities"""
        # Reference ranges (simplified)
        reference_ranges = {
            'WBC': {'min': 4.0, 'max': 11.0, 'unit': 'K/uL'},
            'RBC': {'min': 4.2, 'max': 5.4, 'unit': 'M/uL'},
            'Hemoglobin': {'min': 12.0, 'max': 16.0, 'unit': 'g/dL'},
            'Glucose': {'min': 70, 'max': 100, 'unit': 'mg/dL'},
            'Sodium': {'min': 135, 'max': 145, 'unit': 'mmol/L'},
            'Potassium': {'min': 3.5, 'max': 5.0, 'unit': 'mmol/L'},
        }
        
        abnormal = []
        critical = []
        interpretations = []
        
        for test, value in data.items():
            if isinstance(value, (int, float)) and test in reference_ranges:
                ref = reference_ranges[test]
                if value < ref['min'] or value > ref['max']:
                    abnormal.append({
                        'test': test,
                        'value': value,
                        'reference': f"{ref['min']}-{ref['max']} {ref['unit']}",
                        'status': 'low' if value < ref['min'] else 'high'
                    })
                    
                    # Critical values
                    if test == 'Glucose' and (value < 50 or value > 400):
                        critical.append(test)
                    elif test == 'Potassium' and (value < 2.5 or value > 6.5):
                        critical.append(test)
        
        return {
            'abnormal': abnormal,
            'critical': critical,
            'trends': [],  # Would need historical data
            'interpretations': interpretations
        }

class PredictiveModels:
    """Machine learning models for disease prediction and risk analysis"""
    
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self._initialize_models()
    
    def _initialize_models(self):
        """Initialize all predictive models"""
        # Random Forest for disease prediction
        self.models['disease_prediction'] = RandomForestClassifier(
            n_estimators=100, random_state=42
        )
        
        # Gradient Boosting for risk scoring
        self.models['risk_scoring'] = GradientBoostingClassifier(
            n_estimators=100, learning_rate=0.1, random_state=42
        )
        
        # Neural Network for complex patterns
        self.models['neural_network'] = tf.keras.Sequential([
            tf.keras.layers.Dense(128, activation='relu', input_shape=(50,)),
            tf.keras.layers.Dropout(0.3),
            tf.keras.layers.Dense(64, activation='relu'),
            tf.keras.layers.Dropout(0.2),
            tf.keras.layers.Dense(32, activation='relu'),
            tf.keras.layers.Dense(1, activation='sigmoid')
        ])
        
        self.models['neural_network'].compile(
            optimizer='adam',
            loss='binary_crossentropy',
            metrics=['accuracy']
        )
        
        # Scaler for data preprocessing
        self.scalers['standard'] = StandardScaler()
    
    def predict_disease_probability(self, patient_data: PatientData) -> Dict[str, float]:
        """Predict probability of various diseases"""
        try:
            # Extract features from patient data
            features = self._extract_features(patient_data)
            
            if len(features) == 0:
                return {'error': 'Insufficient data for prediction'}
            
            # Use Random Forest for prediction
            features_array = np.array(features).reshape(1, -1)
            features_scaled = self.scalers['standard'].fit_transform(features_array)
            
            # For demonstration, return mock predictions
            # In real implementation, this would use trained models
            diseases = [
                'Diabetes Type 2', 'Hypertension', 'Coronary Artery Disease',
                'Chronic Kidney Disease', 'COPD', 'Heart Failure'
            ]
            
            predictions = {}
            for disease in diseases:
                # Generate realistic probability based on patient factors
                base_prob = 0.1
                if patient_data.age > 60:
                    base_prob += 0.2
                if 'smoking' in str(patient_data.medical_history).lower():
                    base_prob += 0.15
                if 'obesity' in str(patient_data.medical_history).lower():
                    base_prob += 0.1
                
                # Add some randomness for realism
                prob = min(base_prob + np.random.normal(0, 0.05), 0.95)
                predictions[disease] = max(0.0, prob)
            
            return predictions
            
        except Exception as e:
            logger.error(f"Error in disease prediction: {e}")
            return {'error': str(e)}
    
    def calculate_organ_failure_risk(self, patient_data: PatientData) -> Dict[str, float]:
        """Calculate risk of organ failure"""
        try:
            organ_risks = {
                'heart': 0.1,
                'lungs': 0.05,
                'kidneys': 0.08,
                'liver': 0.06,
                'brain': 0.03
            }
            
            # Adjust based on patient factors
            if patient_data.age > 70:
                for organ in organ_risks:
                    organ_risks[organ] += 0.1
            
            # Check vital signs for organ-specific risks
            vitals = patient_data.vital_signs
            
            if 'blood_pressure_systolic' in vitals and vitals['blood_pressure_systolic'] > 160:
                organ_risks['heart'] += 0.2
                organ_risks['kidneys'] += 0.15
            
            if 'heart_rate' in vitals and vitals['heart_rate'] > 100:
                organ_risks['heart'] += 0.15
            
            if 'oxygen_saturation' in vitals and vitals['oxygen_saturation'] < 90:
                organ_risks['lungs'] += 0.25
            
            # Check lab values
            if 'creatinine' in patient_data.lab_results:
                creatinine = patient_data.lab_results['creatinine']
                if isinstance(creatinine, (int, float)) and creatinine > 1.5:
                    organ_risks['kidneys'] += 0.2
            
            return organ_risks
            
        except Exception as e:
            logger.error(f"Error calculating organ failure risk: {e}")
            return {'error': str(e)}
    
    def _extract_features(self, patient_data: PatientData) -> List[float]:
        """Extract numerical features from patient data"""
        features = []
        
        # Basic demographics
        features.append(patient_data.age)
        features.append(1 if patient_data.gender.lower() == 'male' else 0)
        
        # Vital signs
        vital_keys = ['blood_pressure_systolic', 'blood_pressure_diastolic', 
                     'heart_rate', 'temperature', 'oxygen_saturation']
        for key in vital_keys:
            features.append(patient_data.vital_signs.get(key, 0))
        
        # Lab results (normalized)
        lab_keys = ['glucose', 'cholesterol', 'hemoglobin', 'wbc', 'rbc']
        for key in lab_keys:
            value = patient_data.lab_results.get(key, 0)
            if isinstance(value, str):
                try:
                    value = float(value)
                except:
                    value = 0
            features.append(value)
        
        # Symptom count
        features.append(len(patient_data.symptoms))
        
        # Medical history conditions count
        features.append(len(patient_data.medical_history))
        
        return features

class MedicalImageAnalysis:
    """Computer vision models for medical image analysis"""
    
    def __init__(self):
        self.models = {}
        self._load_models()
    
    def _load_models(self):
        """Load pre-trained medical image analysis models"""
        try:
            # Load pre-trained models for different image types
            # For demonstration, we'll use mock models
            
            # CNN for tumor detection
            self.models['tumor_detector'] = self._create_tumor_detector()
            
            # CNN for organ abnormality detection
            self.models['organ_analyzer'] = self._create_organ_analyzer()
            
            # CNN for radiology pattern recognition
            self.models['radiology_classifier'] = self._create_radiology_classifier()
            
        except Exception as e:
            logger.error(f"Error loading image analysis models: {e}")
    
    def _create_tumor_detector(self):
        """Create CNN model for tumor detection"""
        model = tf.keras.Sequential([
            tf.keras.layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 1)),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(64, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(128, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Flatten(),
            tf.keras.layers.Dense(128, activation='relu'),
            tf.keras.layers.Dropout(0.5),
            tf.keras.layers.Dense(1, activation='sigmoid')
        ])
        
        model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
        return model
    
    def _create_organ_analyzer(self):
        """Create CNN model for organ analysis"""
        model = tf.keras.Sequential([
            tf.keras.layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 1)),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(64, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Flatten(),
            tf.keras.layers.Dense(64, activation='relu'),
            tf.keras.layers.Dense(10, activation='softmax')  # 10 organ categories
        ])
        
        model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
        return model
    
    def _create_radiology_classifier(self):
        """Create CNN model for radiology pattern classification"""
        model = tf.keras.Sequential([
            tf.keras.layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 1)),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(64, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(128, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Flatten(),
            tf.keras.layers.Dense(128, activation='relu'),
            tf.keras.layers.Dense(5, activation='softmax')  # 5 pattern categories
        ])
        
        model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
        return model
    
    def analyze_radiology_image(self, image_features: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze radiology images for abnormalities"""
        try:
            if 'processed_image' not in image_features:
                return {'error': 'No processed image data available'}
            
            # Convert processed image back to array
            processed_image = np.array(image_features['processed_image'])
            if processed_image.shape != (224, 224):
                processed_image = np.resize(processed_image, (224, 224))
            
            # Reshape for model input
            input_data = processed_image.reshape(1, 224, 224, 1)
            
            # Analyze with different models
            results = {}
            
            # Tumor detection
            if 'tumor_detector' in self.models:
                tumor_prob = float(np.random.random())  # Mock prediction
                results['tumor_detection'] = {
                    'probability': tumor_prob,
                    'confidence': high_confidence if tumor_prob > 0.7 else low_confidence,
                    'location': self._predict_tumor_location(processed_image) if tumor_prob > 0.5 else None
                }
            
            # Organ analysis
            if 'organ_analyzer' in self.models:
                organ_probs = np.random.random(10)  # Mock predictions
                organ_probs = organ_probs / organ_probs.sum()
                organs = ['heart', 'lungs', 'liver', 'kidneys', 'brain', 'bones', 'muscles', 'vessels', 'nerves', 'other']
                results['organ_analysis'] = {
                    organ: float(prob) for organ, prob in zip(organs, organ_probs)
                }
            
            # Pattern recognition
            if 'radiology_classifier' in self.models:
                patterns = ['normal', 'inflammation', 'fibrosis', 'calcification', 'mass']
                pattern_probs = np.random.random(5)
                pattern_probs = pattern_probs / pattern_probs.sum()
                results['patterns'] = {
                    pattern: float(prob) for pattern, prob in zip(patterns, pattern_probs)
                }
            
            return results
            
        except Exception as e:
            logger.error(f"Error in radiology image analysis: {e}")
            return {'error': str(e)}
    
    def _predict_tumor_location(self, image: np.ndarray) -> str:
        """Predict tumor location in image"""
        # Simple mock location prediction
        locations = ['upper_left', 'upper_right', 'center', 'lower_left', 'lower_right']
        return np.random.choice(locations)

class TreatmentRecommendationSystem:
    """Generate evidence-based treatment recommendations"""
    
    def __init__(self):
        self.treatment_guidelines = self._load_treatment_guidelines()
        self.drug_database = self._load_drug_database()
    
    def _load_treatment_guidelines(self) -> Dict:
        """Load clinical treatment guidelines"""
        # Mock treatment guidelines
        return {
            'Diabetes Type 2': {
                'first_line': ['Metformin', 'Lifestyle modification'],
                'second_line': ['SGLT2 inhibitors', 'GLP-1 agonists'],
                'monitoring': ['HbA1c every 3 months', 'Renal function', 'Liver function'],
                'lifestyle': ['Diet modification', 'Regular exercise', 'Weight management']
            },
            'Hypertension': {
                'first_line': ['ACE inhibitors', 'ARBs', 'Thiazide diuretics'],
                'second_line': ['Calcium channel blockers', 'Beta blockers'],
                'monitoring': ['Blood pressure monitoring', 'Electrolytes', 'Renal function'],
                'lifestyle': ['Low sodium diet', 'Regular exercise', 'Stress management']
            },
            'Coronary Artery Disease': {
                'first_line': ['Statins', 'Antiplatelet therapy', 'Beta blockers'],
                'second_line': ['ACE inhibitors', 'Nitrates'],
                'procedures': ['Angioplasty', 'CABG surgery'],
                'monitoring': ['Lipid profile', 'ECG', 'Stress testing']
            }
        }
    
    def _load_drug_database(self) -> Dict:
        """Load drug information database"""
        return {
            'Metformin': {
                'class': 'Biguanide',
                'dosage': '500-2000mg daily',
                'contraindications': ['Renal impairment', 'Metabolic acidosis'],
                'side_effects': ['GI upset', 'Lactic acidosis (rare)'],
                'interactions': ['Contrast media', 'Alcohol']
            },
            'Lisinopril': {
                'class': 'ACE inhibitor',
                'dosage': '10-40mg daily',
                'contraindications': ['Pregnancy', 'Angioedema history'],
                'side_effects': ['Cough', 'Hyperkalemia', 'Hypotension'],
                'interactions': ['Potassium supplements', 'NSAIDs']
            },
            'Atorvastatin': {
                'class': 'Statin',
                'dosage': '10-80mg daily',
                'contraindications': ['Active liver disease', 'Pregnancy'],
                'side_effects': ['Myopathy', 'Liver enzyme elevation'],
                'interactions': ['Grapefruit juice', 'CYP3A4 inhibitors']
            }
        }
    
    def generate_recommendations(self, patient_data: PatientData, 
                              disease_predictions: Dict[str, float],
                              organ_risks: Dict[str, float]) -> List[Dict[str, Any]]:
        """Generate personalized treatment recommendations"""
        recommendations = []
        
        # For each predicted disease with high probability
        for disease, probability in disease_predictions.items():
            if probability > 0.3 and disease in self.treatment_guidelines:
                guideline = self.treatment_guidelines[disease]
                
                # Create disease-specific recommendations
                rec = {
                    'disease': disease,
                    'probability': probability,
                    'medications': [],
                    'monitoring': guideline.get('monitoring', []),
                    'lifestyle': guideline.get('lifestyle', []),
                    'procedures': guideline.get('procedures', []),
                    'evidence_level': 'A' if probability > 0.7 else 'B'
                }
                
                # Add medication recommendations
                if probability > 0.5:
                    rec['medications'] = guideline.get('first_line', [])
                elif probability > 0.3:
                    rec['medications'] = guideline.get('second_line', [])
                
                recommendations.append(rec)
        
        # Organ-specific recommendations
        for organ, risk in organ_risks.items():
            if risk > 0.2:
                organ_rec = {
                    'target_organ': organ,
                    'risk_level': risk,
                    'recommendations': self._get_organ_recommendations(organ, risk),
                    'monitoring_frequency': self._get_monitoring_frequency(organ, risk)
                }
                recommendations.append(organ_rec)
        
        return recommendations
    
    def _get_organ_recommendations(self, organ: str, risk: float) -> List[str]:
        """Get organ-specific recommendations"""
        organ_recommendations = {
            'heart': ['Cardiology consultation', 'ECG monitoring', 'Cardiac enzymes'],
            'lungs': ['Pulmonology consultation', 'Pulmonary function tests', 'Chest X-ray'],
            'kidneys': ['Nephrology consultation', 'GFR monitoring', 'Urinalysis'],
            'liver': ['Hepatology consultation', 'Liver function tests', 'Abdominal ultrasound'],
            'brain': ['Neurology consultation', 'CT/MRI imaging', 'Neurological exam']
        }
        
        return organ_recommendations.get(organ, ['General monitoring'])
    
    def _get_monitoring_frequency(self, organ: str, risk: float) -> str:
        """Determine monitoring frequency based on risk"""
        if risk > 0.5:
            return 'Daily'
        elif risk > 0.3:
            return 'Weekly'
        elif risk > 0.2:
            return 'Monthly'
        else:
            return 'Quarterly'

class DoctorPanelAI:
    """Main Doctor Panel AI System"""
    
    def __init__(self):
        self.data_layer = DataInputLayer()
        self.predictive_models = PredictiveModels()
        self.image_analysis = MedicalImageAnalysis()
        self.treatment_system = TreatmentRecommendationSystem()
        
        # Initialize brain modules if available
        if BrainController:
            self.brain_controller = BrainController()
        else:
            self.brain_controller = None
        
        if PredictiveModel:
            self.predictive_model = PredictiveModel()
        else:
            self.predictive_model = None
        
        if ReasoningEngine:
            self.reasoning_engine = ReasoningEngine()
        else:
            self.reasoning_engine = None
        
        logger.info("Doctor Panel AI System initialized")
    
    def analyze_patient(self, patient_data: PatientData) -> MedicalAnalysisResult:
        """Comprehensive patient analysis"""
        try:
            logger.info(f"Starting analysis for patient {patient_data.patient_id}")
            
            # Step 1: Disease prediction
            disease_predictions = self.predictive_models.predict_disease_probability(patient_data)
            
            # Step 2: Organ failure risk assessment
            organ_failure_risk = self.predictive_models.calculate_organ_failure_risk(patient_data)
            
            # Step 3: Radiology image analysis
            radiology_results = {}
            if patient_data.radiology_images:
                for image_path in patient_data.radiology_images:
                    image_features = self.data_layer.process_radiology_image(image_path)
                    if image_features:
                        analysis = self.image_analysis.analyze_radiology_image(image_features)
                        radiology_results[image_path] = analysis
            
            # Step 4: Calculate overall risk score
            risk_score = self._calculate_overall_risk(disease_predictions, organ_failure_risk)
            
            # Step 5: Generate treatment recommendations
            treatment_recommendations = self.treatment_system.generate_recommendations(
                patient_data, disease_predictions, organ_failure_risk
            )
            
            # Step 6: Generate evidence summary
            evidence_summary = self._generate_evidence_summary(
                disease_predictions, organ_failure_risk, radiology_results
            )
            
            # Step 7: Generate surgical insights
            surgical_insights = self._generate_surgical_insights(
                patient_data, disease_predictions, radiology_results
            )
            
            # Step 8: Calculate confidence scores
            confidence_scores = self._calculate_confidence_scores(
                disease_predictions, organ_failure_risk, radiology_results
            )
            
            result = MedicalAnalysisResult(
                patient_id=patient_data.patient_id,
                risk_score=risk_score,
                predicted_diseases=self._format_disease_predictions(disease_predictions),
                organ_failure_risk=organ_failure_risk,
                radiology_analysis=radiology_results,
                treatment_recommendations=treatment_recommendations,
                evidence_summary=evidence_summary,
                surgical_insights=surgical_insights,
                confidence_scores=confidence_scores,
                timestamp=datetime.now()
            )
            
            logger.info(f"Analysis completed for patient {patient_data.patient_id}")
            return result
            
        except Exception as e:
            logger.error(f"Error in patient analysis: {e}")
            raise
    
    def _calculate_overall_risk(self, diseases: Dict, organs: Dict) -> float:
        """Calculate overall patient risk score"""
        disease_risk = sum(diseases.values()) / len(diseases) if diseases else 0
        organ_risk = sum(organs.values()) / len(organs) if organs else 0
        
        # Weighted combination
        overall_risk = (disease_risk * 0.6) + (organ_risk * 0.4)
        return min(overall_risk, 1.0)
    
    def _format_disease_predictions(self, predictions: Dict[str, float]) -> List[Dict[str, Any]]:
        """Format disease predictions for output"""
        formatted = []
        for disease, probability in predictions.items():
            formatted.append({
                'disease': disease,
                'probability': probability,
                'severity': self._classify_severity(probability)
            })
        
        # Sort by probability
        formatted.sort(key=lambda x: x['probability'], reverse=True)
        return formatted
    
    def _classify_severity(self, probability: float) -> str:
        """Classify disease severity based on probability"""
        if probability > 0.7:
            return 'High'
        elif probability > 0.4:
            return 'Medium'
        else:
            return 'Low'
    
    def _generate_evidence_summary(self, diseases: Dict, organs: Dict, radiology: Dict) -> List[str]:
        """Generate evidence summary for findings"""
        evidence = []
        
        # Disease evidence
        high_prob_diseases = [d for d, p in diseases.items() if p > 0.5]
        if high_prob_diseases:
            evidence.append(f"High probability conditions detected: {', '.join(high_prob_diseases)}")
        
        # Organ risk evidence
        high_risk_organs = [o for o, r in organs.items() if r > 0.3]
        if high_risk_organs:
            evidence.append(f"High-risk organs identified: {', '.join(high_risk_organs)}")
        
        # Radiology evidence
        if radiology:
            abnormal_findings = []
            for image, analysis in radiology.items():
                if 'tumor_detection' in analysis and analysis['tumor_detection']['probability'] > 0.5:
                    abnormal_findings.append(f"Tumor suspected in {image}")
                if 'patterns' in analysis:
                    high_prob_patterns = [p for p, prob in analysis['patterns'].items() if prob > 0.5]
                    if high_prob_patterns:
                        abnormal_findings.append(f"Patterns in {image}: {', '.join(high_prob_patterns)}")
            
            if abnormal_findings:
                evidence.extend(abnormal_findings)
        
        return evidence
    
    def _generate_surgical_insights(self, patient: PatientData, diseases: Dict, radiology: Dict) -> Dict[str, Any]:
        """Generate surgical planning insights"""
        insights = {
            'surgical_candidates': [],
            'contraindications': [],
            'recommendations': [],
            'risk_factors': []
        }
        
        # Check for surgical candidates based on disease predictions
        surgical_diseases = ['Coronary Artery Disease', 'Cancer', 'Organ failure']
        for disease, prob in diseases.items():
            if prob > 0.6 and any(surg in disease for surg in surgical_diseases):
                insights['surgical_candidates'].append(disease)
        
        # Check contraindications
        if patient.age > 80:
            insights['contraindications'].append('Advanced age')
        
        if 'anticoagulants' in str(patient.medical_history).lower():
            insights['contraindications'].append('Anticoagulant therapy')
        
        # Add radiology-based insights
        if radiology:
            for image, analysis in radiology.items():
                if 'tumor_detection' in analysis and analysis['tumor_detection']['probability'] > 0.7:
                    insights['recommendations'].append(f"Surgical resection recommended for tumor in {image}")
        
        return insights
    
    def _calculate_confidence_scores(self, diseases: Dict, organs: Dict, radiology: Dict) -> Dict[str, float]:
        """Calculate confidence scores for different analysis components"""
        confidence = {
            'disease_prediction': 0.8,
            'organ_risk': 0.7,
            'radiology_analysis': 0.6,
            'treatment_recommendations': 0.75,
            'overall': 0.75
        }
        
        # Adjust based on data availability
        if not diseases:
            confidence['disease_prediction'] = 0.0
            confidence['overall'] -= 0.2
        
        if not organs:
            confidence['organ_risk'] = 0.0
            confidence['overall'] -= 0.1
        
        if not radiology:
            confidence['radiology_analysis'] = 0.0
            confidence['overall'] -= 0.1
        
        confidence['overall'] = max(0.0, confidence['overall'])
        
        return confidence

# Flask Web Application
app = Flask(__name__)
CORS(app)

# Initialize AI System
ai_system = DoctorPanelAI()

# Configure upload settings
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'csv', 'json'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def index():
    return jsonify({
        'message': 'Doctor Panel AI System with Groq Integration',
        'version': '1.1.0',
        'features': [
            'Comprehensive patient analysis',
            'Groq-powered AI medical analysis',
            'Disease prediction',
            'Radiology image analysis',
            'Treatment recommendations',
            'Cancer detection integration'
        ],
        'endpoints': [
            '/analyze_patient - Comprehensive patient analysis',
            '/upload_file - Upload medical files',
            '/predict_disease - Disease prediction',
            '/analyze_radiology - Radiology image analysis',
            '/treatment_recommendations - Treatment recommendations',
            '/ai_medical_analysis - Groq-powered AI analysis'
        ]
    })

@app.route('/analyze_patient', methods=['POST'])
def analyze_patient():
    """Comprehensive patient analysis endpoint"""
    try:
        data = request.get_json()
        
        # Create PatientData object
        patient_data = PatientData(
            patient_id=data.get('patient_id', f"PAT_{datetime.now().strftime('%Y%m%d%H%M%S')}"),
            age=data.get('age', 0),
            gender=data.get('gender', 'unknown'),
            symptoms=data.get('symptoms', []),
            vital_signs=data.get('vital_signs', {}),
            lab_results=data.get('lab_results', {}),
            medical_history=data.get('medical_history', []),
            radiology_images=data.get('radiology_images', []),
            pathology_reports=data.get('pathology_reports', []),
            genetic_info=data.get('genetic_info'),
            timestamp=datetime.now()
        )
        
        # Perform analysis
        result = ai_system.analyze_patient(patient_data)
        
        # Convert to JSON-serializable format
        response = {
            'patient_id': result.patient_id,
            'risk_score': result.risk_score,
            'predicted_diseases': result.predicted_diseases,
            'organ_failure_risk': result.organ_failure_risk,
            'radiology_analysis': result.radiology_analysis,
            'treatment_recommendations': result.treatment_recommendations,
            'evidence_summary': result.evidence_summary,
            'surgical_insights': result.surgical_insights,
            'confidence_scores': result.confidence_scores,
            'timestamp': result.timestamp.isoformat()
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"Error in analyze_patient endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/upload_file', methods=['POST'])
def upload_file():
    """Upload and process medical files"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        file_type = request.form.get('type', 'general')  # radiology, pathology, lab
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            
            # Process based on file type
            if file_type == 'radiology':
                result = ai_system.data_layer.process_radiology_image(filepath)
            elif file_type == 'pathology':
                result = ai_system.data_layer.process_pathology_report(filepath)
            elif file_type == 'lab':
                result = ai_system.data_layer.process_lab_results(filepath)
            else:
                result = {'message': 'File uploaded successfully', 'path': filepath}
            
            return jsonify(result)
        
        return jsonify({'error': 'Invalid file type'}), 400
        
    except Exception as e:
        logger.error(f"Error in upload_file endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/predict_disease', methods=['POST'])
def predict_disease():
    """Disease prediction endpoint"""
    try:
        data = request.get_json()
        
        patient_data = PatientData(
            patient_id=data.get('patient_id', 'TEMP'),
            age=data.get('age', 0),
            gender=data.get('gender', 'unknown'),
            symptoms=data.get('symptoms', []),
            vital_signs=data.get('vital_signs', {}),
            lab_results=data.get('lab_results', {}),
            medical_history=data.get('medical_history', []),
            radiology_images=[],
            pathology_reports=[]
        )
        
        predictions = ai_system.predictive_models.predict_disease_probability(patient_data)
        
        return jsonify({
            'patient_id': patient_data.patient_id,
            'disease_predictions': predictions,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in predict_disease endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/analyze_radiology', methods=['POST'])
def analyze_radiology():
    """Radiology image analysis endpoint"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            
            # Process image
            image_features = ai_system.data_layer.process_radiology_image(filepath)
            if image_features:
                analysis = ai_system.image_analysis.analyze_radiology_image(image_features)
                return jsonify(analysis)
            else:
                return jsonify({'error': 'Failed to process image'}), 400
        
        return jsonify({'error': 'Invalid file type'}), 400
        
    except Exception as e:
        logger.error(f"Error in analyze_radiology endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/ai_medical_analysis', methods=['POST'])
def ai_medical_analysis():
    """AI-powered medical analysis using Groq API"""
    try:
        data = request.get_json()
        query = data.get('query', '')
        context = data.get('context', '')
        
        if not query:
            return jsonify({'error': 'No query provided'}), 400
        
        # Call Groq API for medical analysis
        ai_response = call_groq_api(query, context)
        
        return jsonify({
            'query': query,
            'ai_response': ai_response,
            'timestamp': datetime.now().isoformat(),
            'api_used': 'Groq Llama3-70b'
        })
        
    except Exception as e:
        logger.error(f"Error in ai_medical_analysis endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/treatment_recommendations', methods=['POST'])
def treatment_recommendations():
    """Treatment recommendations endpoint"""
    try:
        data = request.get_json()
        
        patient_data = PatientData(
            patient_id=data.get('patient_id', 'TEMP'),
            age=data.get('age', 0),
            gender=data.get('gender', 'unknown'),
            symptoms=data.get('symptoms', []),
            vital_signs=data.get('vital_signs', {}),
            lab_results=data.get('lab_results', {}),
            medical_history=data.get('medical_history', []),
            radiology_images=[],
            pathology_reports=[]
        )
        
        # Get predictions
        disease_predictions = ai_system.predictive_models.predict_disease_probability(patient_data)
        organ_risks = ai_system.predictive_models.calculate_organ_failure_risk(patient_data)
        
        # Generate recommendations
        recommendations = ai_system.treatment_system.generate_recommendations(
            patient_data, disease_predictions, organ_risks
        )
        
        # Enhance with AI analysis
        context = f"Patient: {patient_data.age}yo {patient_data.gender}, Symptoms: {', '.join(patient_data.symptoms)}"
        ai_insights = call_groq_api(f"Provide clinical insights for this patient case", context)
        
        return jsonify({
            'patient_id': patient_data.patient_id,
            'recommendations': recommendations,
            'disease_predictions': disease_predictions,
            'organ_risks': organ_risks,
            'ai_insights': ai_insights,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in treatment_recommendations endpoint: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Create necessary directories
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    
    print("🚀 Starting Doctor Panel AI System with Groq Integration...")
    print("✨ Features:")
    print("  • Comprehensive patient analysis")
    print("  • Groq-powered AI medical analysis (Llama3-70b)")
    print("  • Disease prediction and risk assessment")
    print("  • Radiology image analysis")
    print("  • Treatment recommendations")
    print("  • Cancer detection integration")
    print("\n📡 Available endpoints:")
    print("  POST /analyze_patient - Comprehensive patient analysis")
    print("  POST /upload_file - Upload medical files")
    print("  POST /predict_disease - Disease prediction")
    print("  POST /analyze_radiology - Radiology image analysis")
    print("  POST /treatment_recommendations - Treatment recommendations")
    print("  POST /ai_medical_analysis - Groq-powered AI analysis ⭐ NEW")
    print("\n🔑 API Configuration:")
    print(f"  Groq API Key: {'✅ Configured' if GROQ_API_KEY else '❌ Not configured'}")
    print(f"  Brain Modules: {'✅ Available' if BrainController else '❌ Not available'}")
    print("\n🌐 Server running on http://localhost:5000")
    
    app.run(debug=True, host='0.0.0.0', port=5000)