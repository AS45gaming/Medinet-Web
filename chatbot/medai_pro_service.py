

import json
import re
import spacy
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass, asdict
from enum import Enum
import logging
from datetime import datetime, timedelta
import hashlib

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class RiskLevel(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class AlertType(Enum):
    DRUG_INTERACTION = "drug_interaction"
    DOSAGE_ERROR = "dosage_error"
    ALLERGY_CONFLICT = "allergy_conflict"
    DUPLICATE_MEDICATION = "duplicate_medication"
    SPELLING_MISTAKE = "spelling_mistake"
    LAB_ABNORMALITY = "lab_abnormality"
    HIGH_RISK_PATIENT = "high_risk_patient"

@dataclass
class MedicalAlert:
    """Medical alert with detailed information"""
    alert_type: AlertType
    severity: RiskLevel
    title: str
    description: str
    recommendation: str
    evidence: List[str]
    urgency: str  # "immediate", "urgent", "routine"

@dataclass
class PrescriptionAnalysis:
    """Complete prescription analysis results"""
    original_text: str
    corrected_text: str
    alerts: List[MedicalAlert]
    suggested_alternatives: List[Dict]
    confidence_score: float
    requires_doctor_review: bool

@dataclass
class LabAnalysis:
    """Lab report analysis results"""
    test_name: str
    patient_value: float
    reference_range: Tuple[float, float]
    status: str  # "normal", "low", "high", "critical"
    clinical_significance: str
    recommendations: List[str]
    possible_conditions: List[str]

@dataclass
class RiskAssessment:
    """Comprehensive risk assessment"""
    risk_type: str  # "cardiac", "diabetes", "stroke", "cancer"
    risk_score: float  # 0-100
    risk_level: RiskLevel
    contributing_factors: List[str]
    preventive_measures: List[str]
    monitoring_recommendations: List[str]
    confidence_interval: Tuple[float, float]

@dataclass
class ClinicalAnalysis:
    """Complete clinical analysis response"""
    summary: str
    key_findings: List[str]
    risk_alerts: List[MedicalAlert]
    recommendations: List[str]
    possible_diagnoses: List[Dict[str, Any]]
    risk_assessments: List[RiskAssessment]
    medical_disclaimer: str
    confidence_score: float
    sources_cited: List[str]

class MedAIProService:
    """MedAI Pro - AI-Driven Smart Hospital Assistant"""
    
    def __init__(self):
        self.nlp = None
        try:
            self.nlp = spacy.load("en_core_web_sm")
            logger.info("✅ spaCy NLP model loaded")
        except OSError:
            logger.warning("⚠️ spaCy model not found, using basic text processing")
            self.nlp = None
        
        # Medical knowledge bases
        self.medicine_database = self._load_medicine_database()
        self.drug_interactions = self._load_drug_interactions()
        self.lab_reference_ranges = self._load_lab_references()
        self.allergy_database = self._load_allergy_database()
        
        # Risk assessment models
        self.risk_factors = {
            'cardiac': {
                'age_threshold': 45,
                'bp_systolic_threshold': 140,
                'bp_diastolic_threshold': 90,
                'cholesterol_threshold': 240,
                'bmi_threshold': 30
            },
            'diabetes': {
                'fasting_glucose_threshold': 126,
                'hba1c_threshold': 6.5,
                'bmi_threshold': 25,
                'age_threshold': 40
            },
            'stroke': {
                'bp_systolic_threshold': 140,
                'atrial_fibrillation': True,
                'smoking': True,
                'age_threshold': 55
            }
        }

    def _load_medicine_database(self) -> Dict[str, Dict]:
        """Load comprehensive medicine database"""
        return {
            'metformin': {
                'type': 'antidiabetic',
                'common_dosages': ['500mg', '850mg', '1000mg'],
                'frequency': ['once daily', 'twice daily'],
                'contraindications': ['renal impairment', 'ketoacidosis'],
                'side_effects': ['GI upset', 'lactic acidosis'],
                'alternatives': ['glipizide', 'pioglitazone']
            },
            'lisinopril': {
                'type': 'ace_inhibitor',
                'common_dosages': ['5mg', '10mg', '20mg'],
                'frequency': ['once daily'],
                'contraindications': ['pregnancy', 'angioedema'],
                'side_effects': ['cough', 'hyperkalemia'],
                'alternatives': ['losartan', 'valsartan']
            },
            'atorvastatin': {
                'type': 'statin',
                'common_dosages': ['10mg', '20mg', '40mg', '80mg'],
                'frequency': ['once daily'],
                'contraindications': ['liver disease', 'pregnancy'],
                'side_effects': ['myopathy', 'elevated liver enzymes'],
                'alternatives': ['rosuvastatin', 'pravastatin']
            },
            'amoxicillin': {
                'type': 'penicillin_antibiotic',
                'common_dosages': ['250mg', '500mg', '875mg'],
                'frequency': ['every 8 hours', 'every 12 hours'],
                'contraindications': ['penicillin allergy'],
                'side_effects': ['allergic reaction', 'GI upset'],
                'alternatives': ['azithromycin', 'clarithromycin']
            }
        }

    def _load_drug_interactions(self) -> Dict[str, List[str]]:
        """Load drug interaction database"""
        return {
            'lisinopril': ['potassium supplements', 'nsaids', 'diuretics'],
            'atorvastatin': ['grapefruit juice', 'clarithromycin', 'erythromycin'],
            'metformin': ['contrast dye', 'alcohol'],
            'amoxicillin': ['allopurinol', 'warfarin']
        }

    def _load_lab_references(self) -> Dict[str, Tuple[float, float]]:
        """Load laboratory reference ranges"""
        return {
            'hemoglobin': (12.0, 15.5),
            'white_blood_cells': (4.5, 11.0),
            'platelets': (150, 450),
            'fasting_glucose': (70, 99),
            'hba1c': (4.0, 5.6),
            'total_cholesterol': (0, 200),
            'ldl': (0, 100),
            'hdl': (40, 60),
            'triglycerides': (0, 150),
            'creatinine': (0.6, 1.3),
            'egfr': (90, 120),
            'ast': (10, 40),
            'alt': (7, 56),
            'bilirubin': (0.3, 1.2)
        }

    def _load_allergy_database(self) -> Dict[str, List[str]]:
        """Load allergy cross-reactivity database"""
        return {
            'penicillin': ['amoxicillin', 'ampicillin', 'oxacillin', 'nafcillin'],
            'sulfa': ['sulfamethoxazole', 'sulfonylureas', 'celecoxib'],
            'nsaids': ['ibuprofen', 'naproxen', 'diclofenac', 'celecoxib'],
            'ace_inhibitors': ['lisinopril', 'enalapril', 'ramipril', 'benazepril']
        }

    def analyze_prescription(self, prescription_text: str, patient_allergies: List[str] = None) -> PrescriptionAnalysis:
        """Comprehensive prescription analysis"""
        
        alerts = []
        suggested_alternatives = []
        corrected_text = prescription_text
        confidence_score = 0.85
        
        # Extract medications using NLP or regex
        medications = self._extract_medications(prescription_text)
        
        for med in medications:
            med_name = med.get('name', '').lower()
            dosage = med.get('dosage', '')
            frequency = med.get('frequency', '')
            
            # Check for spelling mistakes
            corrected_name = self._correct_medicine_spelling(med_name)
            if corrected_name != med_name:
                alerts.append(MedicalAlert(
                    alert_type=AlertType.SPELLING_MISTAKE,
                    severity=RiskLevel.MEDIUM,
                    title=f"Possible spelling error: {med_name}",
                    description=f"'{med_name}' may be a misspelling of '{corrected_name}'",
                    recommendation=f"Consider using '{corrected_name}' instead",
                    evidence=[f"Similar medicine found in database: {corrected_name}"],
                    urgency="routine"
                ))
                corrected_text = corrected_text.replace(med_name, corrected_name)
            
            # Check dosage errors
            if corrected_name in self.medicine_database:
                med_info = self.medicine_database[corrected_name]
                if dosage not in med_info['common_dosages']:
                    alerts.append(MedicalAlert(
                        alert_type=AlertType.DOSAGE_ERROR,
                        severity=RiskLevel.HIGH,
                        title=f"Unusual dosage: {dosage}",
                        description=f"{dosage} is not a common dosage for {corrected_name}",
                        recommendation=f"Verify dosage. Common dosages: {', '.join(med_info['common_dosages'])}",
                        evidence=[f"Standard dosages: {med_info['common_dosages']}"],
                        urgency="urgent"
                    ))
            
            # Check for drug interactions
            if corrected_name in self.drug_interactions:
                other_meds = [m['name'] for m in medications if m['name'].lower() != corrected_name]
                interactions = [drug for drug in other_meds if drug.lower() in self.drug_interactions[corrected_name]]
                
                for interaction in interactions:
                    alerts.append(MedicalAlert(
                        alert_type=AlertType.DRUG_INTERACTION,
                        severity=RiskLevel.HIGH,
                        title=f"Drug interaction: {corrected_name} + {interaction}",
                        description=f"Potential interaction between {corrected_name} and {interaction}",
                        recommendation="Monitor for adverse effects or consider alternative",
                        evidence=[f"Known interaction documented in medical literature"],
                        urgency="urgent"
                    ))
            
            # Check for allergy conflicts
            if patient_allergies:
                for allergy in patient_allergies:
                    if allergy.lower() in self.allergy_database:
                        cross_reactive = self.allergy_database[allergy.lower()]
                        if corrected_name in cross_reactive:
                            alerts.append(MedicalAlert(
                                alert_type=AlertType.ALLERGY_CONFLICT,
                                severity=RiskLevel.CRITICAL,
                                title=f"Allergy conflict: {corrected_name}",
                                description=f"Patient allergic to {allergy}, cross-reactive with {corrected_name}",
                                recommendation=f"Avoid {corrected_name}. Consider: {', '.join(self.medicine_database.get(corrected_name, {}).get('alternatives', []))}",
                                evidence=[f"Cross-reactivity documented for {allergy} allergy"],
                                urgency="immediate"
                            ))
        
        # Check for duplicate medications
        med_names = [med['name'].lower() for med in medications]
        duplicates = [name for name in set(med_names) if med_names.count(name) > 1]
        
        for duplicate in duplicates:
            alerts.append(MedicalAlert(
                alert_type=AlertType.DUPLICATE_MEDICATION,
                severity=RiskLevel.MEDIUM,
                title=f"Duplicate medication: {duplicate}",
                description=f"Multiple prescriptions for {duplicate} detected",
                recommendation="Consolidate into single prescription",
                evidence=[f"Found {med_names.count(duplicate)} instances of {duplicate}"],
                urgency="routine"
            ))
        
        requires_doctor_review = any(alert.severity == RiskLevel.CRITICAL for alert in alerts)
        
        return PrescriptionAnalysis(
            original_text=prescription_text,
            corrected_text=corrected_text,
            alerts=alerts,
            suggested_alternatives=suggested_alternatives,
            confidence_score=confidence_score,
            requires_doctor_review=requires_doctor_review
        )

    def analyze_lab_results(self, lab_data: Dict[str, float]) -> List[LabAnalysis]:
        """Comprehensive lab results analysis"""
        
        analyses = []
        
        for test_name, value in lab_data.items():
            if test_name.lower() in self.lab_reference_ranges:
                ref_min, ref_max = self.lab_reference_ranges[test_name.lower()]
                
                if value < ref_min:
                    status = "low"
                elif value > ref_max:
                    status = "high"
                else:
                    status = "normal"
                
                clinical_significance = self._get_clinical_significance(test_name, status, value)
                recommendations = self._get_lab_recommendations(test_name, status, value)
                possible_conditions = self._get_possible_conditions(test_name, status, value)
                
                analyses.append(LabAnalysis(
                    test_name=test_name,
                    patient_value=value,
                    reference_range=(ref_min, ref_max),
                    status=status,
                    clinical_significance=clinical_significance,
                    recommendations=recommendations,
                    possible_conditions=possible_conditions
                ))
        
        return analyses

    def assess_risk_factors(self, patient_data: Dict[str, Any]) -> List[RiskAssessment]:
        """Comprehensive risk assessment"""
        
        assessments = []
        age = patient_data.get('age', 0)
        
        # Cardiac risk assessment
        cardiac_score = self._calculate_cardiac_risk(patient_data)
        if cardiac_score > 20:
            assessments.append(RiskAssessment(
                risk_type="cardiac",
                risk_score=cardiac_score,
                risk_level=self._get_risk_level(cardiac_score),
                contributing_factors=self._get_cardiac_risk_factors(patient_data),
                preventive_measures=[
                    "Regular exercise (150 min/week moderate intensity)",
                    "Heart-healthy diet (Mediterranean style)",
                    "Blood pressure control",
                    "Cholesterol management",
                    "Smoking cessation",
                    "Weight management"
                ],
                monitoring_recommendations=[
                    "Annual cardiac evaluation",
                    "Regular blood pressure monitoring",
                    "Lipid profile every 3-5 years",
                    "ECG every 2-3 years"
                ],
                confidence_interval=(cardiac_score - 5, cardiac_score + 5)
            ))
        
        # Diabetes risk assessment
        diabetes_score = self._calculate_diabetes_risk(patient_data)
        if diabetes_score > 15:
            assessments.append(RiskAssessment(
                risk_type="diabetes",
                risk_score=diabetes_score,
                risk_level=self._get_risk_level(diabetes_score),
                contributing_factors=self._get_diabetes_risk_factors(patient_data),
                preventive_measures=[
                    "Weight management",
                    "Regular physical activity",
                    "Healthy diet (low refined carbs)",
                    "Regular screening",
                    "Stress management"
                ],
                monitoring_recommendations=[
                    "Annual fasting glucose",
                    "HbA1c every 3 years",
                    "Regular weight monitoring"
                ],
                confidence_interval=(diabetes_score - 3, diabetes_score + 3)
            ))
        
        return assessments

    def analyze_pdf_medical_content(self, pdf_text: str, user_query: str) -> ClinicalAnalysis:
        """Analyze PDF medical encyclopedia content and answer user queries"""
        
        # Extract relevant sections based on query
        relevant_sections = self._extract_relevant_sections(pdf_text, user_query)
        
        # Generate comprehensive analysis
        summary = self._generate_medical_summary(relevant_sections, user_query)
        key_findings = self._extract_key_findings(relevant_sections)
        risk_alerts = self._identify_risk_factors_from_text(relevant_sections)
        recommendations = self._generate_medical_recommendations(relevant_sections, user_query)
        possible_diagnoses = self._suggest_possible_diagnoses(relevant_sections)
        
        return ClinicalAnalysis(
            summary=summary,
            key_findings=key_findings,
            risk_alerts=risk_alerts,
            recommendations=recommendations,
            possible_diagnoses=possible_diagnoses,
            risk_assessments=[],
            medical_disclaimer="This analysis is for informational purposes only and does not replace professional medical advice. Always consult with a qualified healthcare provider for diagnosis and treatment.",
            confidence_score=0.85,
            sources_cited=["Medical Encyclopedia PDF", "Clinical Guidelines"]
        )

    def _extract_medications(self, text: str) -> List[Dict[str, str]]:
        """Extract medication information from text"""
        medications = []
        
        # Simple regex pattern for medication extraction
        med_pattern = r'(\w+)\s+(\d+m[gG])\s*(?:once|twice|three times)?\s*(?:daily|weekly|monthly)?'
        matches = re.findall(med_pattern, text, re.IGNORECASE)
        
        for match in matches:
            medications.append({
                'name': match[0],
                'dosage': match[1]
            })
        
        return medications

    def _correct_medicine_spelling(self, medicine_name: str) -> str:
        """Correct medicine spelling using database"""
        medicine_name = medicine_name.lower()
        
        # Simple fuzzy matching
        for db_name in self.medicine_database.keys():
            if self._string_similarity(medicine_name, db_name) > 0.8:
                return db_name
        
        return medicine_name

    def _string_similarity(self, str1: str, str2: str) -> float:
        """Calculate string similarity using Levenshtein distance"""
        len1, len2 = len(str1), len(str2)
        if len1 == 0: return len2
        if len2 == 0: return len1
        
        # Simple similarity calculation
        common_chars = set(str1) & set(str2)
        similarity = len(common_chars) / max(len(set(str1)), len(set(str2)))
        return similarity

    def _get_clinical_significance(self, test_name: str, status: str, value: float) -> str:
        """Get clinical significance for lab results"""
        significance_map = {
            'hemoglobin': {
                'low': "May indicate anemia, causing fatigue and weakness",
                'high': "May indicate dehydration or polycythemia"
            },
            'fasting_glucose': {
                'low': "May indicate hypoglycemia, causing dizziness and confusion",
                'high': "May indicate diabetes or prediabetes"
            },
            'hba1c': {
                'low': "May indicate recent blood loss or hemoglobin variants",
                'high': "Indicates poor blood sugar control over past 2-3 months"
            }
        }
        
        return significance_map.get(test_name.lower(), {}).get(status, "Abnormal result requires medical evaluation")

    def _get_lab_recommendations(self, test_name: str, status: str, value: float) -> List[str]:
        """Get recommendations for lab abnormalities"""
        recommendations_map = {
            'hemoglobin': {
                'low': ["Increase iron-rich foods", "Consider iron supplements", "Follow up with healthcare provider"],
                'high': ["Ensure adequate hydration", "Follow up for further evaluation"]
            },
            'fasting_glucose': {
                'high': ["Reduce sugar intake", "Increase physical activity", "Consider diabetes screening", "Follow up with healthcare provider"]
            },
            'hba1c': {
                'high': ["Improve blood sugar control", "Review diabetes management", "Regular monitoring", "Dietary modifications"]
            }
        }
        
        return recommendations_map.get(test_name.lower(), {}).get(status, ["Consult healthcare provider for interpretation"])

    def _get_possible_conditions(self, test_name: str, status: str, value: float) -> List[str]:
        """Get possible conditions based on lab results"""
        conditions_map = {
            'hemoglobin': {
                'low': ["Iron deficiency anemia", "Vitamin B12 deficiency", "Chronic disease"],
                'high': ["Dehydration", "Polycythemia vera", "Lung disease"]
            },
            'fasting_glucose': {
                'high': ["Type 2 diabetes", "Prediabetes", "Metabolic syndrome"]
            },
            'hba1c': {
                'high': ["Uncontrolled diabetes", "Poor glycemic control"]
            }
        }
        
        return conditions_map.get(test_name.lower(), {}).get(status, ["Requires medical evaluation"])

    def _calculate_cardiac_risk(self, patient_data: Dict[str, Any]) -> float:
        """Calculate cardiac risk score"""
        score = 0
        
        age = patient_data.get('age', 0)
        if age > 45:
            score += min((age - 45) * 2, 30)
        
        if patient_data.get('smoking', False):
            score += 25
        
        if patient_data.get('diabetes', False):
            score += 20
        
        if patient_data.get('hypertension', False):
            score += 15
        
        bmi = patient_data.get('bmi', 0)
        if bmi > 30:
            score += 10
        
        return min(score, 100)

    def _calculate_diabetes_risk(self, patient_data: Dict[str, Any]) -> float:
        """Calculate diabetes risk score"""
        score = 0
        
        age = patient_data.get('age', 0)
        if age > 40:
            score += min((age - 40) * 1.5, 25)
        
        bmi = patient_data.get('bmi', 0)
        if bmi > 25:
            score += min((bmi - 25) * 3, 30)
        
        if patient_data.get('family_history_diabetes', False):
            score += 20
        
        if patient_data.get('sedentary_lifestyle', False):
            score += 15
        
        return min(score, 100)

    def _get_risk_level(self, score: float) -> RiskLevel:
        """Get risk level based on score"""
        if score >= 70:
            return RiskLevel.HIGH
        elif score >= 40:
            return RiskLevel.MEDIUM
        else:
            return RiskLevel.LOW

    def _get_cardiac_risk_factors(self, patient_data: Dict[str, Any]) -> List[str]:
        """Get cardiac risk factors"""
        factors = []
        if patient_data.get('age', 0) > 45:
            factors.append(f"Age: {patient_data.get('age', 0)} years")
        if patient_data.get('smoking', False):
            factors.append("Current smoker")
        if patient_data.get('hypertension', False):
            factors.append("Hypertension")
        if patient_data.get('diabetes', False):
            factors.append("Diabetes")
        if patient_data.get('bmi', 0) > 30:
            factors.append(f"Obesity (BMI: {patient_data.get('bmi', 0)})")
        return factors

    def _get_diabetes_risk_factors(self, patient_data: Dict[str, Any]) -> List[str]:
        """Get diabetes risk factors"""
        factors = []
        if patient_data.get('age', 0) > 40:
            factors.append(f"Age: {patient_data.get('age', 0)} years")
        if patient_data.get('bmi', 0) > 25:
            factors.append(f"Overweight (BMI: {patient_data.get('bmi', 0)})")
        if patient_data.get('family_history_diabetes', False):
            factors.append("Family history of diabetes")
        if patient_data.get('sedentary_lifestyle', False):
            factors.append("Sedentary lifestyle")
        return factors

    def _extract_relevant_sections(self, pdf_text: str, query: str) -> str:
        """Extract relevant sections from PDF based on query"""
        # Simple keyword-based extraction
        query_words = query.lower().split()
        sentences = pdf_text.split('.')
        
        relevant_sentences = []
        for sentence in sentences:
            sentence_lower = sentence.lower()
            if any(word in sentence_lower for word in query_words):
                relevant_sentences.append(sentence.strip())
        
        return '. '.join(relevant_sentences[:5])  # Return top 5 relevant sentences

    def _generate_medical_summary(self, relevant_sections: str, query: str) -> str:
        """Generate medical summary based on relevant sections"""
        if not relevant_sections.strip():
            return f"No specific information found for '{query}' in the medical encyclopedia."
        
        return f"Based on the medical encyclopedia analysis for '{query}': {relevant_sections[:500]}..."

    def _extract_key_findings(self, text: str) -> List[str]:
        """Extract key medical findings from text"""
        findings = []
        
        # Simple pattern matching for medical findings
        patterns = [
            r'(symptoms? include[s]?:?\s*([^\.]+))',
            r'(diagnosis:?\s*([^\.]+))',
            r'(treatment:?\s*([^\.]+))',
            r'(causes?:?\s*([^\.]+))'
        ]
        
        for pattern in patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            findings.extend(matches[:2])  # Limit to avoid too many findings
        
        return findings[:5]  # Return top 5 findings

    def _identify_risk_factors_from_text(self, text: str) -> List[MedicalAlert]:
        """Identify risk factors from medical text"""
        alerts = []
        
        risk_keywords = {
            'high risk': ['high risk', 'dangerous', 'severe', 'critical'],
            'medium risk': ['moderate risk', 'caution', 'monitor'],
            'emergency': ['emergency', 'immediate', 'urgent', 'seek medical attention']
        }
        
        for risk_level, keywords in risk_keywords.items():
            for keyword in keywords:
                if keyword in text.lower():
                    alerts.append(MedicalAlert(
                        alert_type=AlertType.HIGH_RISK_PATIENT,
                        severity=RiskLevel.HIGH if 'high' in risk_level else RiskLevel.MEDIUM,
                        title=f"Risk factor identified: {keyword}",
                        description=f"Text contains risk indicator: {keyword}",
                        recommendation="Consult healthcare provider for evaluation",
                        evidence=[f"Found '{keyword}' in medical text"],
                        urgency="urgent" if 'emergency' in risk_level else "routine"
                    ))
        
        return alerts

    def _generate_medical_recommendations(self, text: str, query: str) -> List[str]:
        """Generate medical recommendations based on analysis"""
        recommendations = []
        
        # Basic recommendation patterns
        if 'symptom' in query.lower():
            recommendations.append("Monitor symptoms and seek medical attention if they worsen")
        
        if 'treatment' in query.lower():
            recommendations.append("Follow prescribed treatment plan and attend follow-up appointments")
        
        if 'diagnosis' in query.lower():
            recommendations.append("Confirm diagnosis with qualified healthcare provider")
        
        # Add general recommendations
        recommendations.extend([
            "Maintain regular medical check-ups",
            "Follow medication schedule as prescribed",
            "Report any side effects to your healthcare provider"
        ])
        
        return recommendations[:5]  # Return top 5 recommendations

    def _suggest_possible_diagnoses(self, text: str) -> List[Dict[str, Any]]:
        """Suggest possible diagnoses based on text analysis"""
        diagnoses = []
        
        # Simple pattern matching for conditions
        condition_patterns = [
            (r'(diabetes|type 2 diabetes)', 'Metabolic disorder', 0.7),
            (r'(hypertension|high blood pressure)', 'Cardiovascular condition', 0.8),
            (r'(anemia|low hemoglobin)', 'Blood disorder', 0.6),
            (r'(infection|bacterial|viral)', 'Infectious disease', 0.5)
        ]
        
        for pattern, condition, confidence in condition_patterns:
            if re.search(pattern, text, re.IGNORECASE):
                diagnoses.append({
                    'condition': condition,
                    'confidence': confidence,
                    'evidence': f"Pattern matched: {pattern}",
                    'requires_confirmation': True
                })
        
        return diagnoses[:3]  # Return top 3 possibilities

# Global instance
medai_pro_service = MedAIProService()
