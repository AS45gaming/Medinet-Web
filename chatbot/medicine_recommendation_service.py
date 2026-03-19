"""
Medicine Recommendation Service
Provides disease-wise medicine suggestions and prescription analysis
"""

from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
import json
from datetime import datetime
from medicine_pdf_analyzer import MedicinePDFAnalyzer, MedicineInfo, DiseaseMedicineMapping

@dataclass
class MedicineRecommendation:
    """Data class for medicine recommendations"""
    medicine: MedicineInfo
    confidence_score: float
    recommendation_reason: str
    alternatives: List[MedicineInfo]
    warnings: List[str]
    dosage_info: str

@dataclass
class TreatmentPlan:
    """Data class for treatment plan"""
    disease: str
    primary_medications: List[MedicineRecommendation]
    supportive_care: List[str]
    lifestyle_recommendations: List[str]
    follow_up_schedule: str
    emergency_indicators: List[str]
    prescription_required: bool

class MedicineRecommendationService:
    """Service for providing intelligent medicine recommendations"""
    
    def __init__(self):
        self.analyzer = MedicinePDFAnalyzer()
        self.analyzer.initialize()
        
        # Treatment guidelines database
        self.treatment_guidelines = {
            'fever': {
                'supportive_care': [
                    'Rest and adequate hydration',
                    'Tepid sponging for high fever',
                    'Light clothing',
                    'Monitor temperature every 4 hours'
                ],
                'lifestyle': [
                    'Avoid strenuous activities',
                    'Increase fluid intake',
                    'Eat light, nutritious meals'
                ],
                'emergency_indicators': [
                    'Temperature above 103°F (39.4°C)',
                    'Fever lasting more than 3 days',
                    'Severe headache or stiff neck',
                    'Difficulty breathing',
                    'Confusion or irritability'
                ],
                'follow_up': 'Consult doctor if fever persists beyond 48 hours'
            },
            'pain': {
                'supportive_care': [
                    'Rest the affected area',
                    'Apply cold/hot compress as appropriate',
                    'Gentle stretching if muscle pain'
                ],
                'lifestyle': [
                    'Maintain good posture',
                    'Regular exercise',
                    'Stress management techniques'
                ],
                'emergency_indicators': [
                    'Severe, sudden onset pain',
                    'Pain accompanied by fever',
                    'Pain with loss of function',
                    'Radiating pain'
                ],
                'follow_up': 'Seek medical attention if pain is severe or persistent'
            },
            'bacterial infection': {
                'supportive_care': [
                    'Complete full course of antibiotics',
                    'Rest and adequate hydration',
                    'Isolate if contagious'
                ],
                'lifestyle': [
                    'Practice good hygiene',
                    'Avoid sharing personal items',
                    'Nutritious diet to support immunity'
                ],
                'emergency_indicators': [
                    'High fever above 102°F',
                    'Difficulty breathing',
                    'Rapid heart rate',
                    'Confusion or disorientation'
                ],
                'follow_up': 'Follow up with doctor in 48-72 hours'
            },
            'type 2 diabetes': {
                'supportive_care': [
                    'Regular blood glucose monitoring',
                    'Foot care daily',
                    'Regular eye checkups'
                ],
                'lifestyle': [
                    'Low glycemic index diet',
                    'Regular exercise (30 min daily)',
                    'Weight management',
                    'Stress reduction'
                ],
                'emergency_indicators': [
                    'Blood sugar above 250 mg/dL',
                    'Blood sugar below 70 mg/dL',
                    'Fruity smelling breath',
                    'Extreme thirst or urination'
                ],
                'follow_up': 'Monthly doctor visits for first 3 months, then quarterly'
            }
        }
        
    def get_medicine_recommendations(self, disease: str, patient_age: Optional[int] = None, 
                                   patient_weight: Optional[float] = None,
                                   allergies: List[str] = None,
                                   current_medications: List[str] = None) -> List[MedicineRecommendation]:
        """Get medicine recommendations for a specific disease"""
        
        disease_mapping = self.analyzer.search_medicines_by_disease(disease)
        if not disease_mapping:
            return []
            
        recommendations = []
        medicines = disease_mapping.medicines
        
        # Sort medicines by preference (OTC first, then common prescription)
        medicines.sort(key=lambda x: (not x.prescription_required, x.category))
        
        for i, medicine in enumerate(medicines[:5]):  # Top 5 recommendations
            confidence_score = self._calculate_confidence_score(medicine, disease, i)
            recommendation_reason = self._get_recommendation_reason(medicine, disease)
            alternatives = medicines[1:3] if i == 0 else []
            warnings = self._get_medicine_warnings(medicine, allergies, current_medications)
            dosage_info = self._get_dosage_information(medicine, patient_age, patient_weight)
            
            recommendation = MedicineRecommendation(
                medicine=medicine,
                confidence_score=confidence_score,
                recommendation_reason=recommendation_reason,
                alternatives=alternatives,
                warnings=warnings,
                dosage_info=dosage_info
            )
            
            recommendations.append(recommendation)
            
        return recommendations
        
    def _calculate_confidence_score(self, medicine: MedicineInfo, disease: str, rank: int) -> float:
        """Calculate confidence score for medicine recommendation"""
        base_score = 0.8
        
        # Adjust based on rank
        rank_penalty = rank * 0.1
        base_score -= rank_penalty
        
        # Boost for common categories
        if medicine.category in ['Analgesic', 'Antibiotic', 'Antidiabetic']:
            base_score += 0.1
            
        # Boost for exact disease match
        if disease.lower() in [used_for.lower() for used_for in medicine.used_for]:
            base_score += 0.1
            
        return max(0.3, min(1.0, base_score))
        
    def _get_recommendation_reason(self, medicine: MedicineInfo, disease: str) -> str:
        """Get reason for medicine recommendation"""
        reasons = []
        
        if medicine.category == 'Analgesic':
            reasons.append("Effective for pain relief and fever reduction")
        elif medicine.category == 'Antibiotic':
            reasons.append("Targets bacterial infections effectively")
        elif medicine.category == 'Antidiabetic':
            reasons.append("Helps control blood glucose levels")
        elif medicine.category == 'Antihypertensive':
            reasons.append("Helps manage blood pressure")
        else:
            reasons.append(f"Suitable for {disease} treatment")
            
        if not medicine.prescription_required:
            reasons.append("Available over the counter")
        else:
            reasons.append("Prescription medication for targeted treatment")
            
        return ". ".join(reasons)
        
    def _get_medicine_warnings(self, medicine: MedicineInfo, allergies: List[str] = None, 
                             current_medications: List[str] = None) -> List[str]:
        """Get warnings for medicine"""
        warnings = []
        
        # Category-specific warnings
        if medicine.category == 'NSAID':
            warnings.extend([
                "May cause stomach irritation - take with food",
                "Avoid if you have stomach ulcers",
                "Consult doctor if you have kidney problems"
            ])
        elif medicine.category == 'Antibiotic':
            warnings.extend([
                "Complete full course even if symptoms improve",
                "May cause stomach upset - take with probiotics",
                "Avoid alcohol during treatment"
            ])
        elif medicine.category == 'Antidiabetic':
            warnings.extend([
                "Monitor blood sugar regularly",
                "May cause hypoglycemia - carry glucose tablets",
                "Report any unusual symptoms to doctor"
            ])
            
        # Allergy warnings
        if allergies:
            for allergy in allergies:
                if allergy.lower() in medicine.generic_name.lower():
                    warnings.append(f"⚠️ ALLERGY WARNING: Contains {allergy}")
                    
        # Drug interaction warnings
        if current_medications:
            for current_med in current_medications:
                if self._check_potential_interaction(medicine, current_med):
                    warnings.append(f"⚠️ May interact with {current_med}")
                    
        return warnings
        
    def _check_potential_interaction(self, medicine: MedicineInfo, current_med: str) -> bool:
        """Check for potential drug interactions"""
        interactions = {
            'NSAID': ['blood thinners', 'aspirin', 'warfarin'],
            'Antibiotic': ['antacids', 'iron supplements'],
            'Antidiabetic': ['beta blockers', 'diuretics']
        }
        
        if medicine.category in interactions:
            for interaction in interactions[medicine.category]:
                if interaction.lower() in current_med.lower():
                    return True
                    
        return False
        
    def _get_dosage_information(self, medicine: MedicineInfo, age: Optional[int] = None, 
                              weight: Optional[float] = None) -> str:
        """Get dosage information"""
        dosage_info = f"Standard dosage: {medicine.strength}"
        
        # Age-specific adjustments
        if age and age < 12:
            dosage_info += " (Pediatric dosage may vary - consult pediatrician)"
        elif age and age > 65:
            dosage_info += " (Elderly patients may need dose adjustment)"
            
        # Weight-based adjustments for certain medications
        if weight and medicine.category == 'Antibiotic':
            dosage_info += f" (Weight-based dosing: {weight}kg considered)"
            
        dosage_info += f"\nForm: {medicine.dosage_form}"
        
        if medicine.prescription_required:
            dosage_info += "\n📋 Prescription required"
        else:
            dosage_info += "\n💊 Over the counter medication"
            
        return dosage_info
        
    def create_treatment_plan(self, disease: str, patient_profile: Dict = None) -> Optional[TreatmentPlan]:
        """Create comprehensive treatment plan"""
        if not patient_profile:
            patient_profile = {}
            
        recommendations = self.get_medicine_recommendations(
            disease,
            patient_profile.get('age'),
            patient_profile.get('weight'),
            patient_profile.get('allergies', []),
            patient_profile.get('current_medications', [])
        )
        
        if not recommendations:
            return None
            
        guidelines = self.treatment_guidelines.get(disease.lower(), {
            'supportive_care': ['Rest and hydration', 'Monitor symptoms'],
            'lifestyle': ['Healthy diet', 'Adequate rest'],
            'emergency_indicators': ['Severe symptoms', 'No improvement'],
            'follow_up': 'Consult doctor if symptoms persist'
        })
        
        prescription_required = any(rec.medicine.prescription_required for rec in recommendations)
        
        treatment_plan = TreatmentPlan(
            disease=disease.title(),
            primary_medications=recommendations,
            supportive_care=guidelines['supportive_care'],
            lifestyle_recommendations=guidelines['lifestyle'],
            follow_up_schedule=guidelines['follow_up'],
            emergency_indicators=guidelines['emergency_indicators'],
            prescription_required=prescription_required
        )
        
        return treatment_plan
        
    def analyze_prescription(self, prescription_text: str) -> Dict:
        """Analyze prescription text and provide insights"""
        # Extract medicine names from prescription
        medicine_names = self._extract_medicine_names(prescription_text)
        
        if not medicine_names:
            return {
                'success': False,
                'error': 'No medicine names found in prescription',
                'suggestions': ['Ensure prescription contains clear medicine names']
            }
            
        analysis = self.analyzer.analyze_prescription_medicines(medicine_names)
        
        # Add additional insights
        analysis['prescription_text'] = prescription_text
        analysis['extracted_medicines'] = medicine_names
        analysis['analysis_timestamp'] = datetime.now().isoformat()
        
        # Generate recommendations
        analysis['recommendations'] = self._generate_prescription_recommendations(analysis)
        
        return analysis
        
    def _extract_medicine_names(self, text: str) -> List[str]:
        """Extract medicine names from prescription text"""
        # Common medicine name patterns
        import re
        
        # Pattern for medicine names with strengths
        pattern1 = r'([A-Z][a-zA-Z]+)\s+\d+(?:\.\d+)?[mgmc]+'
        # Pattern for standalone medicine names
        pattern2 = r'([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*)'
        
        matches1 = re.findall(pattern1, text)
        matches2 = re.findall(pattern2, text)
        
        # Combine and deduplicate
        all_matches = list(set(matches1 + matches2))
        
        # Filter out common non-medicine words
        non_medicine_words = {'TABLET', 'CAPSULE', 'SYRUP', 'INJECTION', 'TAKE', 'AFTER', 'FOOD', 'WATER'}
        medicine_names = [match for match in all_matches if match not in non_medicine_words and len(match) > 2]
        
        return medicine_names[:10]  # Limit to 10 medicines
        
    def _generate_prescription_recommendations(self, analysis: Dict) -> List[str]:
        """Generate recommendations based on prescription analysis"""
        recommendations = []
        
        if analysis['not_found']:
            recommendations.append(f"Verify spelling of: {', '.join(analysis['not_found'])}")
            
        if len(analysis['prescription_required']) > 3:
            recommendations.append("Multiple prescription medications - consider drug interactions")
            
        if 'Antibiotic' in analysis['categories']:
            recommendations.append("Ensure full course of antibiotics is completed")
            
        if 'NSAID' in analysis['categories'] and len(analysis['prescription_required']) > 1:
            recommendations.append("NSAID with other medications - monitor for side effects")
            
        if not analysis['found_medicines']:
            recommendations.append("Consider consulting pharmacist for medication verification")
            
        return recommendations
        
    def get_medicine_alternatives(self, medicine_name: str) -> List[MedicineInfo]:
        """Get alternative medicines for a given medicine"""
        medicines = self.analyzer.search_medicines_by_name(medicine_name)
        
        if not medicines:
            return []
            
        original_medicine = medicines[0]
        alternatives = []
        
        # Find medicines with similar usage
        for medicine in self.analyzer.medicines:
            if (medicine.id != original_medicine.id and
                any(usage in original_medicine.used_for for usage in medicine.used_for)):
                alternatives.append(medicine)
                
        # Return top 5 alternatives
        return alternatives[:5]

# Global instance
medicine_recommendation_service = MedicineRecommendationService()

if __name__ == "__main__":
    # Test the service
    service = MedicineRecommendationService()
    
    # Test disease-wise recommendations
    print("🔍 Testing disease-wise recommendations:")
    recommendations = service.get_medicine_recommendations("fever", age=30)
    for rec in recommendations:
        print(f"- {rec.medicine.brand_name}: {rec.confidence_score:.2f}")
        
    # Test treatment plan
    print("\n📋 Testing treatment plan:")
    plan = service.create_treatment_plan("fever", {'age': 30})
    if plan:
        print(f"Disease: {plan.disease}")
        print(f"Medications: {len(plan.primary_medications)}")
        print(f"Prescription required: {plan.prescription_required}")
        
    # Test prescription analysis
    print("\n📄 Testing prescription analysis:")
    prescription = "Paracetamol 500mg - Take twice daily after food\nAmoxicillin 250mg - Take three times daily"
    analysis = service.analyze_prescription(prescription)
    print(f"Found medicines: {len(analysis.get('found_medicines', []))}")
