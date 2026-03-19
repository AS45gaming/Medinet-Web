"""
Advanced Predictive Modeling System
Implements risk prediction, time-series forecasting, and trend analysis
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Optional, Any, Tuple
from datetime import datetime, timedelta
from dataclasses import dataclass
import json
import logging
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import warnings
warnings.filterwarnings('ignore')

logger = logging.getLogger(__name__)

@dataclass
class RiskPrediction:
    """Risk prediction result"""
    condition: str
    risk_score: float
    risk_level: str
    confidence: float
    contributing_factors: List[str]
    timeframe: str

@dataclass
class HealthForecast:
    """Health trend forecast"""
    metric: str
    current_value: float
    predicted_values: List[float]
    trend_direction: str
    confidence_interval: Tuple[float, float]
    time_horizon: str

class RiskModelTrainer:
    """Train and manage risk prediction models"""
    
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.feature_importance = {}
        self._initialize_models()
    
    def _initialize_models(self):
        """Initialize prediction models for different conditions"""
        conditions = [
            'cardiovascular_disease',
            'diabetes_type2',
            'stroke',
            'hypertension',
            'asthma_exacerbation',
            'depression_relapse',
            'covid_severity'
        ]
        
        for condition in conditions:
            self.models[condition] = RandomForestClassifier(
                n_estimators=100,
                max_depth=10,
                random_state=42
            )
            self.scalers[condition] = StandardScaler()
        
        logger.info(f"✅ Initialized {len(self.models)} risk prediction models")
    
    def train_cardiovascular_model(self, training_data: List[Dict]) -> bool:
        """Train cardiovascular disease risk model (Framingham-inspired)"""
        try:
            # Extract features and labels
            features = []
            labels = []
            
            for patient in training_data:
                feature_vector = [
                    patient.get('age', 0) / 100,  # Normalized age
                    1 if patient.get('gender') == 'male' else 0,  # Gender
                    patient.get('systolic_bp', 120) / 200,  # Normalized BP
                    patient.get('cholesterol', 200) / 300,  # Normalized cholesterol
                    1 if patient.get('smoking') else 0,
                    1 if patient.get('diabetes') else 0,
                    patient.get('bmi', 25) / 40,  # Normalized BMI
                    1 if patient.get('family_history_cd') else 0
                ]
                features.append(feature_vector)
                labels.append(patient.get('cardiovascular_disease', 0))
            
            if len(features) < 50:
                logger.warning("⚠️ Insufficient training data for cardiovascular model")
                return False
            
            # Train model
            X = np.array(features)
            y = np.array(labels)
            
            X_scaled = self.scalers['cardiovascular_disease'].fit_transform(X)
            self.models['cardiovascular_disease'].fit(X_scaled, y)
            
            # Store feature importance
            feature_names = ['age', 'gender', 'systolic_bp', 'cholesterol', 
                           'smoking', 'diabetes', 'bmi', 'family_history']
            importance = self.models['cardiovascular_disease'].feature_importances_
            self.feature_importance['cardiovascular_disease'] = dict(zip(feature_names, importance))
            
            logger.info("✅ Trained cardiovascular disease risk model")
            return True
            
        except Exception as e:
            logger.error(f"❌ Error training cardiovascular model: {e}")
            return False
    
    def train_diabetes_model(self, training_data: List[Dict]) -> bool:
        """Train type 2 diabetes risk model"""
        try:
            features = []
            labels = []
            
            for patient in training_data:
                feature_vector = [
                    patient.get('age', 0) / 100,
                    patient.get('bmi', 25) / 40,
                    patient.get('fasting_glucose', 100) / 200,
                    1 if patient.get('family_history_diabetes') else 0,
                    1 if patient.get('sedentary_lifestyle') else 0,
                    1 if patient.get('high_blood_pressure') else 0,
                    1 if patient.get('gestational_diabetes') else 0,
                    patient.get('hba1c', 5.5) / 10
                ]
                features.append(feature_vector)
                labels.append(patient.get('diabetes_type2', 0))
            
            if len(features) < 50:
                return False
            
            X = np.array(features)
            y = np.array(labels)
            
            X_scaled = self.scalers['diabetes_type2'].fit_transform(X)
            self.models['diabetes_type2'].fit(X_scaled, y)
            
            feature_names = ['age', 'bmi', 'fasting_glucose', 'family_history',
                           'sedentary', 'high_bp', 'gestational', 'hba1c']
            importance = self.models['diabetes_type2'].feature_importances_
            self.feature_importance['diabetes_type2'] = dict(zip(feature_names, importance))
            
            logger.info("✅ Trained type 2 diabetes risk model")
            return True
            
        except Exception as e:
            logger.error(f"❌ Error training diabetes model: {e}")
            return False

class PredictiveModel:
    """Main predictive modeling system"""
    
    def __init__(self):
        self.trainer = RiskModelTrainer()
        self.time_series_models = {}
        self.risk_thresholds = {
            'low': 0.2,
            'moderate': 0.5,
            'high': 0.7,
            'very_high': 0.85
        }
        logger.info("✅ Predictive Model system initialized")
    
    def predict_health_risks(self, patient_data: Dict, time_horizon: str = '1year') -> List[RiskPrediction]:
        """Predict multiple health risks"""
        predictions = []
        
        # Cardiovascular risk
        cv_risk = self._predict_cardiovascular_risk(patient_data)
        if cv_risk:
            predictions.append(cv_risk)
        
        # Diabetes risk
        diabetes_risk = self._predict_diabetes_risk(patient_data)
        if diabetes_risk:
            predictions.append(diabetes_risk)
        
        # Stroke risk
        stroke_risk = self._predict_stroke_risk(patient_data)
        if stroke_risk:
            predictions.append(stroke_risk)
        
        # Mental health risk
        mental_risk = self._predict_mental_health_risk(patient_data)
        if mental_risk:
            predictions.append(mental_risk)
        
        return sorted(predictions, key=lambda x: x.risk_score, reverse=True)
    
    def _predict_cardiovascular_risk(self, patient_data: Dict) -> Optional[RiskPrediction]:
        """Predict cardiovascular disease risk"""
        try:
            # Simplified Framingham risk score calculation
            age = patient_data.get('age', 50)
            gender = patient_data.get('gender', 'male')
            systolic_bp = patient_data.get('systolic_bp', 120)
            cholesterol = patient_data.get('cholesterol', 200)
            smoking = patient_data.get('smoking', False)
            diabetes = patient_data.get('diabetes', False)
            bmi = patient_data.get('bmi', 25)
            
            # Risk calculation
            risk_score = 0.0
            
            # Age factor
            if age >= 65:
                risk_score += 0.3
            elif age >= 55:
                risk_score += 0.2
            elif age >= 45:
                risk_score += 0.1
            
            # Gender factor
            if gender == 'male':
                risk_score += 0.1
            
            # Blood pressure factor
            if systolic_bp >= 160:
                risk_score += 0.25
            elif systolic_bp >= 140:
                risk_score += 0.15
            elif systolic_bp >= 130:
                risk_score += 0.1
            
            # Cholesterol factor
            if cholesterol >= 240:
                risk_score += 0.2
            elif cholesterol >= 200:
                risk_score += 0.1
            
            # Lifestyle factors
            if smoking:
                risk_score += 0.2
            if diabetes:
                risk_score += 0.15
            if bmi >= 30:
                risk_score += 0.1
            
            # Cap at 1.0
            risk_score = min(risk_score, 1.0)
            
            contributing_factors = []
            if age >= 55:
                contributing_factors.append("Age over 55")
            if systolic_bp >= 130:
                contributing_factors.append("Elevated blood pressure")
            if cholesterol >= 200:
                contributing_factors.append("High cholesterol")
            if smoking:
                contributing_factors.append("Smoking")
            if diabetes:
                contributing_factors.append("Diabetes")
            if bmi >= 30:
                contributing_factors.append("Obesity")
            
            risk_level = self._get_risk_level(risk_score)
            
            return RiskPrediction(
                condition="Cardiovascular Disease",
                risk_score=risk_score,
                risk_level=risk_level,
                confidence=0.75,
                contributing_factors=contributing_factors,
                timeframe="10 years"
            )
            
        except Exception as e:
            logger.error(f"❌ Error predicting cardiovascular risk: {e}")
            return None
    
    def _predict_diabetes_risk(self, patient_data: Dict) -> Optional[RiskPrediction]:
        """Predict type 2 diabetes risk"""
        try:
            age = patient_data.get('age', 50)
            bmi = patient_data.get('bmi', 25)
            family_history = patient_data.get('family_history_diabetes', False)
            sedentary = patient_data.get('sedentary_lifestyle', True)
            high_bp = patient_data.get('high_blood_pressure', False)
            gestational = patient_data.get('gestational_diabetes', False)
            hba1c = patient_data.get('hba1c', 5.5)
            
            risk_score = 0.0
            
            # Age factor
            if age >= 65:
                risk_score += 0.2
            elif age >= 45:
                risk_score += 0.1
            
            # BMI factor
            if bmi >= 35:
                risk_score += 0.3
            elif bmi >= 30:
                risk_score += 0.2
            elif bmi >= 25:
                risk_score += 0.1
            
            # Family history
            if family_history:
                risk_score += 0.2
            
            # Lifestyle
            if sedentary:
                risk_score += 0.1
            if high_bp:
                risk_score += 0.1
            
            # Gender-specific
            if gestational:
                risk_score += 0.15
            
            # HbA1c
            if hba1c >= 6.5:
                risk_score += 0.3
            elif hba1c >= 5.7:
                risk_score += 0.15
            
            risk_score = min(risk_score, 1.0)
            
            contributing_factors = []
            if bmi >= 25:
                contributing_factors.append("Overweight/Obese")
            if family_history:
                contributing_factors.append("Family history")
            if age >= 45:
                contributing_factors.append("Age over 45")
            if hba1c >= 5.7:
                contributing_factors.append("Elevated HbA1c")
            if sedentary:
                contributing_factors.append("Sedentary lifestyle")
            
            risk_level = self._get_risk_level(risk_score)
            
            return RiskPrediction(
                condition="Type 2 Diabetes",
                risk_score=risk_score,
                risk_level=risk_level,
                confidence=0.70,
                contributing_factors=contributing_factors,
                timeframe="5 years"
            )
            
        except Exception as e:
            logger.error(f"❌ Error predicting diabetes risk: {e}")
            return None
    
    def _predict_stroke_risk(self, patient_data: Dict) -> Optional[RiskPrediction]:
        """Predict stroke risk"""
        try:
            age = patient_data.get('age', 50)
            hypertension = patient_data.get('hypertension', False)
            atrial_fibrillation = patient_data.get('atrial_fibrillation', False)
            smoking = patient_data.get('smoking', False)
            diabetes = patient_data.get('diabetes', False)
            
            risk_score = 0.0
            
            # Age is strongest factor
            if age >= 75:
                risk_score += 0.3
            elif age >= 65:
                risk_score += 0.2
            elif age >= 55:
                risk_score += 0.1
            
            # Medical conditions
            if hypertension:
                risk_score += 0.25
            if atrial_fibrillation:
                risk_score += 0.3
            if diabetes:
                risk_score += 0.15
            if smoking:
                risk_score += 0.2
            
            risk_score = min(risk_score, 1.0)
            
            contributing_factors = []
            if age >= 55:
                contributing_factors.append("Age over 55")
            if hypertension:
                contributing_factors.append("Hypertension")
            if atrial_fibrillation:
                contributing_factors.append("Atrial fibrillation")
            if smoking:
                contributing_factors.append("Smoking")
            if diabetes:
                contributing_factors.append("Diabetes")
            
            risk_level = self._get_risk_level(risk_score)
            
            return RiskPrediction(
                condition="Stroke",
                risk_score=risk_score,
                risk_level=risk_level,
                confidence=0.72,
                contributing_factors=contributing_factors,
                timeframe="5 years"
            )
            
        except Exception as e:
            logger.error(f"❌ Error predicting stroke risk: {e}")
            return None
    
    def _predict_mental_health_risk(self, patient_data: Dict) -> Optional[RiskPrediction]:
        """Predict mental health relapse risk"""
        try:
            stress_level = patient_data.get('stress_level', 5)  # 1-10 scale
            sleep_quality = patient_data.get('sleep_quality', 5)  # 1-10 scale
            social_support = patient_data.get('social_support', 5)  # 1-10 scale
            past_depression = patient_data.get('past_depression', False)
            substance_use = patient_data.get('substance_use', False)
            
            risk_score = 0.0
            
            # Stress (inverse - high stress = high risk)
            if stress_level >= 8:
                risk_score += 0.3
            elif stress_level >= 6:
                risk_score += 0.2
            elif stress_level >= 4:
                risk_score += 0.1
            
            # Sleep (inverse - poor sleep = high risk)
            if sleep_quality <= 3:
                risk_score += 0.25
            elif sleep_quality <= 5:
                risk_score += 0.15
            
            # Social support (inverse - low support = high risk)
            if social_support <= 3:
                risk_score += 0.2
            elif social_support <= 5:
                risk_score += 0.1
            
            # History and behaviors
            if past_depression:
                risk_score += 0.2
            if substance_use:
                risk_score += 0.15
            
            risk_score = min(risk_score, 1.0)
            
            contributing_factors = []
            if stress_level >= 6:
                contributing_factors.append("High stress level")
            if sleep_quality <= 5:
                contributing_factors.append("Poor sleep quality")
            if social_support <= 5:
                contributing_factors.append("Limited social support")
            if past_depression:
                contributing_factors.append("History of depression")
            if substance_use:
                contributing_factors.append("Substance use")
            
            risk_level = self._get_risk_level(risk_score)
            
            return RiskPrediction(
                condition="Depression Relapse",
                risk_score=risk_score,
                risk_level=risk_level,
                confidence=0.65,
                contributing_factors=contributing_factors,
                timeframe="6 months"
            )
            
        except Exception as e:
            logger.error(f"❌ Error predicting mental health risk: {e}")
            return None
    
    def forecast_health_trends(self, historical_data: List[Dict], metric: str, 
                              days_ahead: int = 30) -> Optional[HealthForecast]:
        """Forecast health trends using simple time series analysis"""
        try:
            if len(historical_data) < 5:
                return None
            
            # Extract metric values
            values = []
            dates = []
            
            for data_point in historical_data:
                if metric in data_point:
                    values.append(data_point[metric])
                    dates.append(datetime.fromisoformat(data_point.get('date', datetime.now().isoformat())))
            
            if len(values) < 5:
                return None
            
            # Simple linear trend prediction
            values = np.array(values)
            x = np.arange(len(values))
            
            # Fit linear trend
            coeffs = np.polyfit(x, values, 1)
            trend_slope = coeffs[0]
            
            # Predict future values
            future_x = np.arange(len(values), len(values) + days_ahead)
            predicted_values = np.polyval(coeffs, future_x)
            
            # Calculate confidence interval (simplified)
            residuals = values - np.polyval(coeffs, x)
            std_error = np.std(residuals)
            confidence_interval = (predicted_values[-1] - 1.96*std_error, 
                                 predicted_values[-1] + 1.96*std_error)
            
            # Determine trend direction
            if trend_slope > 0.01:
                trend_direction = "increasing"
            elif trend_slope < -0.01:
                trend_direction = "decreasing"
            else:
                trend_direction = "stable"
            
            current_value = values[-1] if len(values) > 0 else 0
            
            return HealthForecast(
                metric=metric,
                current_value=current_value,
                predicted_values=predicted_values.tolist(),
                trend_direction=trend_direction,
                confidence_interval=confidence_interval,
                time_horizon=f"{days_ahead} days"
            )
            
        except Exception as e:
            logger.error(f"❌ Error forecasting health trends: {e}")
            return None
    
    def _get_risk_level(self, risk_score: float) -> str:
        """Convert risk score to risk level"""
        if risk_score >= self.risk_thresholds['very_high']:
            return "very_high"
        elif risk_score >= self.risk_thresholds['high']:
            return "high"
        elif risk_score >= self.risk_thresholds['moderate']:
            return "moderate"
        else:
            return "low"
    
    def generate_risk_report(self, predictions: List[RiskPrediction]) -> str:
        """Generate comprehensive risk report"""
        if not predictions:
            return "No risk predictions available."
        
        report_lines = ["🔮 **Health Risk Prediction Report**\n"]
        
        for prediction in predictions:
            risk_emoji = {
                'low': '🟢',
                'moderate': '🟡',
                'high': '🟠',
                'very_high': '🔴'
            }.get(prediction.risk_level, '⚪')
            
            report_lines.append(f"{risk_emoji} **{prediction.condition}**")
            report_lines.append(f"   Risk Score: {prediction.risk_score:.2f} ({prediction.risk_level.replace('_', ' ').title()})")
            report_lines.append(f"   Timeframe: {prediction.timeframe}")
            report_lines.append(f"   Confidence: {prediction.confidence:.2f}")
            
            if prediction.contributing_factors:
                report_lines.append("   Key Factors:")
                for factor in prediction.contributing_factors:
                    report_lines.append(f"   • {factor}")
            
            report_lines.append("")
        
        # Add overall recommendations
        high_risk_conditions = [p for p in predictions if p.risk_level in ['high', 'very_high']]
        if high_risk_conditions:
            report_lines.append("⚠️ **Priority Recommendations:**")
            report_lines.append("• Consult with a healthcare provider soon")
            report_lines.append("• Focus on modifiable risk factors")
            report_lines.append("• Consider regular monitoring")
            report_lines.append("• Implement lifestyle changes")
        else:
            report_lines.append("✅ **General Recommendations:**")
            report_lines.append("• Maintain healthy lifestyle")
            report_lines.append("• Regular health checkups")
            report_lines.append("• Monitor any changes in health")
        
        return "\n".join(report_lines)
