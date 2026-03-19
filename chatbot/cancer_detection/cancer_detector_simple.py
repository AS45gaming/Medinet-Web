#!/usr/bin/env python3
"""
Simple Cancer Detection Module - Minimal Dependencies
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

# Web framework only
from flask import Flask, request, jsonify
from flask_cors import CORS

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Simple cancer detection data structures
class SimpleCancerData:
    def __init__(self, **kwargs):
        self.patient_id = kwargs.get('patient_id', f"CANCER_{datetime.now().strftime('%Y%m%d%H%M%S')}")
        self.age = kwargs.get('age', 50)
        self.gender = kwargs.get('gender', 'unknown')
        self.symptoms = kwargs.get('symptoms', [])
        self.biomarkers = kwargs.get('biomarkers', {})
        self.medical_history = kwargs.get('medical_history', [])
        self.timestamp = datetime.now()

class SimpleCancerResult:
    def __init__(self, **kwargs):
        self.patient_id = kwargs.get('patient_id', 'UNKNOWN')
        self.cancer_detected = kwargs.get('cancer_detected', False)
        self.cancer_type = kwargs.get('cancer_type', None)
        self.probability = kwargs.get('probability', 0.0)
        self.stage = kwargs.get('stage', None)
        self.location = kwargs.get('location', None)
        self.confidence_score = kwargs.get('confidence_score', 0.0)
        self.biomarker_analysis = kwargs.get('biomarker_analysis', {})
        self.image_analysis = kwargs.get('image_analysis', {})
        self.recommendations = kwargs.get('recommendations', [])
        self.timestamp = datetime.now()

class SimpleCancerDetector:
    """Simple cancer detection without heavy ML dependencies"""
    
    def __init__(self):
        self.cancer_types = self._load_cancer_types()
        self.biomarker_references = self._load_biomarker_references()
        self.risk_factors = self._load_risk_factors()
    
    def _load_cancer_types(self) -> Dict[str, Dict]:
        """Simple cancer type database"""
        return {
            'breast_cancer': {
                'symptoms': ['breast lump', 'nipple discharge', 'breast pain', 'skin changes'],
                'risk_factors': ['age', 'family history', 'genetics', 'hormones'],
                'biomarkers': ['CA15_3', 'CA125', 'HER2', 'ER', 'PR', 'Ki67'],
                'location': 'Breast tissue',
                'common_age_range': '40-70'
            },
            'lung_cancer': {
                'symptoms': ['persistent cough', 'chest pain', 'shortness of breath', 'weight loss'],
                'risk_factors': ['smoking', 'pollution', 'radon', 'asbestos'],
                'biomarkers': ['CEA', 'CYFRA_21_1', 'SCC', 'NSE', 'ProGRP'],
                'location': 'Lungs',
                'common_age_range': '55-75'
            },
            'colorectal_cancer': {
                'symptoms': ['blood in stool', 'abdominal pain', 'weight loss', 'changes in bowel habits'],
                'risk_factors': ['age', 'diet', 'family history', 'inflammatory bowel disease'],
                'biomarkers': ['CEA', 'CA19_9', 'CA242'],
                'location': 'Colon/Rectum',
                'common_age_range': '50-75'
            },
            'prostate_cancer': {
                'symptoms': ['urinary problems', 'blood in urine', 'pelvic pain', 'erectile dysfunction'],
                'risk_factors': ['age', 'family history', 'obesity', 'race'],
                'biomarkers': ['PSA', 'free_PSA', 'PAP', 'PHI'],
                'location': 'Prostate',
                'common_age_range': '50-70'
            },
            'skin_cancer': {
                'symptoms': ['skin changes', 'new moles', 'sores that don\'t heal', 'changes in existing moles'],
                'risk_factors': ['UV exposure', 'fair skin', 'family history', 'age'],
                'biomarkers': ['LDH', 'S100'],
                'location': 'Skin',
                'common_age_range': '30-70'
            }
        }
    
    def _load_biomarker_references(self) -> Dict[str, Dict[str, str]]:
        """Simple biomarker reference ranges"""
        return {
            'breast_cancer': {
                'CA15_3': {'normal': '<30', 'elevated': '>30'},
                'CA125': {'normal': '<35', 'elevated': '>35'},
                'HER2': {'normal': 'negative', 'positive': 'positive'},
                'ER': {'normal': 'negative', 'positive': 'positive'},
                'PR': {'normal': 'negative', 'positive': 'positive'},
                'Ki67': {'normal': '<20', 'elevated': '>20'}
            },
            'lung_cancer': {
                'CEA': {'normal': '<5', 'elevated': '>5'},
                'CYFRA_21_1': {'normal': '<3', 'elevated': '>3'},
                'SCC': {'normal': '<2', 'elevated': '>2'},
                'NSE': {'normal': '<25', 'elevated': '>25'},
                'ProGRP': {'normal': '<50', 'elevated': '>50'}
            },
            'prostate_cancer': {
                'PSA': {'normal': '<4', 'elevated': '>4'},
                'free_PSA': {'normal': '<0.8', 'elevated': '>0.8'},
                'PAP': {'normal': '<4', 'elevated': '>4'},
                'PHI': {'normal': '<7', 'elevated': '>7'}
            },
            'colorectal_cancer': {
                'CEA': {'normal': '<5', 'elevated': '>5'},
                'CA19_9': {'normal': '<37', 'elevated': '>37'},
                'CA242': {'normal': '<30', 'elevated': '>30'}
            }
        }
    
    def _load_risk_factors(self) -> Dict[str, float]:
        """Age-based risk factors"""
        return {
            'under_40': 0.05,
            '40_50': 0.1,
            '50_60': 0.2,
            '60_70': 0.3,
            'over_70': 0.4
        }
    
    def detect_cancer_from_symptoms(self, patient_data: SimpleCancerData) -> SimpleCancerResult:
        """Detect cancer from symptoms and risk factors"""
        logger.info(f"Analyzing cancer risk for patient {patient_data.patient_id}")
        
        # Analyze symptoms
        symptom_analysis = self._analyze_symptoms(patient_data)
        
        # Analyze biomarkers
        biomarker_analysis = self._analyze_biomarkers(patient_data)
        
        # Calculate overall risk
        overall_risk = self._calculate_overall_risk(patient_data, symptom_analysis, biomarker_analysis)
        
        # Determine most likely cancer type
        likely_cancer = self._determine_cancer_type(symptom_analysis, biomarker_analysis)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(likely_cancer, overall_risk)
        
        result = SimpleCancerResult(
            patient_id=patient_data.patient_id,
            cancer_detected=overall_risk > 0.3,
            cancer_type=likely_cancer['type'] if overall_risk > 0.3 else None,
            probability=overall_risk,
            stage=self._predict_stage(overall_risk) if overall_risk > 0.3 else None,
            location=likely_cancer['location'] if overall_risk > 0.3 else None,
            confidence_score=0.7,
            biomarker_analysis=biomarker_analysis,
            recommendations=recommendations
        )
        
        logger.info(f"Cancer analysis completed for patient {patient_data.patient_id}")
        return result
    
    def _analyze_symptoms(self, patient_data: SimpleCancerData) -> Dict[str, float]:
        """Analyze symptoms for cancer risk"""
        symptom_scores = {}
        symptoms_text = ' '.join(patient_data.symptoms).lower()
        
        for cancer_type, cancer_info in self.cancer_types.items():
            symptom_matches = 0
            for symptom in cancer_info['symptoms']:
                if symptom in symptoms_text:
                    symptom_matches += 1
            
            if symptom_matches > 0:
                symptom_scores[cancer_type] = min(0.8, symptom_matches * 0.2)
        
        return symptom_scores
    
    def _analyze_biomarkers(self, patient_data: SimpleCancerData) -> Dict[str, Any]:
        """Analyze biomarkers for cancer risk"""
        analysis = {
            'abnormal_biomarkers': [],
            'risk_scores': {},
            'patterns': {}
        }
        
        if not patient_data.biomarkers:
            return analysis
        
        for cancer_type, reference in self.biomarker_references.items():
            risk_score = 0.0
            abnormal_count = 0
            
            for biomarker, value in patient_data.biomarkers.items():
                if biomarker in reference:
                    ref_values = reference[biomarker]
                    
                    # Check if value is abnormal
                    if self._is_biomarker_abnormal(value, ref_values):
                        abnormal_count += 1
                        analysis['abnormal_biomarkers'].append({
                            'biomarker': biomarker,
                            'value': value,
                            'reference': ref_values,
                            'severity': 'high' if self._is_critical_abnormal(value, ref_values) else 'elevated'
                        })
                        
                        # Calculate risk score
                        risk_score += self._calculate_biomarker_risk(value, ref_values)
            
            analysis['risk_scores'][cancer_type] = risk_score
            analysis['patterns'][cancer_type] = {
                'abnormal_count': abnormal_count,
                'total_biomarkers': len([b for b in reference.keys() if b in patient_data.biomarkers]),
                'risk_level': self._classify_risk_level(risk_score)
            }
        
        return analysis
    
    def _calculate_overall_risk(self, patient_data: SimpleCancerData, symptom_analysis: Dict, biomarker_analysis: Dict) -> float:
        """Calculate overall cancer risk"""
        # Age risk
        if patient_data.age < 40:
            age_risk = self.risk_factors['under_40']
        elif patient_data.age < 50:
            age_risk = self.risk_factors['40_50']
        elif patient_data.age < 60:
            age_risk = self.risk_factors['50_60']
        elif patient_data.age < 70:
            age_risk = self.risk_factors['60_70']
        else:
            age_risk = self.risk_factors['over_70']
        
        # Symptom risk
        symptom_risk = max(symptom_analysis.values()) if symptom_analysis else 0
        
        # Biomarker risk
        biomarker_risk = max(biomarker_analysis.get('risk_scores', {}).values()) if biomarker_analysis.get('risk_scores') else 0
        
        # Combine risks
        overall_risk = (age_risk * 0.3) + (symptom_risk * 0.4) + (biomarker_risk * 0.3)
        
        return min(overall_risk, 1.0)
    
    def _determine_cancer_type(self, symptom_analysis: Dict, biomarker_analysis: Dict) -> Dict[str, Any]:
        """Determine most likely cancer type"""
        combined_scores = {}
        
        # Combine symptom and biomarker scores
        for cancer_type in self.cancer_types:
            symptom_score = symptom_analysis.get(cancer_type, 0)
            biomarker_score = biomarker_analysis.get('risk_scores', {}).get(cancer_type, 0)
            combined_scores[cancer_type] = symptom_score + biomarker_score
        
        if not combined_scores:
            return {'type': None, 'location': None, 'confidence': 0}
        
        # Find highest scoring cancer type
        best_cancer = max(combined_scores, key=combined_scores.get)
        confidence = combined_scores[best_cancer]
        
        return {
            'type': best_cancer.replace('_', ' ').title(),
            'location': self.cancer_types[best_cancer]['location'],
            'confidence': confidence
        }
    
    def _predict_stage(self, probability: float) -> str:
        """Predict cancer stage based on probability"""
        if probability > 0.8:
            return 'Stage IV'
        elif probability > 0.6:
            return 'Stage III'
        elif probability > 0.4:
            return 'Stage II'
        else:
            return 'Stage I'
    
    def _generate_recommendations(self, likely_cancer: Dict, risk_score: float) -> List[str]:
        """Generate recommendations"""
        recommendations = []
        
        if risk_score > 0.3:
            recommendations.append("Consult with oncologist for further evaluation")
            recommendations.append("Comprehensive diagnostic testing recommended")
            recommendations.append("Consider imaging studies (CT, MRI, PET)")
            
            if likely_cancer['type']:
                recommendations.append(f"Specific evaluation for {likely_cancer['type']}")
                recommendations.append(f"Assess {likely_cancer['location']} with appropriate imaging")
        else:
            recommendations.append("Low cancer risk detected")
            recommendations.append("Continue regular health screenings")
            recommendations.append("Maintain healthy lifestyle")
        
        return recommendations
    
    def _is_biomarker_abnormal(self, value: float, reference: Dict[str, str]) -> bool:
        """Check if biomarker value is abnormal"""
        try:
            if reference['normal'].startswith('<'):
                threshold = float(reference['normal'][1:])
                return value > threshold
            elif reference['normal'].startswith('>'):
                threshold = float(reference['normal'][1:])
                return value > threshold
            else:
                return value != reference['normal']
        except:
            return False
    
    def _is_critical_abnormal(self, value: float, reference: Dict[str, str]) -> bool:
        """Check if biomarker value is critically abnormal"""
        try:
            if 'elevated' in reference:
                threshold = float(reference['elevated'][1:])
                return value > threshold
            return False
        except:
            return False
    
    def _calculate_biomarker_risk(self, value: float, reference: Dict[str, str]) -> float:
        """Calculate risk score for biomarker"""
        risk = 0.0
        
        if self._is_critical_abnormal(value, reference):
            risk = 0.6
        elif self._is_biomarker_abnormal(value, reference):
            risk = 0.3
        
        return risk
    
    def _classify_risk_level(self, risk_score: float) -> str:
        """Classify risk level"""
        if risk_score > 0.6:
            return 'high'
        elif risk_score > 0.3:
            return 'medium'
        else:
            return 'low'

# Flask Application
app = Flask(__name__)
CORS(app)

# Initialize detector
detector = SimpleCancerDetector()

# API Endpoints
@app.route('/')
def index():
    return jsonify({
        'message': 'Simple Cancer Detection System',
        'version': '1.0.0',
        'features': [
            'No heavy ML dependencies',
            'Symptom-based analysis',
            'Biomarker analysis',
            '5 cancer types supported',
            'Immediate functionality'
        ],
        'endpoints': [
            '/detect_cancer_symptoms',
            '/analyze_biomarkers'
        ]
    })

@app.route('/detect_cancer_image', methods=['POST'])
def detect_cancer_image():
    """Mock image detection (returns basic response)"""
    return jsonify({
        'message': 'Image analysis not available in simple mode',
        'recommendation': 'Use symptom and biomarker analysis instead',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/detect_cancer_biomarkers', methods=['POST'])
def detect_cancer_biomarkers():
    """Detect cancer from biomarkers"""
    try:
        data = request.get_json()
        
        biomarkers = data.get('biomarkers', {})
        patient_info = SimpleCancerData(**data)
        
        result = detector.detect_cancer_from_symptoms(patient_info)
        
        response = {
            'patient_id': result.patient_id,
            'cancer_detected': result.cancer_detected,
            'cancer_type': result.cancer_type,
            'probability': result.probability,
            'stage': result.stage,
            'location': result.location,
            'confidence_score': result.confidence_score,
            'biomarker_analysis': result.biomarker_analysis,
            'recommendations': result.recommendations,
            'timestamp': result.timestamp.isoformat()
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"Error in detect_cancer_biomarkers: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/multi_modal_detection', methods=['POST'])
def multi_modal_detection():
    """Multi-modal cancer detection"""
    try:
        data = request.get_json()
        biomarkers = data.get('biomarkers', {})
        patient_info = SimpleCancerData(**data)
        
        result = detector.detect_cancer_from_symptoms(patient_info)
        
        response = {
            'patient_id': result.patient_id,
            'cancer_detected': result.cancer_detected,
            'cancer_type': result.cancer_type,
            'probability': result.probability,
            'stage': result.stage,
            'location': result.location,
            'confidence_score': result.confidence_score,
            'biomarker_analysis': result.biomarker_analysis,
            'recommendations': result.recommendations,
            'timestamp': result.timestamp.isoformat()
        }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"Error in multi_modal_detection: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("Starting Simple Cancer Detection System...")
    print("Features:")
    print("  • No heavy ML dependencies")
    print("  • Symptom-based cancer detection")
    print("  • Biomarker analysis")
    print("  • 5 cancer types supported")
    print("  • Immediate functionality")
    print("\nAvailable endpoints:")
    print("  POST /detect_cancer_biomarkers - Biomarker analysis")
    print("  POST /multi_modal_detection - Combined analysis")
    print("\nServer running on http://localhost:5001")
    
    app.run(debug=True, host='0.0.0.0', port=5001)
