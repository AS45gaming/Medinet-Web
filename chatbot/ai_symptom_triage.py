"""
AI Symptom Triage System - Advanced Medical Triage Engine
Provides structured symptom analysis and urgency classification
"""

import re
from typing import Dict, List, Tuple, Optional
from datetime import datetime, timedelta
import json

class SymptomTriageSystem:
    """Advanced symptom triage and classification system"""
    
    def __init__(self):
        # Emergency symptoms requiring immediate attention
        self.EMERGENCY_SYMPTOMS = {
            'chest_pain': ['chest pain', 'chest tightness', 'chest pressure', 'heart pain'],
            'breathing_difficulty': ['difficulty breathing', 'shortness of breath', 'can\'t breathe', 'wheezing'],
            'stroke_symptoms': ['face drooping', 'arm weakness', 'speech difficulty', 'slurred speech', 'numbness face'],
            'heavy_bleeding': ['heavy bleeding', 'severe bleeding', 'can\'t stop bleeding', 'blood loss'],
            'seizures': ['seizure', 'convulsion', 'fit', 'shaking uncontrollably'],
            'loss_consciousness': ['unconscious', 'fainted', 'passed out', 'loss of consciousness'],
            'severe_abdominal_pain': ['severe stomach pain', 'extreme abdominal pain', 'worst pain ever'],
            'suicidal_thoughts': ['suicidal', 'want to die', 'kill myself', 'end my life']
        }
        
        # Symptom severity indicators
        self.SEVERITY_KEYWORDS = {
            'severe': ['severe', 'extreme', 'worst', 'unbearable', 'terrible', 'intense'],
            'moderate': ['moderate', 'significant', 'bothersome', 'uncomfortable', 'painful'],
            'mild': ['mild', 'slight', 'minor', 'light', 'occasional']
        }
        
        # Duration classifications
        self.DURATION_PATTERNS = {
            'acute': ['hours', 'day', 'yesterday', 'today', 'suddenly'],
            'subacute': ['days', 'week', 'weeks'],
            'chronic': ['months', 'year', 'years', 'long time', 'ongoing']
        }
        
        # Common symptom categories
        self.SYMPTOM_CATEGORIES = {
            'respiratory': ['cough', 'breathing', 'wheezing', 'shortness of breath', 'chest congestion'],
            'gastrointestinal': ['nausea', 'vomiting', 'diarrhea', 'constipation', 'stomach pain', 'abdominal'],
            'neurological': ['headache', 'dizziness', 'numbness', 'tingling', 'weakness', 'confusion'],
            'cardiovascular': ['chest pain', 'heart', 'palpitations', 'blood pressure'],
            'dermatological': ['rash', 'itching', 'skin', 'bumps', 'redness', 'swelling'],
            'febrile': ['fever', 'chills', 'sweating', 'hot flashes'],
            'musculoskeletal': ['pain', 'ache', 'stiffness', 'muscle', 'joint'],
            'psychological': ['anxiety', 'depression', 'stress', 'mood', 'sleep']
        }
        
        # Common conditions database
        self.COMMON_CONDITIONS = {
            'viral_flu': {
                'symptoms': ['fever', 'headache', 'body pain', 'sore throat', 'cough', 'fatigue'],
                'keywords': ['flu', 'influenza', 'viral'],
                'urgency': 'moderate'
            },
            'covid_like': {
                'symptoms': ['fever', 'cough', 'breathing difficulty', 'loss of taste', 'loss of smell'],
                'keywords': ['covid', 'coronavirus', 'pandemic'],
                'urgency': 'high'
            },
            'common_cold': {
                'symptoms': ['runny nose', 'sore throat', 'cough', 'sneezing', 'mild headache'],
                'keywords': ['cold', 'runny nose'],
                'urgency': 'low'
            },
            'migraine': {
                'symptoms': ['severe headache', 'nausea', 'light sensitivity', 'sound sensitivity'],
                'keywords': ['migraine', 'headache'],
                'urgency': 'moderate'
            },
            'urinary_infection': {
                'symptoms': ['burning urination', 'frequent urination', 'pelvic pain'],
                'keywords': ['uti', 'urinary', 'bladder'],
                'urgency': 'moderate'
            }
        }

    def extract_symptoms(self, text: str) -> Dict:
        """Extract structured symptom information from user input"""
        text_lower = text.lower()
        
        # Check for emergency symptoms first
        emergency_detected = self._check_emergency_symptoms(text_lower)
        if emergency_detected:
            return {
                'urgency_level': 'emergency',
                'emergency_type': emergency_detected,
                'requires_immediate_attention': True,
                'symptoms': [],
                'severity': 'severe',
                'duration': 'unknown'
            }
        
        # Extract symptoms
        extracted_symptoms = []
        for category, symptoms in self.SYMPTOM_CATEGORIES.items():
            for symptom in symptoms:
                if symptom in text_lower:
                    extracted_symptoms.append({
                        'symptom': symptom,
                        'category': category,
                        'context': self._extract_symptom_context(text_lower, symptom)
                    })
        
        # Determine severity
        severity = self._determine_severity(text_lower)
        
        # Determine duration
        duration = self._determine_duration(text_lower)
        
        # Extract age and gender if mentioned
        age = self._extract_age(text)
        gender = self._extract_gender(text)
        
        # Extract pre-existing conditions
        pre_existing = self._extract_pre_existing_conditions(text_lower)
        
        return {
            'urgency_level': self._calculate_urgency(extracted_symptoms, severity, duration),
            'symptoms': extracted_symptoms,
            'severity': severity,
            'duration': duration,
            'age': age,
            'gender': gender,
            'pre_existing_conditions': pre_existing,
            'requires_immediate_attention': False
        }

    def predict_conditions(self, symptoms_data: Dict) -> List[Dict]:
        """Predict possible conditions based on symptoms"""
        if symptoms_data.get('requires_immediate_attention'):
            return []
        
        symptom_list = [s['symptom'] for s in symptoms_data.get('symptoms', [])]
        possible_conditions = []
        
        # Match against common conditions
        for condition_name, condition_data in self.COMMON_CONDITIONS.items():
            match_score = self._calculate_condition_match(symptom_list, condition_data['symptoms'])
            
            if match_score > 0.3:  # 30% match threshold
                possible_conditions.append({
                    'condition': condition_name.replace('_', ' ').title(),
                    'confidence': match_score,
                    'urgency': condition_data['urgency'],
                    'matching_symptoms': self._get_matching_symptoms(symptom_list, condition_data['symptoms'])
                })
        
        # Sort by confidence
        possible_conditions.sort(key=lambda x: x['confidence'], reverse=True)
        
        return possible_conditions[:5]  # Return top 5 conditions

    def generate_triage_response(self, symptoms_data: Dict, conditions: List[Dict]) -> str:
        """Generate triage response with appropriate urgency and guidance"""
        
        if symptoms_data.get('requires_immediate_attention'):
            emergency_type = symptoms_data.get('emergency_type', 'unknown')
            return self._generate_emergency_response(emergency_type)
        
        urgency_level = symptoms_data.get('urgency_level', 'moderate')
        
        # Generate urgency indicator
        urgency_emoji = {
            'low': '🟢',
            'moderate': '🟡', 
            'high': '🟠',
            'emergency': '🔴'
        }.get(urgency_level, '🟡')
        
        response_parts = [f"{urgency_emoji} **Urgency Level: {urgency_level.title()}**\n"]
        
        # Add conditions if any
        if conditions:
            response_parts.append("\n**Possible Conditions:**")
            for i, condition in enumerate(conditions[:3], 1):
                confidence_desc = self._get_confidence_description(condition['confidence'])
                response_parts.append(f"{i}. {condition['condition']} ({confidence_desc})")
        
        # Add next steps based on urgency
        response_parts.append(f"\n**Recommended Next Steps:**")
        
        if urgency_level == 'low':
            response_parts.extend([
                "• Self-care measures may be appropriate",
                "• Monitor symptoms for 2-3 days",
                "• Rest and stay hydrated",
                "• Contact doctor if symptoms worsen"
            ])
        elif urgency_level == 'moderate':
            response_parts.extend([
                "• Schedule a doctor appointment soon",
                "• Monitor symptoms closely",
                "• Consider telemedicine consultation",
                "• Seek immediate care if symptoms worsen"
            ])
        elif urgency_level == 'high':
            response_parts.extend([
                "• See a doctor within 24 hours",
                "• Consider urgent care or emergency department",
                "• Do not delay medical attention",
                "• Have someone accompany you if possible"
            ])
        
        # Add mandatory disclaimer
        response_parts.append(f"\n⚠️ **{self.MEDICAL_DISCLAIMER}**")
        
        return "\n".join(response_parts)

    def _check_emergency_symptoms(self, text: str) -> Optional[str]:
        """Check for emergency symptoms requiring immediate attention"""
        for emergency_type, keywords in self.EMERGENCY_SYMPTOMS.items():
            for keyword in keywords:
                if keyword in text:
                    return emergency_type
        return None

    def _determine_severity(self, text: str) -> str:
        """Determine symptom severity from text"""
        for severity, keywords in self.SEVERITY_KEYWORDS.items():
            for keyword in keywords:
                if keyword in text:
                    return severity
        return 'moderate'  # Default

    def _determine_duration(self, text: str) -> str:
        """Determine symptom duration from text"""
        for duration, patterns in self.DURATION_PATTERNS.items():
            for pattern in patterns:
                if pattern in text:
                    return duration
        return 'unknown'

    def _extract_age(self, text: str) -> Optional[int]:
        """Extract age from text"""
        age_patterns = [
            r'(\d+)\s*years?\s*old',
            r'age\s*(\d+)',
            r'(\d+)\s*year\s*age'
        ]
        
        for pattern in age_patterns:
            match = re.search(pattern, text.lower())
            if match:
                return int(match.group(1))
        return None

    def _extract_gender(self, text: str) -> Optional[str]:
        """Extract gender from text"""
        if any(word in text.lower() for word in ['male', 'man', 'men']):
            return 'male'
        elif any(word in text.lower() for word in ['female', 'woman', 'women']):
            return 'female'
        return None

    def _extract_pre_existing_conditions(self, text: str) -> List[str]:
        """Extract pre-existing conditions from text"""
        common_conditions = [
            'diabetes', 'hypertension', 'asthma', 'heart disease', 'kidney disease',
            'liver disease', 'cancer', 'hiv', 'arthritis', 'depression', 'anxiety'
        ]
        
        found_conditions = []
        for condition in common_conditions:
            if condition in text:
                found_conditions.append(condition)
        
        return found_conditions

    def _extract_symptom_context(self, text: str, symptom: str) -> str:
        """Extract context around a symptom"""
        words = text.split()
        symptom_index = -1
        
        for i, word in enumerate(words):
            if symptom in word:
                symptom_index = i
                break
        
        if symptom_index == -1:
            return ""
        
        # Get 2 words before and after the symptom
        start = max(0, symptom_index - 2)
        end = min(len(words), symptom_index + 3)
        
        context_words = words[start:end]
        return " ".join(context_words)

    def _calculate_urgency(self, symptoms: List, severity: str, duration: str) -> str:
        """Calculate overall urgency level"""
        if not symptoms:
            return 'low'
        
        # High severity symptoms increase urgency
        if severity == 'severe':
            return 'high'
        
        # Acute symptoms with moderate severity
        if duration == 'acute' and severity == 'moderate':
            return 'moderate'
        
        # Multiple symptoms increase urgency
        if len(symptoms) >= 3:
            return 'moderate'
        
        # Chronic mild symptoms are low urgency
        if duration == 'chronic' and severity == 'mild':
            return 'low'
        
        return 'moderate'  # Default

    def _calculate_condition_match(self, user_symptoms: List, condition_symptoms: List) -> float:
        """Calculate match score between user symptoms and condition"""
        if not user_symptoms or not condition_symptoms:
            return 0.0
        
        matching_symptoms = set(user_symptoms) & set(condition_symptoms)
        match_score = len(matching_symptoms) / len(condition_symptoms)
        
        return match_score

    def _get_matching_symptoms(self, user_symptoms: List, condition_symptoms: List) -> List[str]:
        """Get list of matching symptoms"""
        return list(set(user_symptoms) & set(condition_symptoms))

    def _get_confidence_description(self, confidence: float) -> str:
        """Get human-readable confidence description"""
        if confidence >= 0.7:
            return "likely"
        elif confidence >= 0.5:
            return "possible"
        else:
            return "less likely"

    def _generate_emergency_response(self, emergency_type: str) -> str:
        """Generate emergency response"""
        return f"""🔴 **MEDICAL EMERGENCY DETECTED**

This may be a medical emergency. Please call your local emergency number immediately.

**Emergency Signs Detected:** {emergency_type.replace('_', ' ').title()}

**IMMEDIATE ACTIONS:**
• Call emergency services (911, 112, or your local emergency number)
• Do not wait - seek immediate medical attention
• If possible, have someone stay with you
• Follow emergency operator instructions

⚠️ **{self.MEDICAL_DISCLAIMER}**"""

    MEDICAL_DISCLAIMER = "Please consult a healthcare professional for medical advice."
