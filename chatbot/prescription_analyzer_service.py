"""
Prescription Analyzer Service
Advanced prescription analysis with OCR integration and medicine database validation
"""

import os
import json
import re
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import base64
from PIL import Image
import io

from medicine_pdf_analyzer import MedicinePDFAnalyzer, MedicineInfo
from medicine_recommendation_service import MedicineRecommendationService

@dataclass
class PrescriptionAnalysisResult:
    """Data class for prescription analysis results"""
    success: bool
    confidence_score: float
    extracted_text: str
    identified_medicines: List[Dict]
    dosage_instructions: List[Dict]
    warnings: List[str]
    recommendations: List[str]
    drug_interactions: List[str]
    prescription_validity: str
    requires_doctor_consultation: bool
    analysis_timestamp: str

@dataclass
class DosageInstruction:
    """Data class for dosage instructions"""
    medicine_name: str
    strength: str
    frequency: str
    timing: str
    duration: str
    special_instructions: str

class PrescriptionAnalyzerService:
    """Advanced prescription analysis service"""
    
    def __init__(self):
        self.medicine_service = MedicineRecommendationService()
        self.analyzer = self.medicine_service.analyzer
        
        # Common dosage patterns
        self.dosage_patterns = {
            'frequency': [
                r'(\d+)\s*times?\s*(?:daily|day)',
                r'(once|twice|thrice)\s*daily',
                r'every\s*(\d+)\s*hours?',
                r'(\d+)\s*-\s*(\d+)\s*times?\s*daily'
            ],
            'timing': [
                r'(before|after)\s*(food|meals)',
                r'(morning|evening|night)',
                r'(with|without)\s*food',
                r'at\s*bedtime'
            ],
            'duration': [
                r'for\s*(\d+)\s*(days|weeks|months)',
                r'(\d+)\s*-\s*(\d+)\s*(days|weeks|months)',
                r'until\s*finished',
                r'complete\s*course'
            ],
            'strength': [
                r'(\d+(?:\.\d+)?)\s*(mg|mcg|g|ml|units?)',
                r'(\d+(?:\.\d+)?)\s*%?\s*(tablet|capsule|syrup|injection)'
            ]
        }
        
        # Warning keywords
        self.warning_keywords = [
            'caution', 'warning', 'danger', 'allergy', 'contraindicated',
            'pregnancy', 'lactation', 'pediatric', 'elderly'
        ]
        
    def analyze_prescription_image(self, image_data: bytes) -> PrescriptionAnalysisResult:
        """Analyze prescription from image data"""
        try:
            # For now, simulate OCR (in production, integrate with Tesseract or cloud OCR)
            extracted_text = self._simulate_ocr_extraction(image_data)
            
            if not extracted_text.strip():
                return self._create_error_result("Could not extract text from image")
                
            return self.analyze_prescription_text(extracted_text)
            
        except Exception as e:
            return self._create_error_result(f"Image processing error: {str(e)}")
            
    def analyze_prescription_text(self, prescription_text: str) -> PrescriptionAnalysisResult:
        """Analyze prescription from text"""
        try:
            # Clean and normalize text
            cleaned_text = self._clean_text(prescription_text)
            
            # Extract medicines and dosages
            medicines = self._extract_medicines_with_dosage(cleaned_text)
            
            if not medicines:
                return self._create_error_result("No medicines found in prescription")
                
            # Validate medicines against database
            validated_medicines = self._validate_medicines(medicines)
            
            # Extract dosage instructions
            dosage_instructions = self._extract_dosage_instructions(cleaned_text, validated_medicines)
            
            # Check for drug interactions
            interactions = self._check_drug_interactions(validated_medicines)
            
            # Generate warnings and recommendations
            warnings = self._generate_warnings(validated_medicines, cleaned_text)
            recommendations = self._generate_recommendations(validated_medicines, interactions)
            
            # Assess prescription validity
            validity_score = self._assess_prescription_validity(validated_medicines, warnings)
            
            # Determine if doctor consultation is needed
            requires_consultation = self._requires_doctor_consultation(validated_medicines, warnings, interactions)
            
            return PrescriptionAnalysisResult(
                success=True,
                confidence_score=self._calculate_overall_confidence(validated_medicines),
                extracted_text=cleaned_text,
                identified_medicines=validated_medicines,
                dosage_instructions=[self._dosage_to_dict(d) for d in dosage_instructions],
                warnings=warnings,
                recommendations=recommendations,
                drug_interactions=interactions,
                prescription_validity=validity_score,
                requires_doctor_consultation=requires_consultation,
                analysis_timestamp=datetime.now().isoformat()
            )
            
        except Exception as e:
            return self._create_error_result(f"Analysis error: {str(e)}")
            
    def _simulate_ocr_extraction(self, image_data: bytes) -> str:
        """Simulate OCR extraction (replace with actual OCR in production)"""
        # For demo purposes, return a sample prescription text
        # In production, integrate with Tesseract, Google Vision API, or AWS Textract
        return """
        Dr. Smith's Prescription
        
        Patient: John Doe
        Date: 15/02/2026
        
        Rx:
        1. Paracetamol 500mg - Take 1 tablet twice daily after food for 5 days
        2. Amoxicillin 250mg - Take 1 capsule three times daily for 7 days
        3. Ibuprofen 400mg - Take 1 tablet twice daily after food for 3 days
        
        Instructions:
        - Complete full course of antibiotics
        - Take with food to avoid stomach upset
        - Consult if no improvement in 48 hours
        
        Dr. Smith
        Medical License: MD12345
        """
        
    def _clean_text(self, text: str) -> str:
        """Clean and normalize prescription text"""
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Convert to lowercase for processing but preserve case for medicine names
        lines = text.split('\n')
        cleaned_lines = []
        
        for line in lines:
            line = line.strip()
            if line and not line.startswith(('Dr.', 'Patient:', 'Date:', 'Instructions:')):
                cleaned_lines.append(line)
                
        return ' '.join(cleaned_lines)
        
    def _extract_medicines_with_dosage(self, text: str) -> List[Dict]:
        """Extract medicines with dosage information"""
        medicines = []
        
        # Pattern for medicine name with strength
        medicine_pattern = r'([A-Z][a-zA-Z\s]+?)\s*(\d+(?:\.\d+)?)\s*(mg|mcg|g|ml|units?)'
        
        matches = re.finditer(medicine_pattern, text, re.IGNORECASE)
        
        for match in matches:
            medicine_name = match.group(1).strip()
            strength = f"{match.group(2)} {match.group(3)}"
            
            # Extract the rest of the line for instructions
            start_pos = match.end()
            end_pos = text.find('\n', start_pos)
            if end_pos == -1:
                end_pos = len(text)
                
            instructions = text[start_pos:end_pos].strip()
            
            medicines.append({
                'name': medicine_name,
                'strength': strength,
                'instructions': instructions,
                'full_text': match.group(0) + instructions
            })
            
        return medicines
        
    def _validate_medicines(self, medicines: List[Dict]) -> List[Dict]:
        """Validate medicines against database"""
        validated = []
        
        for medicine in medicines:
            # Search in database
            db_medicines = self.analyzer.search_medicines_by_name(medicine['name'])
            
            if db_medicines:
                best_match = db_medicines[0]
                validated.append({
                    'name': medicine['name'],
                    'database_match': best_match.brand_name,
                    'generic_name': best_match.generic_name,
                    'category': best_match.category,
                    'strength': medicine['strength'],
                    'prescription_required': best_match.prescription_required,
                    'used_for': best_match.used_for,
                    'found_in_database': True,
                    'confidence': 0.9 if medicine['name'].lower() == best_match.brand_name.lower() else 0.7
                })
            else:
                validated.append({
                    'name': medicine['name'],
                    'database_match': None,
                    'generic_name': None,
                    'category': 'Unknown',
                    'strength': medicine['strength'],
                    'prescription_required': True,  # Default to prescription required
                    'used_for': [],
                    'found_in_database': False,
                    'confidence': 0.3
                })
                
        return validated
        
    def _extract_dosage_instructions(self, text: str, medicines: List[Dict]) -> List[DosageInstruction]:
        """Extract detailed dosage instructions"""
        instructions = []
        
        for medicine in medicines:
            medicine_text = medicine.get('instructions', '')
            
            # Extract frequency
            frequency = self._extract_pattern(medicine_text, self.dosage_patterns['frequency'], 'twice daily')
            
            # Extract timing
            timing = self._extract_pattern(medicine_text, self.dosage_patterns['timing'], 'with food')
            
            # Extract duration
            duration = self._extract_pattern(medicine_text, self.dosage_patterns['duration'], '5 days')
            
            # Extract special instructions
            special_instructions = self._extract_special_instructions(medicine_text)
            
            dosage = DosageInstruction(
                medicine_name=medicine['name'],
                strength=medicine['strength'],
                frequency=frequency,
                timing=timing,
                duration=duration,
                special_instructions=special_instructions
            )
            
            instructions.append(dosage)
            
        return instructions
        
    def _extract_pattern(self, text: str, patterns: List[str], default: str) -> str:
        """Extract information using regex patterns"""
        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(0)
        return default
        
    def _extract_special_instructions(self, text: str) -> str:
        """Extract special instructions from text"""
        special_keywords = ['caution', 'warning', 'note', 'important', 'avoid']
        
        for keyword in special_keywords:
            if keyword.lower() in text.lower():
                # Extract the sentence containing the keyword
                sentences = re.split(r'[.!?]', text)
                for sentence in sentences:
                    if keyword.lower() in sentence.lower():
                        return sentence.strip()
                        
        return "No special instructions found"
        
    def _check_drug_interactions(self, medicines: List[Dict]) -> List[str]:
        """Check for potential drug interactions"""
        interactions = []
        categories = [m['category'] for m in medicines if m['found_in_database']]
        
        # Common interaction checks
        if 'NSAID' in categories and 'Antibiotic' in categories:
            interactions.append("NSAID with Antibiotic: Monitor for stomach irritation")
            
        if 'Antibiotic' in categories and 'Antidiabetic' in categories:
            interactions.append("Antibiotic with Antidiabetic: Monitor blood glucose levels")
            
        if len([c for c in categories if c == 'Antibiotic']) > 1:
            interactions.append("Multiple antibiotics: Risk of reduced effectiveness")
            
        return interactions
        
    def _generate_warnings(self, medicines: List[Dict], text: str) -> List[str]:
        """Generate warnings for the prescription"""
        warnings = []
        
        # Check for prescription-only medicines
        prescription_meds = [m for m in medicines if m['prescription_required']]
        if prescription_meds:
            warnings.append(f"Contains {len(prescription_meds)} prescription-only medication(s)")
            
        # Check for unknown medicines
        unknown_meds = [m for m in medicines if not m['found_in_database']]
        if unknown_meds:
            warnings.append(f"Unknown medicines found: {', '.join([m['name'] for m in unknown_meds])}")
            
        # Check for warning keywords in text
        for keyword in self.warning_keywords:
            if keyword.lower() in text.lower():
                warnings.append(f"Warning keyword detected: {keyword}")
                
        return warnings
        
    def _generate_recommendations(self, medicines: List[Dict], interactions: List[str]) -> List[str]:
        """Generate recommendations for the prescription"""
        recommendations = []
        
        # General recommendations
        recommendations.append("Follow dosage instructions exactly as prescribed")
        recommendations.append("Complete full course of antibiotics if prescribed")
        recommendations.append("Store medicines in a cool, dry place")
        
        # Specific recommendations based on medicines
        categories = [m['category'] for m in medicines if m['found_in_database']]
        
        if 'NSAID' in categories:
            recommendations.append("Take NSAIDs with food to prevent stomach irritation")
            
        if 'Antibiotic' in categories:
            recommendations.append("Take probiotics 2 hours after antibiotic dose")
            recommendations.append("Avoid dairy products within 2 hours of antibiotics")
            
        if interactions:
            recommendations.append("Monitor for side effects due to potential drug interactions")
            
        return recommendations
        
    def _assess_prescription_validity(self, medicines: List[Dict], warnings: List[str]) -> str:
        """Assess the validity of the prescription"""
        score = 100
        
        # Deduct points for issues
        unknown_meds = [m for m in medicines if not m['found_in_database']]
        if unknown_meds:
            score -= len(unknown_meds) * 20
            
        score -= len(warnings) * 10
        
        if score >= 80:
            return "Valid prescription"
        elif score >= 60:
            return "Prescription needs review"
        else:
            return "Prescription requires immediate medical consultation"
            
    def _requires_doctor_consultation(self, medicines: List[Dict], warnings: List[str], interactions: List[str]) -> bool:
        """Determine if doctor consultation is required"""
        # Require consultation for:
        # - Unknown medicines
        # - Multiple prescription medications
        # - Significant interactions
        # - High number of warnings
        
        unknown_meds = [m for m in medicines if not m['found_in_database']]
        prescription_meds = [m for m in medicines if m['prescription_required']]
        
        if unknown_meds:
            return True
            
        if len(prescription_meds) > 2:
            return True
            
        if len(interactions) > 1:
            return True
            
        if len(warnings) > 3:
            return True
            
        return False
        
    def _calculate_overall_confidence(self, medicines: List[Dict]) -> float:
        """Calculate overall confidence score"""
        if not medicines:
            return 0.0
            
        total_confidence = sum(m.get('confidence', 0.5) for m in medicines)
        return min(1.0, total_confidence / len(medicines))
        
    def _dosage_to_dict(self, dosage: DosageInstruction) -> Dict:
        """Convert DosageInstruction to dictionary"""
        return {
            'medicine_name': dosage.medicine_name,
            'strength': dosage.strength,
            'frequency': dosage.frequency,
            'timing': dosage.timing,
            'duration': dosage.duration,
            'special_instructions': dosage.special_instructions
        }
        
    def _create_error_result(self, error_message: str) -> PrescriptionAnalysisResult:
        """Create error result"""
        return PrescriptionAnalysisResult(
            success=False,
            confidence_score=0.0,
            extracted_text="",
            identified_medicines=[],
            dosage_instructions=[],
            warnings=[error_message],
            recommendations=["Please consult a healthcare professional"],
            drug_interactions=[],
            prescription_validity="Invalid",
            requires_doctor_consultation=True,
            analysis_timestamp=datetime.now().isoformat()
        )

# Global instance
prescription_analyzer_service = PrescriptionAnalyzerService()

if __name__ == "__main__":
    # Test the service
    service = PrescriptionAnalyzerService()
    
    # Test text analysis
    test_prescription = """
    Paracetamol 500mg - Take 1 tablet twice daily after food for 5 days
    Amoxicillin 250mg - Take 1 capsule three times daily for 7 days
    """
    
    result = service.analyze_prescription_text(test_prescription)
    print(f"Analysis successful: {result.success}")
    print(f"Medicines found: {len(result.identified_medicines)}")
    print(f"Warnings: {len(result.warnings)}")
    print(f"Requires consultation: {result.requires_doctor_consultation}")
