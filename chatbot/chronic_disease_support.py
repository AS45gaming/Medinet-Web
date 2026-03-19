"""
Chronic Disease Support Assistant
Comprehensive chronic disease management and tracking system
"""

import json
import re
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, asdict
from enum import Enum

class AlertLevel(Enum):
    NORMAL = "normal"
    WARNING = "warning"
    CRITICAL = "critical"

@dataclass
class HealthReading:
    """Health reading with timestamp and metadata"""
    value: float
    unit: str
    timestamp: datetime
    notes: str = ""
    
    def to_dict(self) -> Dict:
        return {
            'value': self.value,
            'unit': self.unit,
            'timestamp': self.timestamp.isoformat(),
            'notes': self.notes
        }

@dataclass
class HealthMetrics:
    """Comprehensive health metrics tracking"""
    blood_pressure_systolic: List[HealthReading]
    blood_pressure_diastolic: List[HealthReading]
    blood_sugar_fasting: List[HealthReading]
    blood_sugar_random: List[HealthReading]
    blood_sugar_postprandial: List[HealthReading]
    weight: List[HealthReading]
    height: float  # in cm
    age: int
    gender: str

class ChronicDiseaseSupport:
    """Advanced chronic disease management system"""
    
    def __init__(self):
        # Normal ranges for different metrics
        self.NORMAL_RANGES = {
            'blood_pressure_systolic': {'min': 90, 'max': 120, 'unit': 'mmHg'},
            'blood_pressure_diastolic': {'min': 60, 'max': 80, 'unit': 'mmHg'},
            'blood_sugar_fasting': {'min': 70, 'max': 100, 'unit': 'mg/dL'},
            'blood_sugar_random': {'min': 70, 'max': 140, 'unit': 'mg/dL'},
            'blood_sugar_postprandial': {'min': 70, 'max': 160, 'unit': 'mg/dL'},
            'bmi': {'min': 18.5, 'max': 24.9, 'unit': 'kg/m²'}
        }
        
        # Target ranges for diabetic patients
        self.DIABETES_TARGETS = {
            'blood_sugar_fasting': {'min': 80, 'max': 130, 'unit': 'mg/dL'},
            'blood_sugar_postprandial': {'min': 100, 'max': 180, 'unit': 'mg/dL'},
            'hba1c': {'min': 6.5, 'max': 7.0, 'unit': '%'}
        }
        
        # Target ranges for hypertension patients
        self.HYPERTENSION_TARGETS = {
            'blood_pressure_systolic': {'min': 110, 'max': 130, 'unit': 'mmHg'},
            'blood_pressure_diastolic': {'min': 70, 'max': 80, 'unit': 'mmHg'}
        }

    def add_health_reading(self, metrics: HealthMetrics, reading_type: str, 
                          value: float, unit: str, notes: str = "") -> HealthMetrics:
        """Add a new health reading to the metrics"""
        reading = HealthReading(
            value=value,
            unit=unit,
            timestamp=datetime.now(),
            notes=notes
        )
        
        if hasattr(metrics, reading_type):
            getattr(metrics, reading_type).append(reading)
        
        return metrics

    def calculate_bmi(self, weight_kg: float, height_cm: float) -> Tuple[float, str]:
        """Calculate BMI and return category"""
        height_m = height_cm / 100
        bmi = weight_kg / (height_m ** 2)
        
        if bmi < 18.5:
            category = "Underweight"
        elif bmi < 25:
            category = "Normal weight"
        elif bmi < 30:
            category = "Overweight"
        else:
            category = "Obese"
        
        return round(bmi, 2), category

    def analyze_blood_pressure_trend(self, readings: List[HealthReading]) -> Dict:
        """Analyze blood pressure trends and provide insights"""
        if len(readings) < 2:
            return {'status': 'insufficient_data', 'message': 'Need at least 2 readings for trend analysis'}
        
        # Get recent readings (last 7 days)
        recent_readings = [r for r in readings if (datetime.now() - r.timestamp).days <= 7]
        if len(recent_readings) < 2:
            return {'status': 'insufficient_recent_data', 'message': 'Need at least 2 recent readings'}
        
        # Calculate averages
        avg_systolic = sum(r.value for r in recent_readings) / len(recent_readings)
        
        # Determine trend
        if len(recent_readings) >= 3:
            first_half = recent_readings[:len(recent_readings)//2]
            second_half = recent_readings[len(recent_readings)//2:]
            
            avg_first = sum(r.value for r in first_half) / len(first_half)
            avg_second = sum(r.value for r in second_half) / len(second_half)
            
            if avg_second > avg_first + 5:
                trend = "increasing"
            elif avg_second < avg_first - 5:
                trend = "decreasing"
            else:
                trend = "stable"
        else:
            trend = "insufficient_data"
        
        # Check against normal ranges
        normal_range = self.NORMAL_RANGES['blood_pressure_systolic']
        if avg_systolic > normal_range['max']:
            status = "high"
            alert_level = AlertLevel.WARNING if avg_systolic < 140 else AlertLevel.CRITICAL
        elif avg_systolic < normal_range['min']:
            status = "low"
            alert_level = AlertLevel.WARNING
        else:
            status = "normal"
            alert_level = AlertLevel.NORMAL
        
        return {
            'status': status,
            'alert_level': alert_level.value,
            'average': round(avg_systolic, 1),
            'trend': trend,
            'reading_count': len(recent_readings),
            'recommendations': self._get_blood_pressure_recommendations(status, trend)
        }

    def analyze_blood_sugar_trend(self, readings: List[HealthReading], reading_type: str) -> Dict:
        """Analyze blood sugar trends for diabetes management"""
        if len(readings) < 2:
            return {'status': 'insufficient_data', 'message': 'Need at least 2 readings for trend analysis'}
        
        # Get recent readings (last 7 days)
        recent_readings = [r for r in readings if (datetime.now() - r.timestamp).days <= 7]
        if len(recent_readings) < 2:
            return {'status': 'insufficient_recent_data', 'message': 'Need at least 2 recent readings'}
        
        # Calculate averages
        avg_value = sum(r.value for r in recent_readings) / len(recent_readings)
        
        # Check against diabetes targets
        target_range = self.DIABETES_TARGETS.get(reading_type, self.NORMAL_RANGES[reading_type])
        
        if avg_value > target_range['max']:
            status = "high"
            alert_level = AlertLevel.WARNING if avg_value < target_range['max'] * 1.2 else AlertLevel.CRITICAL
        elif avg_value < target_range['min']:
            status = "low"
            alert_level = AlertLevel.WARNING
        else:
            status = "target"
            alert_level = AlertLevel.NORMAL
        
        # Calculate variability (standard deviation)
        if len(recent_readings) >= 3:
            values = [r.value for r in recent_readings]
            mean = sum(values) / len(values)
            variance = sum((x - mean) ** 2 for x in values) / len(values)
            std_dev = variance ** 0.5
            variability = "high" if std_dev > 30 else "moderate" if std_dev > 15 else "low"
        else:
            variability = "insufficient_data"
        
        return {
            'status': status,
            'alert_level': alert_level.value,
            'average': round(avg_value, 1),
            'variability': variability,
            'reading_count': len(recent_readings),
            'target_range': target_range,
            'recommendations': self._get_blood_sugar_recommendations(status, variability)
        }

    def generate_health_summary(self, metrics: HealthMetrics) -> Dict:
        """Generate comprehensive health summary"""
        summary = {
            'overall_status': 'good',
            'alerts': [],
            'recommendations': [],
            'metrics_summary': {}
        }
        
        # Analyze blood pressure
        if metrics.blood_pressure_systolic:
            bp_analysis = self.analyze_blood_pressure_trend(metrics.blood_pressure_systolic)
            summary['metrics_summary']['blood_pressure'] = bp_analysis
            
            if bp_analysis['alert_level'] != 'normal':
                summary['alerts'].append({
                    'type': 'blood_pressure',
                    'level': bp_analysis['alert_level'],
                    'message': f"Blood pressure is {bp_analysis['status']}: {bp_analysis['average']} mmHg"
                })
        
        # Analyze blood sugar
        for sugar_type in ['blood_sugar_fasting', 'blood_sugar_random', 'blood_sugar_postprandial']:
            readings = getattr(metrics, sugar_type, [])
            if readings:
                sugar_analysis = self.analyze_blood_sugar_trend(readings, sugar_type)
                summary['metrics_summary'][sugar_type] = sugar_analysis
                
                if sugar_analysis['alert_level'] != 'normal':
                    summary['alerts'].append({
                        'type': sugar_type,
                        'level': sugar_analysis['alert_level'],
                        'message': f"{sugar_type.replace('_', ' ').title()} is {sugar_analysis['status']}: {sugar_analysis['average']} mg/dL"
                    })
        
        # Calculate BMI if weight and height available
        if metrics.weight and metrics.height:
            latest_weight = max(metrics.weight, key=lambda x: x.timestamp)
            bmi, category = self.calculate_bmi(latest_weight.value, metrics.height)
            
            summary['metrics_summary']['bmi'] = {
                'value': bmi,
                'category': category,
                'status': 'normal' if 18.5 <= bmi <= 24.9 else 'abnormal'
            }
            
            if category not in ['Normal weight']:
                summary['alerts'].append({
                    'type': 'bmi',
                    'level': 'warning',
                    'message': f"BMI is {bmi} ({category})"
                })
        
        # Generate overall recommendations
        summary['recommendations'] = self._generate_overall_recommendations(summary['alerts'])
        
        # Determine overall status
        critical_alerts = [a for a in summary['alerts'] if a['level'] == 'critical']
        warning_alerts = [a for a in summary['alerts'] if a['level'] == 'warning']
        
        if critical_alerts:
            summary['overall_status'] = 'critical'
        elif warning_alerts:
            summary['overall_status'] = 'warning'
        else:
            summary['overall_status'] = 'good'
        
        return summary

    def _get_blood_pressure_recommendations(self, status: str, trend: str) -> List[str]:
        """Get blood pressure management recommendations"""
        recommendations = []
        
        if status == "high":
            recommendations.extend([
                "Reduce sodium intake to less than 2,300mg per day",
                "Engage in regular physical activity (30 minutes daily)",
                "Maintain a healthy weight",
                "Limit alcohol consumption",
                "Practice stress management techniques",
                "Monitor blood pressure daily",
                "Consult your healthcare provider about medication adjustments"
            ])
        elif status == "low":
            recommendations.extend([
                "Ensure adequate hydration",
                "Avoid sudden position changes",
                "Increase salt intake slightly if advised by doctor",
                "Monitor for dizziness or fainting"
            ])
        
        if trend == "increasing" and status != "low":
            recommendations.append("Your blood pressure is trending upward - consider earlier medical consultation")
        elif trend == "decreasing" and status != "high":
            recommendations.append("Your blood pressure is improving - continue current management plan")
        
        return recommendations

    def _get_blood_sugar_recommendations(self, status: str, variability: str) -> List[str]:
        """Get blood sugar management recommendations"""
        recommendations = []
        
        if status == "high":
            recommendations.extend([
                "Review carbohydrate intake with dietitian",
                "Check blood sugar more frequently",
                "Ensure medication timing is correct",
                "Increase physical activity if approved by doctor",
                "Stay hydrated",
                "Avoid sugary beverages and processed foods"
            ])
        elif status == "low":
            recommendations.extend([
                "Carry fast-acting glucose sources",
                "Eat regular, balanced meals",
                "Monitor for hypoglycemia symptoms",
                "Adjust medication timing with healthcare provider"
            ])
        
        if variability == "high":
            recommendations.extend([
                "Maintain consistent meal timing",
                "Monitor stress levels",
                "Ensure consistent sleep patterns",
                "Review medication schedule with healthcare provider"
            ])
        
        return recommendations

    def _generate_overall_recommendations(self, alerts: List[Dict]) -> List[str]:
        """Generate overall health recommendations based on alerts"""
        recommendations = []
        
        if not alerts:
            recommendations.extend([
                "Continue your current health management plan",
                "Maintain regular monitoring schedule",
                "Keep up with preventive care appointments",
                "Stay physically active and eat a balanced diet"
            ])
        else:
            critical_alerts = [a for a in alerts if a['level'] == 'critical']
            if critical_alerts:
                recommendations.append("🚨 Contact your healthcare provider immediately due to critical readings")
            
            recommendations.extend([
                "Continue regular monitoring of all health metrics",
                "Maintain a health log to track patterns",
                "Follow up with your healthcare provider as scheduled",
                "Take medications as prescribed",
                "Adhere to dietary and lifestyle recommendations"
            ])
        
        return recommendations

    def generate_medication_reminders(self, medications: List[Dict]) -> List[Dict]:
        """Generate medication reminders based on schedule"""
        reminders = []
        
        for med in medications:
            if 'times' in med and 'frequency' in med:
                for time in med['times']:
                    reminder = {
                        'medication': med['name'],
                        'time': time,
                        'frequency': med['frequency'],
                        'instructions': med.get('instructions', ''),
                        'next_dose': self._calculate_next_dose(time, med['frequency'])
                    }
                    reminders.append(reminder)
        
        return sorted(reminders, key=lambda x: x['next_dose'])

    def _calculate_next_dose(self, time: str, frequency: str) -> datetime:
        """Calculate next medication dose time"""
        # Simple implementation - in real app, this would be more sophisticated
        current_time = datetime.now()
        hour, minute = map(int, time.split(':'))
        
        next_dose = current_time.replace(hour=hour, minute=minute, second=0, microsecond=0)
        
        if next_dose <= current_time:
            if frequency == 'daily':
                next_dose += timedelta(days=1)
            elif frequency == 'twice_daily':
                next_dose += timedelta(hours=12)
            elif frequency == 'three_times_daily':
                next_dose += timedelta(hours=8)
        
        return next_dose

    def generate_lifestyle_recommendations(self, metrics: HealthMetrics, conditions: List[str]) -> Dict:
        """Generate personalized lifestyle recommendations"""
        recommendations = {
            'diet': [],
            'exercise': [],
            'stress_management': [],
            'sleep': [],
            'monitoring': []
        }
        
        # Diabetes-specific recommendations
        if 'diabetes' in conditions:
            recommendations['diet'].extend([
                "Follow a consistent carbohydrate meal plan",
                "Choose whole grains over refined grains",
                "Include lean proteins and healthy fats",
                "Limit sugary beverages and processed foods",
                "Eat smaller, more frequent meals"
            ])
            
            recommendations['exercise'].extend([
                "Aim for 150 minutes of moderate aerobic activity weekly",
                "Include resistance training 2-3 times per week",
                "Monitor blood sugar before and after exercise"
            ])
            
            recommendations['monitoring'].extend([
                "Check blood sugar as directed by your healthcare provider",
                "Keep a log of readings, meals, and activity",
                "Monitor for signs of hypo/hyperglycemia"
            ])
        
        # Hypertension-specific recommendations
        if 'hypertension' in conditions:
            recommendations['diet'].extend([
                "Follow DASH diet principles",
                "Limit sodium to less than 2,300mg daily",
                "Increase potassium-rich foods (bananas, leafy greens)",
                "Limit alcohol to moderate amounts"
            ])
            
            recommendations['exercise'].extend([
                "Engage in regular moderate aerobic activity",
                "Include strength training 2-3 times weekly",
                "Avoid high-intensity exercise without medical clearance"
            ])
        
        # General recommendations for all chronic conditions
        recommendations['stress_management'].extend([
            "Practice relaxation techniques daily",
            "Ensure adequate sleep (7-9 hours)",
            "Consider mindfulness or meditation",
            "Maintain social connections"
        ])
        
        recommendations['sleep'].extend([
            "Maintain consistent sleep schedule",
            "Create a relaxing bedtime routine",
            "Avoid screens before bedtime",
            "Ensure comfortable sleep environment"
        ])
        
        return recommendations
