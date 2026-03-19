"""
Emergency Detection & Crisis Management System
Critical emergency detection and immediate response system
"""

import re
from typing import Dict, List, Optional, Tuple
from enum import Enum
from dataclasses import dataclass

class EmergencyLevel(Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    CRITICAL = "critical"

class CrisisType(Enum):
    MEDICAL_EMERGENCY = "medical_emergency"
    MENTAL_HEALTH_CRISIS = "mental_health_crisis"
    SUICIDE_RISK = "suicide_risk"
    SEVERE_TRAUMA = "severe_trauma"

@dataclass
class EmergencyAlert:
    """Emergency alert with details and response actions"""
    emergency_type: str
    severity: EmergencyLevel
    detected_symptoms: List[str]
    immediate_actions: List[str]
    emergency_contacts: List[str]
    time_sensitive: bool
    requires_immediate_medical_attention: bool

class EmergencyDetectionSystem:
    """Advanced emergency detection and crisis management system"""
    
    def __init__(self):
        # Critical emergency symptoms requiring immediate action
        self.CRITICAL_EMERGENCIES = {
            'chest_pain': {
                'keywords': [
                    'chest pain', 'chest tightness', 'chest pressure', 'crushing chest pain',
                    'heart attack', 'heart pain', 'left arm pain', 'jaw pain', 'shortness of breath'
                ],
                'severity': EmergencyLevel.CRITICAL,
                'time_sensitive': True,
                'immediate_actions': [
                    'Call emergency services immediately (911, 112, or local emergency number)',
                    'Chew one aspirin if available and not allergic',
                    'Sit or lie down comfortably',
                    'Loosen tight clothing',
                    'Stay calm and wait for emergency services'
                ],
                'emergency_contacts': ['Emergency Services: 911/112']
            },
            
            'breathing_difficulty': {
                'keywords': [
                    'can\'t breathe', 'difficulty breathing', 'shortness of breath', 'wheezing',
                    'gasping for air', 'choking', 'suffocating', 'can\'t get enough air'
                ],
                'severity': EmergencyLevel.CRITICAL,
                'time_sensitive': True,
                'immediate_actions': [
                    'Call emergency services immediately',
                    'Sit upright to help breathing',
                    'Loosen tight clothing',
                    'Use prescribed inhaler if available',
                    'Stay calm and wait for help'
                ],
                'emergency_contacts': ['Emergency Services: 911/112']
            },
            
            'stroke_symptoms': {
                'keywords': [
                    'face drooping', 'face numbness', 'arm weakness', 'leg weakness',
                    'slurred speech', 'difficulty speaking', 'confusion', 'vision problems',
                    'sudden headache', 'loss of balance', 'dizziness'
                ],
                'severity': EmergencyLevel.CRITICAL,
                'time_sensitive': True,
                'immediate_actions': [
                    'Call emergency services immediately (Time is brain - every minute counts)',
                    'Note the time symptoms started',
                    'Do not give food or drink',
                    'Keep the person comfortable and lying on their side',
                    'Do not give aspirin'
                ],
                'emergency_contacts': ['Emergency Services: 911/112']
            },
            
            'heavy_bleeding': {
                'keywords': [
                    'heavy bleeding', 'severe bleeding', 'can\'t stop bleeding', 'blood loss',
                    'gushing blood', 'major wound', 'arterial bleeding', 'hemorrhage'
                ],
                'severity': EmergencyLevel.CRITICAL,
                'time_sensitive': True,
                'immediate_actions': [
                    'Call emergency services immediately',
                    'Apply direct pressure to the wound',
                    'Elevate the injured area if possible',
                    'Apply a clean bandage',
                    'Stay with the person and keep them calm'
                ],
                'emergency_contacts': ['Emergency Services: 911/112']
            },
            
            'seizures': {
                'keywords': [
                    'seizure', 'convulsion', 'fit', 'shaking uncontrollably', 'uncontrollable shaking',
                    'loss of consciousness', 'jerking movements', 'epilepsy'
                ],
                'severity': EmergencyLevel.HIGH,
                'time_sensitive': True,
                'immediate_actions': [
                    'Call emergency services if seizure lasts more than 5 minutes',
                    'Protect the person from injury (move objects away)',
                    'Place something soft under their head',
                    'Do not restrain the person',
                    'Time the seizure',
                    'Turn them on their side after the seizure'
                ],
                'emergency_contacts': ['Emergency Services: 911/112']
            },
            
            'loss_consciousness': {
                'keywords': [
                    'unconscious', 'fainted', 'passed out', 'loss of consciousness',
                    'not responding', 'collapsed', 'blackout'
                ],
                'severity': EmergencyLevel.CRITICAL,
                'time_sensitive': True,
                'immediate_actions': [
                    'Call emergency services immediately',
                    'Check for breathing and pulse',
                    'Start CPR if trained and no breathing',
                    'Place in recovery position if breathing',
                    'Do not leave the person alone'
                ],
                'emergency_contacts': ['Emergency Services: 911/112']
            },
            
            'severe_abdominal_pain': {
                'keywords': [
                    'severe stomach pain', 'extreme abdominal pain', 'worst pain ever',
                    'rupture', 'perforation', 'appendicitis', 'abdominal emergency'
                ],
                'severity': EmergencyLevel.HIGH,
                'time_sensitive': True,
                'immediate_actions': [
                    'Call emergency services or go to emergency room',
                    'Do not eat or drink anything',
                    'Do not take pain medication',
                    'Stay in a comfortable position',
                    'Monitor for fever or vomiting'
                ],
                'emergency_contacts': ['Emergency Services: 911/112']
            }
        }
        
        # Mental health crisis indicators
        self.MENTAL_HEALTH_CRISIS = {
            'suicidal': {
                'keywords': [
                    'suicidal', 'want to die', 'kill myself', 'end my life', 'suicide',
                    'better off dead', 'no reason to live', 'want to disappear'
                ],
                'severity': EmergencyLevel.CRITICAL,
                'crisis_type': CrisisType.SUICIDE_RISK,
                'immediate_actions': [
                    'Call emergency services immediately',
                    'Call suicide prevention hotline',
                    'Do not leave the person alone',
                    'Remove any means of self-harm',
                    'Listen without judgment',
                    'Stay with them until help arrives'
                ],
                'emergency_contacts': [
                    'National Suicide Prevention Lifeline: 988 (US)',
                    'Crisis Text Line: Text HOME to 741741',
                    'Emergency Services: 911/112'
                ]
            },
            
            'self_harm': {
                'keywords': [
                    'self harm', 'cutting', 'hurting myself', 'self injury',
                    'want to cut', 'self mutilation', 'self abuse'
                ],
                'severity': EmergencyLevel.CRITICAL,
                'crisis_type': CrisisType.MENTAL_HEALTH_CRISIS,
                'immediate_actions': [
                    'Call emergency services or crisis line',
                    'Do not leave the person alone',
                    'Remove any objects that could be used for self-harm',
                    'Listen supportively',
                    'Encourage professional help'
                ],
                'emergency_contacts': [
                    'National Suicide Prevention Lifeline: 988 (US)',
                    'Crisis Text Line: Text HOME to 741741',
                    'Emergency Services: 911/112'
                ]
            },
            
            'severe_psychosis': {
                'keywords': [
                    'hearing voices', 'seeing things', 'paranoia', 'delusions',
                    'losing touch with reality', 'psychotic break', 'schizophrenia crisis'
                ],
                'severity': EmergencyLevel.HIGH,
                'crisis_type': CrisisType.MENTAL_HEALTH_CRISIS,
                'immediate_actions': [
                    'Call emergency services or mobile crisis team',
                    'Stay calm and speak clearly',
                    'Do not argue with delusions',
                    'Ensure safety for everyone',
                    'Remove potential weapons'
                ],
                'emergency_contacts': [
                    'Emergency Services: 911/112',
                    'Local Mental Health Crisis Team',
                    'National Alliance on Mental Illness: 1-800-950-NAMI'
                ]
            }
        }
        
        # Regional emergency contacts
        self.REGIONAL_CONTACTS = {
            'US': {
                'emergency': '911',
                'suicide_prevention': '988',
                'poison_control': '1-800-222-1222'
            },
            'UK': {
                'emergency': '112 or 999',
                'suicide_prevention': '116 123',
                'poison_control': '111'
            },
            'India': {
                'emergency': '112',
                'suicide_prevention': '9152987821',
                'poison_control': '1800-11-2355'
            },
            'Canada': {
                'emergency': '911',
                'suicide_prevention': '988',
                'poison_control': '1-800-567-8911'
            }
        }

    def detect_emergency(self, text: str, user_location: Optional[str] = None) -> Optional[EmergencyAlert]:
        """Detect emergency conditions from user input"""
        text_lower = text.lower()
        
        # Check for medical emergencies first
        for emergency_type, emergency_data in self.CRITICAL_EMERGENCIES.items():
            for keyword in emergency_data['keywords']:
                if keyword in text_lower:
                    return self._create_emergency_alert(
                        emergency_type,
                        emergency_data,
                        CrisisType.MEDICAL_EMERGENCY,
                        [keyword]
                    )
        
        # Check for mental health crises
        for crisis_type, crisis_data in self.MENTAL_HEALTH_CRISIS.items():
            for keyword in crisis_data['keywords']:
                if keyword in text_lower:
                    return self._create_emergency_alert(
                        crisis_type,
                        crisis_data,
                        crisis_data['crisis_type'],
                        [keyword]
                    )
        
        return None

    def assess_emergency_severity(self, symptoms: List[str], context: Dict) -> EmergencyLevel:
        """Assess overall emergency severity based on symptoms and context"""
        severity_scores = []
        
        for symptom in symptoms:
            # Check against critical emergencies
            for emergency_data in self.CRITICAL_EMERGENCIES.values():
                if any(keyword in symptom.lower() for keyword in emergency_data['keywords']):
                    severity_scores.append(3)  # Critical = 3
                    break
            
            # Check against mental health crises
            for crisis_data in self.MENTAL_HEALTH_CRISIS.values():
                if any(keyword in symptom.lower() for keyword in crisis_data['keywords']):
                    severity_scores.append(3)  # Critical = 3
                    break
        
        if not severity_scores:
            return EmergencyLevel.LOW
        
        avg_score = sum(severity_scores) / len(severity_scores)
        
        if avg_score >= 2.5:
            return EmergencyLevel.CRITICAL
        elif avg_score >= 1.5:
            return EmergencyLevel.HIGH
        elif avg_score >= 0.5:
            return EmergencyLevel.MODERATE
        else:
            return EmergencyLevel.LOW

    def generate_emergency_response(self, alert: EmergencyAlert, user_region: str = 'US') -> str:
        """Generate immediate emergency response"""
        response_parts = []
        
        # Emergency header
        if alert.severity == EmergencyLevel.CRITICAL:
            response_parts.append("🚨 **MEDICAL EMERGENCY DETECTED** 🚨")
        else:
            response_parts.append("⚠️ **URGENT MEDICAL ATTENTION REQUIRED** ⚠️")
        
        response_parts.append("")
        
        # Emergency type
        response_parts.append(f"**Emergency Type:** {alert.emergency_type.replace('_', ' ').title()}")
        response_parts.append("")
        
        # Immediate actions
        response_parts.append("**🚑 IMMEDIATE ACTIONS:**")
        for i, action in enumerate(alert.immediate_actions, 1):
            response_parts.append(f"{i}. {action}")
        
        response_parts.append("")
        
        # Emergency contacts
        response_parts.append("**📞 EMERGENCY CONTACTS:**")
        regional_contacts = self.REGIONAL_CONTACTS.get(user_region, self.REGIONAL_CONTACTS['US'])
        
        if alert.emergency_type in ['suicidal', 'self_harm']:
            response_parts.append(f"• Suicide Prevention Hotline: {regional_contacts['suicide_prevention']}")
            response_parts.append(f"• Crisis Text Line: Text HOME to 741741")
        
        response_parts.append(f"• Emergency Services: {regional_contacts['emergency']}")
        
        # Add additional contacts based on emergency type
        if alert.emergency_type == 'heavy_bleeding':
            response_parts.append(f"• Poison Control: {regional_contacts['poison_control']}")
        
        response_parts.append("")
        
        # Time sensitivity warning
        if alert.time_sensitive:
            response_parts.append("⏰ **TIME SENSITIVE - ACT IMMEDIATELY**")
            response_parts.append("Every minute counts in this emergency. Do not delay.")
            response_parts.append("")
        
        # Critical disclaimer
        response_parts.append("⚠️ **CRITICAL SAFETY NOTICE**")
        response_parts.append("This is an AI-detected emergency. Call emergency services immediately.")
        response_parts.append("Do not rely on this system for emergency medical care.")
        response_parts.append("")
        
        return "\n".join(response_parts)

    def generate_first_aid_guidance(self, condition: str) -> Optional[str]:
        """Generate first aid guidance for non-emergency conditions"""
        first_aid_guides = {
            'minor_burns': {
                'steps': [
                    'Cool the burn with cool (not cold) running water for 10-15 minutes',
                    'Remove any tight clothing or jewelry near the burn',
                    'Cover the burn with sterile, non-stick dressing',
                    'Take over-the-counter pain relievers if needed',
                    'Do not apply ice, butter, or ointments'
                ],
                'when_to_seek_help': [
                    'Burn is larger than palm of hand',
                    'Burn affects face, hands, feet, or genitals',
                    'Burn is deep or blistered',
                    'Person is very young or elderly'
                ]
            },
            'small_cuts': {
                'steps': [
                    'Wash hands thoroughly',
                    'Clean the wound with clean water',
                    'Apply gentle pressure to stop bleeding',
                    'Apply antibiotic ointment',
                    'Cover with clean bandage'
                ],
                'when_to_seek_help': [
                    'Bleeding doesn\'t stop after 10 minutes',
                    'Wound is deep or gaping',
                    'Signs of infection (redness, swelling, pus)',
                    'Foreign object in wound'
                ]
            },
            'nosebleed': {
                'steps': [
                    'Sit upright and lean forward',
                    'Pinch the soft part of nose for 10-15 minutes',
                    'Breathe through mouth',
                    'Apply cold compress to nose bridge',
                    'Avoid blowing nose for several hours'
                ],
                'when_to_seek_help': [
                    'Bleeding lasts more than 20 minutes',
                    'Bleeding is very heavy',
                    'Nosebleed follows head injury',
                    'Person feels dizzy or weak'
                ]
            },
            'fever': {
                'steps': [
                    'Rest and stay hydrated',
                    'Take lukewarm baths',
                    'Use light clothing',
                    'Take acetaminophen or ibuprofen',
                    'Monitor temperature regularly'
                ],
                'when_to_seek_help': [
                    'Temperature above 103°F (39.4°C)',
                    'Fever lasts more than 3 days',
                    'Stiff neck, confusion, or severe headache',
                    'Difficulty breathing or chest pain'
                ]
            }
        }
        
        condition_key = condition.lower().replace(' ', '_')
        if condition_key in first_aid_guides:
            guide = first_aid_guides[condition_key]
            
            response_parts = [
                f"🩹 **First Aid: {condition.title()}**",
                "",
                "**📋 Steps to Follow:**"
            ]
            
            for i, step in enumerate(guide['steps'], 1):
                response_parts.append(f"{i}. {step}")
            
            response_parts.extend([
                "",
                "**🏥 When to Seek Medical Help:**"
            ])
            
            for condition in guide['when_to_seek_help']:
                response_parts.append(f"• {condition}")
            
            response_parts.extend([
                "",
                "⚠️ **Note:** This is basic first aid guidance. Seek professional medical care if symptoms worsen or persist.",
                "",
                "**If this becomes severe or you\'re concerned, call emergency services immediately.**"
            ])
            
            return "\n".join(response_parts)
        
        return None

    def _create_emergency_alert(self, emergency_type: str, emergency_data: Dict, 
                              crisis_type: CrisisType, detected_keywords: List[str]) -> EmergencyAlert:
        """Create emergency alert object"""
        return EmergencyAlert(
            emergency_type=emergency_type,
            severity=emergency_data['severity'],
            detected_symptoms=detected_keywords,
            immediate_actions=emergency_data['immediate_actions'],
            emergency_contacts=emergency_data['emergency_contacts'],
            time_sensitive=emergency_data.get('time_sensitive', True),
            requires_immediate_medical_attention=True
        )

    def get_regional_contacts(self, region: str) -> Dict[str, str]:
        """Get emergency contacts for a specific region"""
        return self.REGIONAL_CONTACTS.get(region.upper(), self.REGIONAL_CONTACTS['US'])

    def validate_emergency_keywords(self, text: str) -> List[str]:
        """Validate and return all emergency keywords found in text"""
        found_keywords = []
        text_lower = text.lower()
        
        # Check medical emergencies
        for emergency_type, emergency_data in self.CRITICAL_EMERGENCIES.items():
            for keyword in emergency_data['keywords']:
                if keyword in text_lower:
                    found_keywords.append(f"Medical: {keyword}")
        
        # Check mental health crises
        for crisis_type, crisis_data in self.MENTAL_HEALTH_CRISIS.items():
            for keyword in crisis_data['keywords']:
                if keyword in text_lower:
                    found_keywords.append(f"Mental Health: {keyword}")
        
        return found_keywords
