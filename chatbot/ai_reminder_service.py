"""
AI-Powered Reminder Service
Intelligent appointment and health reminder system with AI analysis
"""

import json
import re
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass, asdict
from enum import Enum
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ReminderType(Enum):
    APPOINTMENT = "appointment"
    MEDICINE = "medicine"
    HEALTH_CHECKUP = "health_checkup"
    FOLLOW_UP = "follow_up"
    LIFESTYLE = "lifestyle"

class ReminderPriority(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class ReminderMethod(Enum):
    PUSH = "push"
    EMAIL = "email"
    SMS = "sms"
    WHATSAPP = "whatsapp"
    ALL = "all"

@dataclass
class AIAnalysis:
    """AI analysis results for reminder optimization"""
    predicted_no_show_probability: float
    optimal_reminder_timing: List[str]
    personalized_message: str
    risk_factors: List[str]
    recommendations: List[str]
    confidence_score: float

@dataclass
class SmartReminder:
    """AI-enhanced reminder with intelligent features"""
    id: str
    type: ReminderType
    title: str
    description: str
    scheduled_time: datetime
    reminder_times: List[str]  # Relative times like "1 day before", "2 hours before"
    priority: ReminderPriority
    method: ReminderMethod
    patient_id: str
    ai_analysis: Optional[AIAnalysis] = None
    appointment_id: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    status: str = "active"  # active, sent, acknowledged, cancelled
    
    def to_dict(self) -> Dict:
        return {
            'id': self.id,
            'type': self.type.value,
            'title': self.title,
            'description': self.description,
            'scheduled_time': self.scheduled_time.isoformat(),
            'reminder_times': self.reminder_times,
            'priority': self.priority.value,
            'method': self.method.value,
            'ai_analysis': asdict(self.ai_analysis) if self.ai_analysis else None,
            'patient_id': self.patient_id,
            'appointment_id': self.appointment_id,
            'metadata': self.metadata or {},
            'status': self.status
        }

class AIReminderService:
    """Intelligent reminder service with AI-powered optimization"""
    
    def __init__(self):
        self.reminders: List[SmartReminder] = []
        self.patient_history: Dict[str, List[Dict]] = {}
        
        # AI models for prediction (simplified for demo)
        self.no_show_predictors = {
            'appointment_type_weights': {
                'hospital': 0.15,
                'doctor': 0.08,
                'mental-health': 0.22,
                'chatbot': 0.05
            },
            'time_factors': {
                'morning': 0.12,
                'afternoon': 0.08,
                'evening': 0.18
            },
            'day_factors': {
                'monday': 0.20,
                'friday': 0.25,
                'weekend': 0.30
            }
        }
        
        # Optimal reminder timing patterns
        self.optimal_timing_patterns = {
            'high_risk': ['3 days before', '1 day before', '4 hours before', '1 hour before'],
            'medium_risk': ['2 days before', '1 day before', '2 hours before'],
            'low_risk': ['1 day before', '2 hours before'],
            'critical': ['1 week before', '3 days before', '1 day before', '4 hours before', '1 hour before']
        }

    def analyze_appointment_for_reminders(self, appointment_data: Dict) -> AIAnalysis:
        """Analyze appointment data to generate AI insights"""
        try:
            # Extract relevant features
            appointment_type = appointment_data.get('category', 'doctor')
            time_period = appointment_data.get('timePeriod', '')
            date_str = appointment_data.get('date', '')
            specialty = appointment_data.get('specialty', '').lower()
            
            # Calculate no-show probability
            base_probability = self.no_show_predictors['appointment_type_weights'].get(appointment_type, 0.10)
            
            # Time-based adjustments
            if 'morning' in time_period.lower() or 'am' in time_period.lower():
                base_probability += self.no_show_predictors['time_factors']['morning']
            elif 'evening' in time_period.lower() or 'pm' in time_period.lower():
                base_probability += self.no_show_predictors['time_factors']['evening']
            
            # Day-based adjustments
            if date_str:
                try:
                    date_obj = datetime.strptime(date_str, '%Y-%m-%d')
                    day_name = date_obj.strftime('%A').lower()
                    if day_name in ['monday']:
                        base_probability += self.no_show_predictors['day_factors']['monday']
                    elif day_name in ['friday']:
                        base_probability += self.no_show_predictors['day_factors']['friday']
                    elif day_name in ['saturday', 'sunday']:
                        base_probability += self.no_show_predictors['day_factors']['weekend']
                except:
                    pass
            
            # Specialty-based risk factors
            risk_factors = []
            if any(keyword in specialty for keyword in ['mental', 'psychiatry', 'therapy']):
                risk_factors.append("Mental health appointments have higher no-show rates")
                base_probability += 0.10
            
            if any(keyword in specialty for keyword in ['follow-up', 'routine', 'checkup']):
                risk_factors.append("Routine appointments may be perceived as less urgent")
                base_probability += 0.05
            
            # Determine optimal timing
            if base_probability > 0.35:
                timing_pattern = self.optimal_timing_patterns['high_risk']
                priority = ReminderPriority.HIGH
            elif base_probability > 0.20:
                timing_pattern = self.optimal_timing_patterns['medium_risk']
                priority = ReminderPriority.MEDIUM
            else:
                timing_pattern = self.optimal_timing_patterns['low_risk']
                priority = ReminderPriority.LOW
            
            # Generate personalized message
            doctor_name = appointment_data.get('doctorName', 'your healthcare provider')
            personalized_message = self._generate_personalized_message(
                appointment_type, doctor_name, specialty, base_probability
            )
            
            # Generate recommendations
            recommendations = self._generate_recommendations(
                base_probability, appointment_type, specialty
            )
            
            return AIAnalysis(
                predicted_no_show_probability=min(base_probability, 0.95),
                optimal_reminder_timing=timing_pattern,
                personalized_message=personalized_message,
                risk_factors=risk_factors,
                recommendations=recommendations,
                confidence_score=0.85
            )
            
        except Exception as e:
            logger.error(f"Error analyzing appointment: {e}")
            return AIAnalysis(
                predicted_no_show_probability=0.15,
                optimal_reminder_timing=self.optimal_timing_patterns['medium_risk'],
                personalized_message="Don't forget your upcoming appointment!",
                risk_factors=[],
                recommendations=["Arrive 10 minutes early"],
                confidence_score=0.50
            )

    def _generate_personalized_message(self, appointment_type: str, doctor_name: str, 
                                     specialty: str, risk_score: float) -> str:
        """Generate personalized reminder message based on AI analysis"""
        
        if risk_score > 0.35:
            urgency = "Important reminder"
        elif risk_score > 0.20:
            urgency = "Friendly reminder"
        else:
            urgency = "Gentle reminder"
        
        messages = {
            'hospital': f"{urgency}: Your hospital visit with {doctor_name} is scheduled. Please bring your ID and insurance cards.",
            'doctor': f"{urgency}: Your consultation with Dr. {doctor_name} is coming up. Please arrive 10 minutes early.",
            'mental-health': f"{urgency}: Your mental health appointment with {doctor_name} is important for your wellbeing. We're here to support you.",
            'chatbot': f"{urgency}: Your follow-up consultation recommended by our AI assistant is scheduled."
        }
        
        base_message = messages.get(appointment_type, f"{urgency}: Your appointment with {doctor_name} is scheduled.")
        
        # Add specialty-specific advice
        if 'cardio' in specialty or 'heart' in specialty:
            base_message += " Please avoid heavy meals 2 hours before your appointment."
        elif 'blood' in specialty or 'lab' in specialty:
            base_message += " Please fast for 8-12 hours if required for your tests."
        
        return base_message

    def _generate_recommendations(self, risk_score: float, appointment_type: str, 
                                specialty: str) -> List[str]:
        """Generate AI-powered recommendations"""
        recommendations = []
        
        if risk_score > 0.35:
            recommendations.extend([
                "Set multiple reminders on different devices",
                "Arrange transportation in advance",
                "Take time off work if needed"
            ])
        
        if appointment_type == 'hospital':
            recommendations.extend([
                "Bring your insurance card and ID",
                "Arrive 15 minutes early for paperwork",
                "Write down questions for your doctor"
            ])
        elif appointment_type == 'mental-health':
            recommendations.extend([
                "Consider bringing a support person",
                "Take some time to reflect before the appointment",
                "Remember that mental healthcare is important"
            ])
        
        # Specialty-specific recommendations
        if any(keyword in specialty for keyword in ['cardio', 'heart', 'blood pressure']):
            recommendations.append("Avoid caffeine 2 hours before appointment")
        
        if any(keyword in specialty for keyword in ['orthopedic', 'joint', 'bone']):
            recommendations.append("Wear loose, comfortable clothing")
        
        return recommendations[:5]  # Limit to top 5 recommendations

    def create_smart_reminder(self, appointment_data: Dict, patient_id: str) -> SmartReminder:
        """Create an AI-enhanced reminder for an appointment"""
        
        # Generate AI analysis
        ai_analysis = self.analyze_appointment_for_reminders(appointment_data)
        
        # Determine priority based on AI analysis
        if ai_analysis.predicted_no_show_probability > 0.35:
            priority = ReminderPriority.HIGH
        elif ai_analysis.predicted_no_show_probability > 0.20:
            priority = ReminderPriority.MEDIUM
        else:
            priority = ReminderPriority.LOW
        
        # Create reminder
        reminder = SmartReminder(
            id=f"ai_reminder_{datetime.now().timestamp()}_{appointment_data.get('_id', 'unknown')}",
            type=ReminderType.APPOINTMENT,
            title=f"Appointment with {appointment_data.get('doctorName', 'Healthcare Provider')}",
            description=ai_analysis.personalized_message,
            scheduled_time=datetime.fromisoformat(appointment_data.get('date', datetime.now().isoformat())),
            reminder_times=ai_analysis.optimal_reminder_timing,
            priority=priority,
            method=ReminderMethod.ALL,
            ai_analysis=ai_analysis,
            patient_id=patient_id,
            appointment_id=appointment_data.get('_id'),
            metadata={
                'specialty': appointment_data.get('specialty'),
                'category': appointment_data.get('category'),
                'location': appointment_data.get('location', {}).get('name'),
                'type': appointment_data.get('type')
            }
        )
        
        self.reminders.append(reminder)
        logger.info(f"Created AI reminder for patient {patient_id}: {reminder.title}")
        
        return reminder

    def analyze_medicine_adherence(self, medicine_data: Dict, patient_id: str) -> Dict:
        """Analyze medicine adherence patterns and optimize reminders"""
        
        medicine_name = medicine_data.get('medicineName', '')
        dosage = medicine_data.get('dosage', '')
        frequency = medicine_data.get('frequency', 'daily')
        times = medicine_data.get('times', [])
        stock = medicine_data.get('stock', 30)
        refill_threshold = medicine_data.get('refillThreshold', 5)
        
        # Analyze adherence risk
        adherence_risk = 0.1  # Base risk
        
        if len(times) > 2:  # Multiple daily doses
            adherence_risk += 0.2
        
        if stock <= refill_threshold:
            adherence_risk += 0.3
        
        # Check for complex regimens
        if 'bid' in dosage.lower() or 'tid' in dosage.lower() or 'qid' in dosage.lower():
            adherence_risk += 0.15
        
        # Generate recommendations
        recommendations = []
        if adherence_risk > 0.3:
            recommendations.extend([
                "Consider using a pill organizer",
                "Set alarms for each dose time",
                "Keep medicines in a visible location"
            ])
        
        if stock <= refill_threshold:
            recommendations.append(f"Refill {medicine_name} soon - only {stock} doses remaining")
        
        return {
            'adherence_risk_score': min(adherence_risk, 0.9),
            'optimal_reminder_frequency': 'multiple_daily' if len(times) > 1 else 'daily',
            'personalized_tips': recommendations,
            'confidence_score': 0.80
        }

    def get_upcoming_reminders(self, patient_id: str, hours_ahead: int = 24) -> List[SmartReminder]:
        """Get upcoming reminders for a patient within specified time window"""
        now = datetime.now()
        cutoff_time = now + timedelta(hours=hours_ahead)
        
        return [
            reminder for reminder in self.reminders
            if reminder.patient_id == patient_id 
            and reminder.status == 'active'
            and now <= reminder.scheduled_time <= cutoff_time
        ]

    def update_reminder_status(self, reminder_id: str, status: str) -> bool:
        """Update reminder status"""
        for reminder in self.reminders:
            if reminder.id == reminder_id:
                reminder.status = status
                logger.info(f"Updated reminder {reminder_id} status to {status}")
                return True
        return False

    @staticmethod
    def getRiskLevelText(probability: float) -> str:
        """Get risk level text based on probability"""
        if probability > 0.35:
            return 'High Risk'
        elif probability > 0.20:
            return 'Medium Risk'
        else:
            return 'Low Risk'

    def get_patient_reminder_insights(self, patient_id: str) -> Dict:
        """Get AI insights about patient's reminder patterns"""
        patient_reminders = [r for r in self.reminders if r.patient_id == patient_id]
        
        if not patient_reminders:
            return {
                'total_reminders': 0,
                'average_no_show_risk': 0,
                'most_common_appointment_type': None,
                'recommendations': ["No appointment history available"]
            }
        
        # Calculate metrics
        avg_risk = sum(r.ai_analysis.predicted_no_show_probability for r in patient_reminders if r.ai_analysis) / len(patient_reminders)
        
        appointment_types = {}
        for reminder in patient_reminders:
            if reminder.metadata and 'category' in reminder.metadata:
                category = reminder.metadata['category']
                appointment_types[category] = appointment_types.get(category, 0) + 1
        
        most_common_type = max(appointment_types.items(), key=lambda x: x[1])[0] if appointment_types else None
        
        # Generate insights
        insights = {
            'total_reminders': len(patient_reminders),
            'average_no_show_risk': avg_risk,
            'most_common_appointment_type': most_common_type,
            'high_risk_appointments': len([r for r in patient_reminders if r.priority == ReminderPriority.HIGH]),
            'recommendations': []
        }
        
        if avg_risk > 0.30:
            insights['recommendations'].append("Consider scheduling appointments at times with lower no-show rates")
        
        if most_common_type == 'mental-health':
            insights['recommendations'].append("Consistent mental health appointments are crucial for wellbeing")
        
        return insights

# Global instance
ai_reminder_service = AIReminderService()
