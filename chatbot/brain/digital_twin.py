"""
Digital Twin Health Model
Creates virtual health simulations for predictive analysis
"""

import numpy as np
from typing import Dict, List, Optional, Any, Tuple
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
import json
import logging
from enum import Enum

logger = logging.getLogger(__name__)

class InterventionType(Enum):
    LIFESTYLE = "lifestyle"
    MEDICATION = "medication"
    DIETARY = "dietary"
    EXERCISE = "exercise"
    STRESS_MANAGEMENT = "stress_management"

@dataclass
class HealthVector:
    """Multi-dimensional health representation"""
    cardiovascular_score: float
    metabolic_score: float
    respiratory_score: float
    mental_health_score: float
    immune_score: float
    musculoskeletal_score: float
    neurological_score: float
    
    def overall_score(self) -> float:
        """Calculate overall health score"""
        return np.mean([
            self.cardiovascular_score,
            self.metabolic_score,
            self.respiratory_score,
            self.mental_health_score,
            self.immune_score,
            self.musculoskeletal_score,
            self.neurological_score
        ])

@dataclass
class Intervention:
    """Health intervention simulation"""
    name: str
    type: InterventionType
    impact_vector: Dict[str, float]  # System-specific impacts
    timeframe: int  # days to see effect
    adherence: float  # 0-1 adherence probability
    side_effects: List[str]

@dataclass
class SimulationResult:
    """Result of health simulation"""
    baseline_health: HealthVector
    predicted_health: HealthVector
    health_change: Dict[str, float]
    risk_changes: Dict[str, float]
    confidence: float
    recommendations: List[str]

class DigitalTwin:
    """Advanced digital twin modeling system"""
    
    def __init__(self):
        self.interventions = self._load_interventions()
        self.health_models = self._initialize_health_models()
        self.simulation_cache = {}
        logger.info("✅ Digital Twin system initialized")
    
    def _load_interventions(self) -> Dict[str, Intervention]:
        """Load evidence-based interventions"""
        return {
            "weight_loss_5kg": Intervention(
                name="5kg Weight Loss",
                type=InterventionType.LIFESTYLE,
                impact_vector={
                    "cardiovascular_score": 0.15,
                    "metabolic_score": 0.25,
                    "musculoskeletal_score": 0.10,
                    "immune_score": 0.05
                },
                timeframe=90,
                adherence=0.7,
                side_effects=["temporary hunger", "muscle soreness"]
            ),
            
            "exercise_moderate": Intervention(
                name="Moderate Exercise (150min/week)",
                type=InterventionType.EXERCISE,
                impact_vector={
                    "cardiovascular_score": 0.20,
                    "respiratory_score": 0.15,
                    "mental_health_score": 0.25,
                    "musculoskeletal_score": 0.15,
                    "immune_score": 0.10
                },
                timeframe=60,
                adherence=0.6,
                side_effects=["muscle soreness", "fatigue"]
            ),
            
            "mediterranean_diet": Intervention(
                name="Mediterranean Diet",
                type=InterventionType.DIETARY,
                impact_vector={
                    "cardiovascular_score": 0.18,
                    "metabolic_score": 0.20,
                    "immune_score": 0.12,
                    "neurological_score": 0.10
                },
                timeframe=45,
                adherence=0.75,
                side_effects=["diet adjustment period"]
            ),
            
            "stress_management": Intervention(
                name="Stress Management Program",
                type=InterventionType.STRESS_MANAGEMENT,
                impact_vector={
                    "mental_health_score": 0.30,
                    "cardiovascular_score": 0.12,
                    "immune_score": 0.15,
                    "neurological_score": 0.10
                },
                timeframe=30,
                adherence=0.65,
                side_effects=["time commitment"]
            ),
            
            "quit_smoking": Intervention(
                name="Smoking Cessation",
                type=InterventionType.LIFESTYLE,
                impact_vector={
                    "cardiovascular_score": 0.35,
                    "respiratory_score": 0.40,
                    "immune_score": 0.20,
                    "cancer_risk": -0.30
                },
                timeframe=180,
                adherence=0.4,
                side_effects=["withdrawal symptoms", "weight gain"]
            ),
            
            "bp_medication": Intervention(
                name="Blood Pressure Medication",
                type=InterventionType.MEDICATION,
                impact_vector={
                    "cardiovascular_score": 0.25,
                    "renal_score": 0.10
                },
                timeframe=14,
                adherence=0.8,
                side_effects=["dizziness", "fatigue", "cough"]
            ),
            
            "diabetes_medication": Intervention(
                name="Diabetes Medication (Metformin)",
                type=InterventionType.MEDICATION,
                impact_vector={
                    "metabolic_score": 0.30,
                    "cardiovascular_score": 0.10
                },
                timeframe=30,
                adherence=0.85,
                side_effects=["gastrointestinal issues"]
            ),
            
            "sleep_optimization": Intervention(
                name="Sleep Optimization (7-9 hours)",
                type=InterventionType.LIFESTYLE,
                impact_vector={
                    "mental_health_score": 0.20,
                    "immune_score": 0.18,
                    "metabolic_score": 0.12,
                    "cardiovascular_score": 0.10
                },
                timeframe=21,
                adherence=0.7,
                side_effects=["schedule adjustment"]
            )
        }
    
    def _initialize_health_models(self) -> Dict[str, Any]:
        """Initialize health simulation models"""
        return {
            "cardiovascular_model": {
                "age_factor": 0.01,  # Annual decline
                "bp_impact": 0.002,  # Per mmHg above 120
                "cholesterol_impact": 0.001,  # Per mg/dL above 200
                "exercise_benefit": 0.0005,  # Per minute per week
                "smoking_damage": 0.02  # Annual damage
            },
            "metabolic_model": {
                "age_factor": 0.008,
                "bmi_impact": 0.003,  # Per BMI point above 25
                "diet_benefit": 0.0003,
                "exercise_benefit": 0.0004
            },
            "mental_health_model": {
                "stress_impact": 0.01,  # Per stress point (1-10 scale)
                "sleep_benefit": 0.002,  # Per hour of quality sleep
                "exercise_benefit": 0.0006,
                "social_benefit": 0.001  # Per social interaction point
            }
        }
    
    def create_health_vector(self, patient_data: Dict) -> HealthVector:
        """Create health vector from patient data"""
        try:
            # Cardiovascular score
            cv_score = 0.8  # Base score
            age = patient_data.get('age', 50)
            if age >= 65:
                cv_score -= 0.2
            elif age >= 55:
                cv_score -= 0.1
            
            if patient_data.get('hypertension'):
                cv_score -= 0.15
            if patient_data.get('smoking'):
                cv_score -= 0.25
            if patient_data.get('cholesterol', 200) > 240:
                cv_score -= 0.1
            
            # Metabolic score
            metabolic_score = 0.8
            bmi = patient_data.get('bmi', 25)
            if bmi >= 30:
                metabolic_score -= 0.2
            elif bmi >= 25:
                metabolic_score -= 0.1
            
            if patient_data.get('diabetes'):
                metabolic_score -= 0.2
            
            # Respiratory score
            respiratory_score = 0.9
            if patient_data.get('asthma'):
                respiratory_score -= 0.15
            if patient_data.get('smoking'):
                respiratory_score -= 0.3
            if patient_data.get('copd'):
                respiratory_score -= 0.25
            
            # Mental health score
            mental_health_score = 0.8
            stress = patient_data.get('stress_level', 5)
            mental_health_score -= (stress - 5) * 0.05
            
            sleep = patient_data.get('sleep_quality', 5)
            mental_health_score += (sleep - 5) * 0.03
            
            if patient_data.get('depression'):
                mental_health_score -= 0.2
            if patient_data.get('anxiety'):
                mental_health_score -= 0.15
            
            # Immune score
            immune_score = 0.85
            if age >= 65:
                immune_score -= 0.15
            if patient_data.get('autoimmune'):
                immune_score -= 0.1
            if stress >= 8:
                immune_score -= 0.1
            
            # Musculoskeletal score
            ms_score = 0.9
            if age >= 60:
                ms_score -= 0.1
            if bmi >= 30:
                ms_score -= 0.15
            if patient_data.get('arthritis'):
                ms_score -= 0.2
            
            # Neurological score
            neuro_score = 0.9
            if age >= 70:
                neuro_score -= 0.1
            if patient_data.get('migraine'):
                neuro_score -= 0.1
            if patient_data.get('cognitive_impairment'):
                neuro_score -= 0.2
            
            # Ensure scores are within 0-1 range
            scores = [cv_score, metabolic_score, respiratory_score, 
                     mental_health_score, immune_score, ms_score, neuro_score]
            scores = [max(0.0, min(1.0, score)) for score in scores]
            
            return HealthVector(*scores)
            
        except Exception as e:
            logger.error(f"❌ Error creating health vector: {e}")
            return HealthVector(0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5)
    
    def simulate_intervention(self, patient_data: Dict, intervention_name: str, 
                             timeframe_days: int = 365) -> Optional[SimulationResult]:
        """Simulate effect of intervention on patient health"""
        try:
            if intervention_name not in self.interventions:
                logger.error(f"❌ Unknown intervention: {intervention_name}")
                return None
            
            intervention = self.interventions[intervention_name]
            baseline_health = self.create_health_vector(patient_data)
            
            # Apply intervention effects
            predicted_scores = {
                'cardiovascular_score': baseline_health.cardiovascular_score,
                'metabolic_score': baseline_health.metabolic_score,
                'respiratory_score': baseline_health.respiratory_score,
                'mental_health_score': baseline_health.mental_health_score,
                'immune_score': baseline_health.immune_score,
                'musculoskeletal_score': baseline_health.musculoskeletal_score,
                'neurological_score': baseline_health.neurological_score
            }
            
            # Apply intervention impacts with adherence factor
            for system, impact in intervention.impact_vector.items():
                if system in predicted_scores:
                    effective_impact = impact * intervention.adherence * (timeframe_days / intervention.timeframe)
                    predicted_scores[system] = min(1.0, predicted_scores[system] + effective_impact)
            
            predicted_health = HealthVector(**predicted_scores)
            
            # Calculate changes
            health_change = {
                'cardiovascular': predicted_health.cardiovascular_score - baseline_health.cardiovascular_score,
                'metabolic': predicted_health.metabolic_score - baseline_health.metabolic_score,
                'respiratory': predicted_health.respiratory_score - baseline_health.respiratory_score,
                'mental_health': predicted_health.mental_health_score - baseline_health.mental_health_score,
                'immune': predicted_health.immune_score - baseline_health.immune_score,
                'musculoskeletal': predicted_health.musculoskeletal_score - baseline_health.musculoskeletal_score,
                'neurological': predicted_health.neurological_score - baseline_health.neurological_score
            }
            
            # Estimate risk changes
            risk_changes = self._calculate_risk_changes(health_change, intervention)
            
            # Generate recommendations
            recommendations = self._generate_recommendations(intervention, health_change)
            
            # Calculate confidence based on adherence and evidence strength
            confidence = intervention.adherence * 0.8 + 0.2  # Base confidence of 0.2
            
            return SimulationResult(
                baseline_health=baseline_health,
                predicted_health=predicted_health,
                health_change=health_change,
                risk_changes=risk_changes,
                confidence=confidence,
                recommendations=recommendations
            )
            
        except Exception as e:
            logger.error(f"❌ Error simulating intervention: {e}")
            return None
    
    def simulate_multiple_interventions(self, patient_data: Dict, 
                                      interventions: List[str]) -> Optional[SimulationResult]:
        """Simulate combined effect of multiple interventions"""
        try:
            baseline_health = self.create_health_vector(patient_data)
            
            # Apply interventions sequentially
            current_scores = {
                'cardiovascular_score': baseline_health.cardiovascular_score,
                'metabolic_score': baseline_health.metabolic_score,
                'respiratory_score': baseline_health.respiratory_score,
                'mental_health_score': baseline_health.mental_health_score,
                'immune_score': baseline_health.immune_score,
                'musculoskeletal_score': baseline_health.musculoskeletal_score,
                'neurological_score': baseline_health.neurological_score
            }
            
            total_health_change = {system: 0.0 for system in current_scores.keys()}
            total_risk_changes = {}
            all_recommendations = []
            total_confidence = 0.0
            
            for intervention_name in interventions:
                if intervention_name not in self.interventions:
                    continue
                
                intervention = self.interventions[intervention_name]
                
                # Apply intervention impacts
                for system, impact in intervention.impact_vector.items():
                    system_key = system.replace('_score', '')
                    if system_key in total_health_change:
                        effective_impact = impact * intervention.adherence
                        total_health_change[system_key] += effective_impact
                        current_scores[system] = min(1.0, current_scores[system] + effective_impact)
                
                # Collect recommendations
                all_recommendations.extend(self._generate_recommendations(intervention, total_health_change))
                total_confidence += intervention.adherence
            
            predicted_health = HealthVector(**current_scores)
            
            # Calculate risk changes
            risk_changes = self._calculate_risk_changes(total_health_change, None)
            
            # Average confidence
            avg_confidence = total_confidence / len(interventions) if interventions else 0.0
            
            return SimulationResult(
                baseline_health=baseline_health,
                predicted_health=predicted_health,
                health_change=total_health_change,
                risk_changes=risk_changes,
                confidence=min(avg_confidence, 1.0),
                recommendations=list(set(all_recommendations))  # Remove duplicates
            )
            
        except Exception as e:
            logger.error(f"❌ Error simulating multiple interventions: {e}")
            return None
    
    def _calculate_risk_changes(self, health_change: Dict[str, float], 
                              intervention: Optional[Intervention]) -> Dict[str, float]:
        """Calculate changes in specific health risks"""
        risk_changes = {}
        
        # Cardiovascular risk change
        cv_change = health_change.get('cardiovascular', 0)
        risk_changes['cardiovascular_disease'] = -cv_change * 0.4  # 40% risk reduction per health point
        
        # Diabetes risk change
        metabolic_change = health_change.get('metabolic', 0)
        risk_changes['diabetes_type2'] = -metabolic_change * 0.35
        
        # Stroke risk change
        risk_changes['stroke'] = -cv_change * 0.3
        
        # Mental health relapse risk
        mental_change = health_change.get('mental_health', 0)
        risk_changes['depression_relapse'] = -mental_change * 0.4
        
        # Respiratory risk change
        respiratory_change = health_change.get('respiratory', 0)
        risk_changes['respiratory_exacerbation'] = -respiratory_change * 0.3
        
        return risk_changes
    
    def _generate_recommendations(self, intervention: Intervention, 
                                health_change: Dict[str, float]) -> List[str]:
        """Generate personalized recommendations"""
        recommendations = []
        
        # Base recommendation
        recommendations.append(f"Consider {intervention.name} for potential health benefits")
        
        # Timeframe recommendation
        if intervention.timeframe <= 30:
            recommendations.append(f"Effects may be noticeable within {intervention.timeframe} days")
        elif intervention.timeframe <= 90:
            recommendations.append(f"Consistent application for {intervention.timeframe//7} weeks recommended")
        else:
            recommendations.append(f"Long-term commitment ({intervention.timeframe//30} months) for best results")
        
        # System-specific recommendations
        biggest_change = max(health_change.items(), key=lambda x: abs(x[1]))
        if abs(biggest_change[1]) > 0.1:
            system_name = biggest_change[0].replace('_', ' ').title()
            if biggest_change[1] > 0:
                recommendations.append(f"Significant improvement expected in {system_name}")
            else:
                recommendations.append(f"Monitor {system_name} closely during intervention")
        
        # Adherence recommendation
        if intervention.adherence < 0.5:
            recommendations.append("This intervention requires strong commitment")
        elif intervention.adherence < 0.7:
            recommendations.append("Moderate adherence level achievable")
        else:
            recommendations.append("High adherence rate expected")
        
        # Side effects warning
        if intervention.side_effects:
            recommendations.append(f"Potential side effects: {', '.join(intervention.side_effects[:2])}")
        
        return recommendations
    
    def generate_twin_report(self, simulation: SimulationResult) -> str:
        """Generate comprehensive digital twin simulation report"""
        if not simulation:
            return "Simulation data not available."
        
        report_lines = ["🧬 **Digital Twin Simulation Report**\n"]
        
        # Overall health change
        baseline_overall = simulation.baseline_health.overall_score()
        predicted_overall = simulation.predicted_health.overall_score()
        overall_change = predicted_overall - baseline_overall
        
        change_emoji = "📈" if overall_change > 0 else "📉" if overall_change < 0 else "➡️"
        report_lines.append(f"{change_emoji} **Overall Health Score:**")
        report_lines.append(f"   Baseline: {baseline_overall:.2f}")
        report_lines.append(f"   Predicted: {predicted_overall:.2f}")
        report_lines.append(f"   Change: {overall_change:+.2f}")
        report_lines.append(f"   Confidence: {simulation.confidence:.2f}")
        report_lines.append("")
        
        # System-specific changes
        report_lines.append("**System-Specific Changes:**")
        system_names = {
            'cardiovascular': 'Cardiovascular',
            'metabolic': 'Metabolic',
            'respiratory': 'Respiratory',
            'mental_health': 'Mental Health',
            'immune': 'Immune',
            'musculoskeletal': 'Musculoskeletal',
            'neurological': 'Neurological'
        }
        
        for system, change in simulation.health_change.items():
            if system in system_names:
                emoji = "📈" if change > 0 else "📉" if change < 0 else "➡️"
                report_lines.append(f"   {emoji} {system_names[system]}: {change:+.2f}")
        
        report_lines.append("")
        
        # Risk changes
        if simulation.risk_changes:
            report_lines.append("**Risk Reduction Estimates:**")
            for risk, change in simulation.risk_changes.items():
                if change < 0:  # Risk reduction
                    risk_name = risk.replace('_', ' ').title()
                    reduction = abs(change) * 100
                    report_lines.append(f"   ✅ {risk_name}: -{reduction:.1f}%")
        
        report_lines.append("")
        
        # Recommendations
        if simulation.recommendations:
            report_lines.append("**📋 Personalized Recommendations:**")
            for rec in simulation.recommendations[:5]:  # Top 5 recommendations
                report_lines.append(f"   • {rec}")
        
        return "\n".join(report_lines)
