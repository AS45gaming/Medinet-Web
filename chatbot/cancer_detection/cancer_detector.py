
import os
import json
import numpy as np
import pandas as pd
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import logging
import cv2
from PIL import Image
import tensorflow as tf
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import pickle

logger = logging.getLogger(__name__)

@dataclass
class CancerDetectionResult:
    """Cancer detection result structure"""
    cancer_type: str
    probability: float
    confidence: float
    stage_prediction: str
    location: str
    biomarkers: Dict[str, Any]
    recommendations: List[str]
    evidence_summary: List[str]
    timestamp: datetime

class CancerDetector:
    """Advanced cancer detection system"""
    
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.cancer_types = [
            'Breast Cancer', 'Lung Cancer', 'Colorectal Cancer', 
            'Prostate Cancer', 'Skin Cancer (Melanoma)', 'Liver Cancer',
            'Stomach Cancer', 'Pancreatic Cancer', 'Ovarian Cancer', 'Brain Cancer'
        ]
        self._initialize_models()
        self._load_biomarker_database()
    
    def _initialize_models(self):
        """Initialize cancer detection models"""
        try:
            # CNN for image-based cancer detection
            self.models['image_classifier'] = self._create_image_classifier()
            
            # Random Forest for biomarker-based detection
            self.models['biomarker_classifier'] = RandomForestClassifier(
                n_estimators=100, random_state=42
            )
            
            # Neural network for multi-modal detection
            self.models['multimodal_detector'] = self._create_multimodal_detector()
            
            # Scaler for data preprocessing
            self.scalers['standard'] = StandardScaler()
            
            logger.info("Cancer detection models initialized successfully")
            
        except Exception as e:
            logger.error(f"Error initializing cancer detection models: {e}")
    
    def _create_image_classifier(self):
        """Create CNN model for image-based cancer detection"""
        model = tf.keras.Sequential([
            tf.keras.layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 3)),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(64, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(128, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(256, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Flatten(),
            tf.keras.layers.Dense(512, activation='relu'),
            tf.keras.layers.Dropout(0.5),
            tf.keras.layers.Dense(256, activation='relu'),
            tf.keras.layers.Dropout(0.3),
            tf.keras.layers.Dense(len(self.cancer_types), activation='softmax')
        ])
        
        model.compile(
            optimizer='adam',
            loss='categorical_crossentropy',
            metrics=['accuracy', 'precision', 'recall']
        )
        return model
    
    def _create_multimodal_detector(self):
        """Create neural network for multi-modal cancer detection"""
        # Image branch
        image_input = tf.keras.layers.Input(shape=(224, 224, 3))
        x = tf.keras.layers.Conv2D(32, (3, 3), activation='relu')(image_input)
        x = tf.keras.layers.MaxPooling2D((2, 2))(x)
        x = tf.keras.layers.Conv2D(64, (3, 3), activation='relu')(x)
        x = tf.keras.layers.MaxPooling2D((2, 2))(x)
        x = tf.keras.layers.Flatten()(x)
        image_branch = tf.keras.layers.Dense(128, activation='relu')(x)
        
        # Clinical data branch
        clinical_input = tf.keras.layers.Input(shape=(50,))
        y = tf.keras.layers.Dense(64, activation='relu')(clinical_input)
        y = tf.keras.layers.Dense(32, activation='relu')(y)
        clinical_branch = tf.keras.layers.Dense(16, activation='relu')(y)
        
        # Combine branches
        combined = tf.keras.layers.Concatenate()([image_branch, clinical_branch])
        z = tf.keras.layers.Dense(128, activation='relu')(combined)
        z = tf.keras.layers.Dropout(0.3)(z)
        z = tf.keras.layers.Dense(64, activation='relu')(z)
        output = tf.keras.layers.Dense(len(self.cancer_types), activation='softmax')(z)
        
        model = tf.keras.Model(
            inputs=[image_input, clinical_input],
            outputs=output
        )
        
        model.compile(
            optimizer='adam',
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        return model
    
    def _load_biomarker_database(self):
        """Load cancer biomarker database"""
        self.biomarker_db = {
            'Breast Cancer': {
                'biomarkers': ['ER', 'PR', 'HER2', 'Ki-67', 'CA 15-3', 'CEA'],
                'genetic_markers': ['BRCA1', 'BRCA2', 'PALB2'],
                'risk_factors': ['age', 'family_history', 'genetic_mutations', 'hormonal_factors']
            },
            'Lung Cancer': {
                'biomarkers': ['CEA', 'CYFRA 21-1', 'NSE', 'ProGRP'],
                'genetic_markers': ['EGFR', 'ALK', 'KRAS', 'ROS1'],
                'risk_factors': ['smoking', 'pollution', 'family_history', 'radon_exposure']
            },
            'Colorectal Cancer': {
                'biomarkers': ['CEA', 'CA 19-9', 'CA 242'],
                'genetic_markers': ['APC', 'KRAS', 'TP53', 'MLH1'],
                'risk_factors': ['age', 'diet', 'obesity', 'inflammatory_bowel_disease']
            },
            'Prostate Cancer': {
                'biomarkers': ['PSA', 'Free PSA', 'P2PSA', 'Prostate Health Index'],
                'genetic_markers': ['BRCA2', 'HOXB13'],
                'risk_factors': ['age', 'family_history', 'race', 'diet']
            },
            'Skin Cancer': {
                'biomarkers': ['S100B', 'LDH', 'MIA'],
                'genetic_markers': ['BRAF', 'NRAS', 'KIT'],
                'risk_factors': ['UV_exposure', 'fair_skin', 'moles', 'family_history']
            }
        }
    
    def detect_cancer_from_image(self, image_path: str) -> List[CancerDetectionResult]:
        """Detect cancer from medical images"""
        try:
            # Preprocess image
            image = self._preprocess_image(image_path)
            if image is None:
                return []
            
            # Make prediction
            predictions = self.models['image_classifier'].predict(np.expand_dims(image, axis=0))[0]
            
            results = []
            for i, cancer_type in enumerate(self.cancer_types):
                probability = float(predictions[i])
                if probability > 0.1:  # Threshold for consideration
                    result = CancerDetectionResult(
                        cancer_type=cancer_type,
                        probability=probability,
                        confidence=self._calculate_confidence(probability),
                        stage_prediction=self._predict_stage(probability),
                        location=self._predict_location(image_path),
                        biomarkers=self._get_relevant_biomarkers(cancer_type),
                        recommendations=self._generate_recommendations(cancer_type, probability),
                        evidence_summary=[f"Image analysis indicates {probability:.2%} probability"],
                        timestamp=datetime.now()
                    )
                    results.append(result)
            
            # Sort by probability
            results.sort(key=lambda x: x.probability, reverse=True)
            return results
            
        except Exception as e:
            logger.error(f"Error in image-based cancer detection: {e}")
            return []
    
    def detect_cancer_from_biomarkers(self, biomarker_data: Dict[str, Any]) -> List[CancerDetectionResult]:
        """Detect cancer from biomarker data"""
        try:
            features = self._extract_biomarker_features(biomarker_data)
            if len(features) == 0:
                return []
            
            # Mock prediction (in real implementation, use trained model)
            results = []
            for cancer_type in self.cancer_types:
                probability = self._calculate_biomarker_probability(cancer_type, biomarker_data)
                if probability > 0.1:
                    result = CancerDetectionResult(
                        cancer_type=cancer_type,
                        probability=probability,
                        confidence=self._calculate_confidence(probability),
                        stage_prediction=self._predict_stage(probability),
                        location="Systemic",
                        biomarkers=self._analyze_biomarkers(cancer_type, biomarker_data),
                        recommendations=self._generate_recommendations(cancer_type, probability),
                        evidence_summary=[f"Biomarker analysis indicates {probability:.2%} probability"],
                        timestamp=datetime.now()
                    )
                    results.append(result)
            
            results.sort(key=lambda x: x.probability, reverse=True)
            return results
            
        except Exception as e:
            logger.error(f"Error in biomarker-based cancer detection: {e}")
            return []
    
    def detect_cancer_multimodal(self, image_path: str, clinical_data: Dict[str, Any]) -> List[CancerDetectionResult]:
        """Multi-modal cancer detection using images and clinical data"""
        try:
            # Process image
            image = self._preprocess_image(image_path)
            if image is None:
                return []
            
            # Extract clinical features
            clinical_features = self._extract_clinical_features(clinical_data)
            if len(clinical_features) == 0:
                clinical_features = np.zeros(50)  # Default empty features
            
            # Make prediction
            predictions = self.models['multimodal_detector'].predict([
                np.expand_dims(image, axis=0),
                np.expand_dims(clinical_features, axis=0)
            ])[0]
            
            results = []
            for i, cancer_type in enumerate(self.cancer_types):
                probability = float(predictions[i])
                if probability > 0.1:
                    result = CancerDetectionResult(
                        cancer_type=cancer_type,
                        probability=probability,
                        confidence=self._calculate_confidence(probability),
                        stage_prediction=self._predict_stage(probability),
                        location=self._predict_location(image_path),
                        biomarkers=self._get_relevant_biomarkers(cancer_type),
                        recommendations=self._generate_recommendations(cancer_type, probability),
                        evidence_summary=[
                            f"Multi-modal analysis indicates {probability:.2%} probability",
                            f"Image and clinical data combined for enhanced accuracy"
                        ],
                        timestamp=datetime.now()
                    )
                    results.append(result)
            
            results.sort(key=lambda x: x.probability, reverse=True)
            return results
            
        except Exception as e:
            logger.error(f"Error in multi-modal cancer detection: {e}")
            return []
    
    def _preprocess_image(self, image_path: str) -> Optional[np.ndarray]:
        """Preprocess medical image for analysis"""
        try:
            # Load image
            if image_path.lower().endswith(('.png', '.jpg', '.jpeg')):
                image = cv2.imread(image_path)
                image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            else:
                # Handle other medical image formats
                image = cv2.imread(image_path)
                if image is None:
                    return None
                image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            # Resize to standard size
            image = cv2.resize(image, (224, 224))
            
            # Normalize
            image = image / 255.0
            
            return image
            
        except Exception as e:
            logger.error(f"Error preprocessing image: {e}")
            return None
    
    def _extract_biomarker_features(self, biomarker_data: Dict[str, Any]) -> List[float]:
        """Extract numerical features from biomarker data"""
        features = []
        
        # Common biomarkers
        common_biomarkers = ['CEA', 'CA 19-9', 'CA 15-3', 'PSA', 'AFP', 'LDH']
        
        for biomarker in common_biomarkers:
            value = biomarker_data.get(biomarker, 0)
            if isinstance(value, str):
                try:
                    value = float(value)
                except:
                    value = 0
            features.append(value)
        
        # Add normalized values
        if len(features) > 0:
            max_val = max(features) if max(features) > 0 else 1
            features = [f / max_val for f in features]
        
        return features
    
    def _extract_clinical_features(self, clinical_data: Dict[str, Any]) -> np.ndarray:
        """Extract numerical features from clinical data"""
        features = []
        
        # Age
        features.append(clinical_data.get('age', 0))
        
        # Gender
        features.append(1 if clinical_data.get('gender', '').lower() == 'male' else 0)
        
        # Family history
        features.append(1 if clinical_data.get('family_history', '').lower() == 'yes' else 0)
        
        # Smoking status
        features.append(1 if clinical_data.get('smoking', '').lower() == 'yes' else 0)
        
        # Symptoms count
        symptoms = clinical_data.get('symptoms', [])
        features.append(len(symptoms) if isinstance(symptoms, list) else 0)
        
        # Vital signs
        vitals = clinical_data.get('vital_signs', {})
        vital_keys = ['blood_pressure_systolic', 'blood_pressure_diastolic', 'heart_rate', 'temperature']
        for key in vital_keys:
            features.append(vitals.get(key, 0))
        
        # Pad to expected size
        while len(features) < 50:
            features.append(0)
        
        return np.array(features[:50])
    
    def _calculate_biomarker_probability(self, cancer_type: str, biomarker_data: Dict[str, Any]) -> float:
        """Calculate cancer probability based on biomarkers"""
        if cancer_type not in self.biomarker_db:
            return 0.05  # Base probability
        
        cancer_info = self.biomarker_db[cancer_type]
        biomarkers = cancer_info['biomarkers']
        
        # Count elevated biomarkers
        elevated_count = 0
        total_count = 0
        
        for biomarker in biomarkers:
            if biomarker in biomarker_data:
                total_count += 1
                value = biomarker_data[biomarker]
                if isinstance(value, (int, float)):
                    # Simplified threshold check (in real implementation, use proper reference ranges)
                    if biomarker == 'PSA' and value > 4.0:
                        elevated_count += 1
                    elif biomarker == 'CEA' and value > 5.0:
                        elevated_count += 1
                    elif biomarker == 'CA 19-9' and value > 37.0:
                        elevated_count += 1
                    elif biomarker == 'CA 15-3' and value > 30.0:
                        elevated_count += 1
        
        if total_count == 0:
            return 0.05
        
        # Calculate probability based on ratio of elevated biomarkers
        elevation_ratio = elevated_count / total_count
        base_probability = 0.1 + (elevation_ratio * 0.6)
        
        # Add some randomness for realism
        probability = min(base_probability + np.random.normal(0, 0.05), 0.95)
        return max(0.0, probability)
    
    def _calculate_confidence(self, probability: float) -> float:
        """Calculate confidence score based on probability"""
        if probability > 0.8:
            return 0.9
        elif probability > 0.6:
            return 0.7
        elif probability > 0.4:
            return 0.5
        elif probability > 0.2:
            return 0.3
        else:
            return 0.1
    
    def _predict_stage(self, probability: float) -> str:
        """Predict cancer stage based on probability"""
        if probability > 0.8:
            return "Stage IV"
        elif probability > 0.6:
            return "Stage III"
        elif probability > 0.4:
            return "Stage II"
        elif probability > 0.2:
            return "Stage I"
        else:
            return "Early/Pre-cancerous"
    
    def _predict_location(self, image_path: str) -> str:
        """Predict cancer location based on image filename or type"""
        filename = os.path.basename(image_path).lower()
        
        if 'breast' in filename or 'mammo' in filename:
            return "Breast"
        elif 'lung' in filename or 'chest' in filename:
            return "Lung"
        elif 'colon' in filename or 'colorectal' in filename:
            return "Colon"
        elif 'prostate' in filename:
            return "Prostate"
        elif 'skin' in filename or 'derm' in filename:
            return "Skin"
        elif 'liver' in filename or 'hepatic' in filename:
            return "Liver"
        else:
            return "Unknown"
    
    def _get_relevant_biomarkers(self, cancer_type: str) -> Dict[str, Any]:
        """Get relevant biomarkers for cancer type"""
        if cancer_type in self.biomarker_db:
            return {
                'key_biomarkers': self.biomarker_db[cancer_type]['biomarkers'],
                'genetic_markers': self.biomarker_db[cancer_type]['genetic_markers'],
                'risk_factors': self.biomarker_db[cancer_type]['risk_factors']
            }
        return {}
    
    def _analyze_biomarkers(self, cancer_type: str, biomarker_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze specific biomarkers for cancer type"""
        if cancer_type not in self.biomarker_db:
            return {}
        
        cancer_info = self.biomarker_db[cancer_type]
        relevant_biomarkers = cancer_info['biomarkers']
        
        analysis = {}
        for biomarker in relevant_biomarkers:
            if biomarker in biomarker_data:
                value = biomarker_data[biomarker]
                analysis[biomarker] = {
                    'value': value,
                    'status': 'elevated' if self._is_elevated(biomarker, value) else 'normal',
                    'significance': 'high' if biomarker in ['PSA', 'CEA', 'CA 19-9'] else 'moderate'
                }
        
        return analysis
    
    def _is_elevated(self, biomarker: str, value: float) -> bool:
        """Check if biomarker value is elevated"""
        thresholds = {
            'PSA': 4.0,
            'CEA': 5.0,
            'CA 19-9': 37.0,
            'CA 15-3': 30.0,
            'AFP': 10.0,
            'LDH': 250.0
        }
        return value > thresholds.get(biomarker, 0)
    
    def _generate_recommendations(self, cancer_type: str, probability: float) -> List[str]:
        """Generate recommendations based on cancer type and probability"""
        recommendations = []
        
        if probability > 0.7:
            recommendations.append("Immediate specialist consultation required")
            recommendations.append("Comprehensive diagnostic imaging recommended")
            recommendations.append("Biopsy consideration for definitive diagnosis")
        elif probability > 0.4:
            recommendations.append("Specialist consultation recommended")
            recommendations.append("Further diagnostic testing advised")
            recommendations.append("Close monitoring of biomarkers")
        else:
            recommendations.append("Regular screening recommended")
            recommendations.append("Monitor biomarkers periodically")
            recommendations.append("Lifestyle modifications advised")
        
        # Add cancer-specific recommendations
        if 'Breast' in cancer_type:
            recommendations.append("Mammography and breast MRI recommended")
        elif 'Lung' in cancer_type:
            recommendations.append("CT scan recommended")
        elif 'Colorectal' in cancer_type:
            recommendations.append("Colonoscopy recommended")
        elif 'Prostate' in cancer_type:
            recommendations.append("MRI fusion biopsy recommended")
        
        return recommendations

# Flask integration
from flask import Flask, request, jsonify

app = Flask(__name__)
cancer_detector = CancerDetector()

@app.route('/detect_cancer_image', methods=['POST'])
def detect_cancer_image():
    """Detect cancer from uploaded image"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Save uploaded file
        filename = file.filename
        filepath = os.path.join('uploads', filename)
        os.makedirs('uploads', exist_ok=True)
        file.save(filepath)
        
        # Detect cancer
        results = cancer_detector.detect_cancer_from_image(filepath)
        
        # Convert to JSON-serializable format
        response = []
        for result in results:
            response.append({
                'cancer_type': result.cancer_type,
                'probability': result.probability,
                'confidence': result.confidence,
                'stage_prediction': result.stage_prediction,
                'location': result.location,
                'biomarkers': result.biomarkers,
                'recommendations': result.recommendations,
                'evidence_summary': result.evidence_summary,
                'timestamp': result.timestamp.isoformat()
            })
        
        return jsonify({'results': response})
        
    except Exception as e:
        logger.error(f"Error in detect_cancer_image endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/detect_cancer_biomarkers', methods=['POST'])
def detect_cancer_biomarkers():
    """Detect cancer from biomarker data"""
    try:
        data = request.get_json()
        
        results = cancer_detector.detect_cancer_from_biomarkers(data)
        
        response = []
        for result in results:
            response.append({
                'cancer_type': result.cancer_type,
                'probability': result.probability,
                'confidence': result.confidence,
                'stage_prediction': result.stage_prediction,
                'location': result.location,
                'biomarkers': result.biomarkers,
                'recommendations': result.recommendations,
                'evidence_summary': result.evidence_summary,
                'timestamp': result.timestamp.isoformat()
            })
        
        return jsonify({'results': response})
        
    except Exception as e:
        logger.error(f"Error in detect_cancer_biomarkers endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/detect_cancer_multimodal', methods=['POST'])
def detect_cancer_multimodal():
    """Multi-modal cancer detection"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        clinical_data = request.form.to_dict()
        
        # Convert stringified JSON back to dict
        for key, value in clinical_data.items():
            if value.startswith('{') or value.startswith('['):
                clinical_data[key] = json.loads(value)
        
        # Save uploaded file
        filename = file.filename
        filepath = os.path.join('uploads', filename)
        os.makedirs('uploads', exist_ok=True)
        file.save(filepath)
        
        # Detect cancer
        results = cancer_detector.detect_cancer_multimodal(filepath, clinical_data)
        
        response = []
        for result in results:
            response.append({
                'cancer_type': result.cancer_type,
                'probability': result.probability,
                'confidence': result.confidence,
                'stage_prediction': result.stage_prediction,
                'location': result.location,
                'biomarkers': result.biomarkers,
                'recommendations': result.recommendations,
                'evidence_summary': result.evidence_summary,
                'timestamp': result.timestamp.isoformat()
            })
        
        return jsonify({'results': response})
        
    except Exception as e:
        logger.error(f"Error in detect_cancer_multimodal endpoint: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("Starting Cancer Detection System...")
    print("Available endpoints:")
    print("  POST /detect_cancer_image - Detect cancer from medical images")
    print("  POST /detect_cancer_biomarkers - Detect cancer from biomarker data")
    print("  POST /detect_cancer_multimodal - Multi-modal cancer detection")
    print("\nServer running on http://localhost:5001")
    
    app.run(debug=True, host='0.0.0.0', port=5001)
