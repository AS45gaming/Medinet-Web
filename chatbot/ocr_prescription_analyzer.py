"""
OCR Prescription Analysis System
Advanced OCR and prescription interpretation with safety features
"""

import re
import json
import base64
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import pytesseract
from PIL import Image
import io

@dataclass
class PrescriptionData:
    """Structured prescription data"""
    doctor_name: str
    hospital: str
    prescription_date: str
    medicines: List[Dict]
    patient_name: Optional[str] = ""
    patient_age: Optional[int] = None
    patient_gender: Optional[str] = ""
    notes: str = ""

@dataclass
class MedicineInfo:
    """Medicine information from prescription"""
    name: str
    dosage: str
    frequency: str
    duration: str
    instructions: str = ""
    route: str = "oral"  # oral, topical, injection, etc.

class OCRPrescriptionAnalyzer:
    """Advanced OCR prescription analysis system"""
    
    def __init__(self):
        # Common medicine name patterns
        self.MEDICINE_PATTERNS = {
            'painkillers': [
                r'paracetamol|acetaminophen|tylenol|crocin|calpol',
                r'ibuprofen|advil|motrin|brufen',
                r'aspirin|ecotrin|disprin',
                r'naproxen|aleve',
                r'diclofenac|voltaren'
            ],
            'antibiotics': [
                r'amoxicillin|amoxil|augmentin',
                r'azithromycin|azithral|zithromax',
                r'ciprofloxacin|cipro',
                r'doxycycline|doxy',
                r'cephalexin|keflex',
                r'clarithromycin|klaricid'
            ],
            'diabetes': [
                r'metformin|glucophage|glyciphage',
                r'glimepiride|amaryl',
                r'insulin|lantus|actrapid',
                r'pioglitazone|actos'
            ],
            'blood_pressure': [
                r'atenolol|tenormin',
                r'amlodipine|amlopres',
                r'losartan|cozaar',
                r'hydrochlorothiazide|hctz',
                r'lisinopril|zestril'
            ],
            'vitamins': [
                r'vitamin\s+c|ascorbic\s+acid',
                r'vitamin\s+d|cholecalciferol',
                r'vitamin\s+b12|cobalamin',
                r'calcium|calci',
                r'iron|ferrous',
                r'zinc|zinc\s+gluconate'
            ]
        }
        
        # Dosage patterns
        self.DOSAGE_PATTERNS = [
            r'(\d+)\s*mg',
            r'(\d+)\s*mcg',
            r'(\d+)\s*gm|g',
            r'(\d+)\s*ml',
            r'(\d+)\s*iu',
            r'(\d+/\d+)\s*mg',  # Combination doses
            r'(\d+\.?\d*)\s*mg'  # Decimal doses
        ]
        
        # Frequency patterns
        self.FREQUENCY_PATTERNS = {
            'daily': [r'once\s*daily|qd|od', r'1\s*time\s*daily'],
            'twice_daily': [r'twice\s*daily|bid|bd', r'2\s*time\s*daily'],
            'three_times_daily': [r'three\s*time\s*daily|tid|td', r'3\s*time\s*daily'],
            'four_times_daily': [r'four\s*time\s*daily|qid|qd', r'4\s*time\s*daily'],
            'as_needed': [r'as\s*needed|prn|sos', r'when\s*required'],
            'weekly': [r'once\s*weekly|qw', r'weekly'],
            'monthly': [r'once\s*monthly|qm', r'monthly']
        }
        
        # Duration patterns
        self.DURATION_PATTERNS = [
            r'(\d+)\s*days?',
            r'(\d+)\s*weeks?',
            r'(\d+)\s*months?',
            r'(\d+)\s*year[s]?',
            r'continue|until\s+finished',
            r'as\s+directed'
        ]
        
        # Common medical abbreviations
        self.MEDICAL_ABBREVIATIONS = {
            'qd': 'once daily',
            'bid': 'twice daily',
            'tid': 'three times daily',
            'qid': 'four times daily',
            'prn': 'as needed',
            'sos': 'as needed',
            'hs': 'at bedtime',
            'ac': 'before meals',
            'pc': 'after meals',
            'od': 'once daily',
            'bd': 'twice daily',
            'td': 'three times daily',
            'qd': 'four times daily'
        }

    def analyze_prescription_image(self, image_data: bytes) -> Dict:
        """Analyze prescription image using OCR"""
        try:
            # Convert bytes to PIL Image
            image = Image.open(io.BytesIO(image_data))
            
            # Preprocess image for better OCR
            processed_image = self._preprocess_image(image)
            
            # Extract text using OCR
            extracted_text = pytesseract.image_to_string(
                processed_image, 
                lang='eng',
                config='--psm 6 --oem 3'
            )
            
            # Parse the extracted text
            prescription_data = self._parse_prescription_text(extracted_text)
            
            # Validate and enhance the data
            validated_data = self._validate_prescription_data(prescription_data)
            
            return {
                'success': True,
                'extracted_text': extracted_text,
                'prescription_data': validated_data,
                'confidence': self._calculate_ocr_confidence(extracted_text),
                'warnings': self._generate_warnings(validated_data)
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'message': 'Failed to analyze prescription image'
            }

    def _preprocess_image(self, image: Image.Image) -> Image.Image:
        """Preprocess image for better OCR accuracy"""
        # Convert to grayscale
        if image.mode != 'L':
            image = image.convert('L')
        
        # Increase contrast
        from PIL import ImageEnhance
        enhancer = ImageEnhance.Contrast(image)
        image = enhancer.enhance(2.0)
        
        # Increase sharpness
        enhancer = ImageEnhance.Sharpness(image)
        image = enhancer.enhance(1.5)
        
        # Resize for better OCR (scale up)
        width, height = image.size
        image = image.resize((width * 2, height * 2), Image.Resampling.LANCZOS)
        
        return image

    def _parse_prescription_text(self, text: str) -> PrescriptionData:
        """Parse OCR text to extract prescription information"""
        lines = [line.strip() for line in text.split('\n') if line.strip()]
        
        prescription = PrescriptionData(
            doctor_name="",
            hospital="",
            prescription_date="",
            medicines=[],
            notes=""
        )
        
        # Extract doctor information
        prescription.doctor_name = self._extract_doctor_name(lines)
        
        # Extract hospital/clinic name
        prescription.hospital = self._extract_hospital_name(lines)
        
        # Extract date
        prescription.prescription_date = self._extract_date(lines)
        
        # Extract patient information
        prescription.patient_name = self._extract_patient_name(lines)
        prescription.patient_age = self._extract_patient_age(lines)
        prescription.patient_gender = self._extract_patient_gender(lines)
        
        # Extract medicines
        prescription.medicines = self._extract_medicines(lines)
        
        # Extract notes
        prescription.notes = self._extract_notes(lines)
        
        return prescription

    def _extract_doctor_name(self, lines: List[str]) -> str:
        """Extract doctor name from prescription lines"""
        doctor_patterns = [
            r'dr\.?\s*([a-z\s]+)',
            r'doctor\s*([a-z\s]+)',
            r'physician\s*([a-z\s]+)',
            r'consultant\s*([a-z\s]+)',
            r'signature[:\s]*([a-z\s]+)'
        ]
        
        for line in lines:
            for pattern in doctor_patterns:
                match = re.search(pattern, line, re.IGNORECASE)
                if match:
                    name = match.group(1).strip()
                    if len(name) > 2 and len(name.split()) >= 2:
                        return name.title()
        
        return ""

    def _extract_hospital_name(self, lines: List[str]) -> str:
        """Extract hospital/clinic name"""
        hospital_keywords = ['hospital', 'clinic', 'medical center', 'nursing home', 'health center']
        
        for line in lines:
            for keyword in hospital_keywords:
                if keyword in line.lower():
                    return line.strip()
        
        return ""

    def _extract_date(self, lines: List[str]) -> str:
        """Extract prescription date"""
        date_patterns = [
            r'(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})',
            r'(\d{2,4}[-/]\d{1,2}[-/]\d{1,2})',
            r'(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4})',
            r'date[:\s]*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})'
        ]
        
        for line in lines:
            for pattern in date_patterns:
                match = re.search(pattern, line, re.IGNORECASE)
                if match:
                    return match.group(1)
        
        return ""

    def _extract_patient_name(self, lines: List[str]) -> str:
        """Extract patient name"""
        patient_patterns = [
            r'patient[:\s]*([a-z\s]+)',
            r'name[:\s]*([a-z\s]+)',
            r'pt\.?\s*([a-z\s]+)'
        ]
        
        for line in lines:
            for pattern in patient_patterns:
                match = re.search(pattern, line, re.IGNORECASE)
                if match:
                    name = match.group(1).strip()
                    if len(name) > 2:
                        return name.title()
        
        return ""

    def _extract_patient_age(self, lines: List[str]) -> Optional[int]:
        """Extract patient age"""
        age_patterns = [
            r'age[:\s]*(\d+)',
            r'(\d+)\s*years?',
            r'(\d+)\s*yrs?'
        ]
        
        for line in lines:
            for pattern in age_patterns:
                match = re.search(pattern, line, re.IGNORECASE)
                if match:
                    return int(match.group(1))
        
        return None

    def _extract_patient_gender(self, lines: List[str]) -> str:
        """Extract patient gender"""
        for line in lines:
            if re.search(r'\bmale\b|\bm\b', line, re.IGNORECASE):
                return 'male'
            elif re.search(r'\bfemale\b|\bf\b', line, re.IGNORECASE):
                return 'female'
        
        return ""

    def _extract_medicines(self, lines: List[str]) -> List[Dict]:
        """Extract medicines from prescription lines"""
        medicines = []
        current_medicine = {}
        
        for line in lines:
            # Check if line contains a medicine name
            medicine_found = False
            for category, patterns in self.MEDICINE_PATTERNS.items():
                for pattern in patterns:
                    if re.search(pattern, line, re.IGNORECASE):
                        # Save previous medicine if exists
                        if current_medicine:
                            medicines.append(current_medicine)
                        
                        # Start new medicine
                        medicine_name = self._extract_medicine_name(line, pattern)
                        current_medicine = {
                            'name': medicine_name,
                            'category': category,
                            'dosage': self._extract_dosage(line),
                            'frequency': self._extract_frequency(line),
                            'duration': self._extract_duration(line),
                            'instructions': self._extract_instructions(line),
                            'route': self._extract_route(line)
                        }
                        medicine_found = True
                        break
                if medicine_found:
                    break
            
            # If no medicine found, try to extract additional info for current medicine
            if not medicine_found and current_medicine:
                self._update_medicine_info(current_medicine, line)
        
        # Add the last medicine if exists
        if current_medicine:
            medicines.append(current_medicine)
        
        return medicines

    def _extract_medicine_name(self, line: str, pattern: str) -> str:
        """Extract medicine name from line using pattern"""
        match = re.search(pattern, line, re.IGNORECASE)
        if match:
            # Get the matched medicine name
            medicine_name = match.group(0)
            
            # Try to get the full medicine name (might include brand names)
            words = line.split()
            for i, word in enumerate(words):
                if re.search(pattern, word, re.IGNORECASE):
                    # Get surrounding words for better name extraction
                    start = max(0, i - 1)
                    end = min(len(words), i + 3)
                    return ' '.join(words[start:end])
        
        return ""

    def _extract_dosage(self, line: str) -> str:
        """Extract dosage from line"""
        for pattern in self.DOSAGE_PATTERNS:
            match = re.search(pattern, line, re.IGNORECASE)
            if match:
                return match.group(0)
        return ""

    def _extract_frequency(self, line: str) -> str:
        """Extract frequency from line"""
        for frequency, patterns in self.FREQUENCY_PATTERNS.items():
            for pattern in patterns:
                match = re.search(pattern, line, re.IGNORECASE)
                if match:
                    return frequency.replace('_', ' ')
        return ""

    def _extract_duration(self, line: str) -> str:
        """Extract duration from line"""
        for pattern in self.DURATION_PATTERNS:
            match = re.search(pattern, line, re.IGNORECASE)
            if match:
                return match.group(0)
        return ""

    def _extract_instructions(self, line: str) -> str:
        """Extract administration instructions"""
        instruction_patterns = [
            r'before\s+food|before\s+meals|ac',
            r'after\s+food|after\s+meals|pc',
            r'with\s+food|with\s+meals',
            r'at\s+bedtime|hs',
            r'in\s+the\s+morning',
            r'in\s+the\s+evening'
        ]
        
        instructions = []
        for pattern in instruction_patterns:
            match = re.search(pattern, line, re.IGNORECASE)
            if match:
                instructions.append(match.group(0))
        
        return ', '.join(instructions)

    def _extract_route(self, line: str) -> str:
        """Extract administration route"""
        route_patterns = [
            r'oral|by\s+mouth|po',
            r'topical|apply|cream|ointment',
            r'injection|inject|im|iv',
            r'inhalation|inhale|nebulizer',
            r'eye\s+drops|ophthalmic',
            r'ear\s+drops|otic'
        ]
        
        for pattern in route_patterns:
            if re.search(pattern, line, re.IGNORECASE):
                return re.search(pattern, line, re.IGNORECASE).group(0)
        
        return "oral"

    def _update_medicine_info(self, medicine: Dict, line: str) -> None:
        """Update medicine information with additional details"""
        if not medicine.get('dosage'):
            medicine['dosage'] = self._extract_dosage(line)
        
        if not medicine.get('frequency'):
            medicine['frequency'] = self._extract_frequency(line)
        
        if not medicine.get('duration'):
            medicine['duration'] = self._extract_duration(line)
        
        if not medicine.get('instructions'):
            medicine['instructions'] = self._extract_instructions(line)

    def _extract_notes(self, lines: List[str]) -> str:
        """Extract additional notes from prescription"""
        note_patterns = [
            r'note[s]?:\s*(.+)',
            r'advice[s]?:\s*(.+)',
            r'follow\s+up:\s*(.+)',
            r'caution:\s*(.+)'
        ]
        
        notes = []
        for line in lines:
            for pattern in note_patterns:
                match = re.search(pattern, line, re.IGNORECASE)
                if match:
                    notes.append(match.group(1).strip())
        
        return '; '.join(notes)

    def _validate_prescription_data(self, prescription: PrescriptionData) -> Dict:
        """Validate and enhance prescription data"""
        validated = {
            'doctor_name': prescription.doctor_name or "Not detected",
            'hospital': prescription.hospital or "Not detected",
            'prescription_date': prescription.prescription_date or "Not detected",
            'patient_name': prescription.patient_name or "Not detected",
            'patient_age': prescription.patient_age,
            'patient_gender': prescription.patient_gender or "Not detected",
            'medicines': [],
            'notes': prescription.notes or "No notes detected",
            'validation_warnings': []
        }
        
        # Validate medicines
        for med in prescription.medicines:
            validated_med = {
                'name': med.get('name', 'Unknown medicine'),
                'category': med.get('category', 'Unknown'),
                'dosage': med.get('dosage', 'Dosage not detected'),
                'frequency': med.get('frequency', 'Frequency not detected'),
                'duration': med.get('duration', 'Duration not detected'),
                'instructions': med.get('instructions', ''),
                'route': med.get('route', 'oral')
            }
            
            # Add warnings for missing critical information
            if not validated_med['dosage']:
                validated['validation_warnings'].append(f"Dosage not detected for {validated_med['name']}")
            
            if not validated_med['frequency']:
                validated['validation_warnings'].append(f"Frequency not detected for {validated_med['name']}")
            
            validated['medicines'].append(validated_med)
        
        return validated

    def _calculate_ocr_confidence(self, text: str) -> float:
        """Calculate confidence score for OCR extraction"""
        if not text.strip():
            return 0.0
        
        # Check for common medical terms
        medical_terms = 0
        total_words = len(text.split())
        
        for category, patterns in self.MEDICINE_PATTERNS.items():
            for pattern in patterns:
                if re.search(pattern, text, re.IGNORECASE):
                    medical_terms += 1
        
        # Check for dosage patterns
        for pattern in self.DOSAGE_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                medical_terms += 1
        
        # Calculate confidence based on medical term density
        if total_words > 0:
            confidence = min(0.9, (medical_terms / total_words) * 2)
        else:
            confidence = 0.0
        
        return round(confidence, 2)

    def _generate_warnings(self, prescription_data: Dict) -> List[str]:
        """Generate warnings for prescription analysis"""
        warnings = []
        
        # Add validation warnings
        warnings.extend(prescription_data.get('validation_warnings', []))
        
        # Check for missing critical information
        if not prescription_data['doctor_name'] or prescription_data['doctor_name'] == "Not detected":
            warnings.append("Doctor name not clearly detected")
        
        if not prescription_data['medicines']:
            warnings.append("No medicines detected in the prescription")
        
        # Check for potentially dangerous combinations
        medicine_names = [med['name'].lower() for med in prescription_data['medicines']]
        
        # Check for multiple blood thinners
        blood_thinners = ['aspirin', 'warfarin', 'clopidogrel', 'heparin']
        found_blood_thinners = [name for name in medicine_names 
                              for thinner in blood_thinners if thinner in name]
        
        if len(found_blood_thinners) > 1:
            warnings.append("Multiple blood thinners detected - consult pharmacist")
        
        return warnings

    def generate_prescription_explanation(self, prescription_data: Dict) -> str:
        """Generate detailed explanation of prescription"""
        explanation_parts = []
        
        # Header
        explanation_parts.append("📋 **Prescription Analysis**")
        explanation_parts.append("")
        
        # Doctor and hospital info
        explanation_parts.append(f"**Doctor:** {prescription_data['doctor_name']}")
        explanation_parts.append(f"**Hospital/Clinic:** {prescription_data['hospital']}")
        explanation_parts.append(f"**Date:** {prescription_data['prescription_date']}")
        explanation_parts.append("")
        
        # Patient info
        if prescription_data['patient_name'] != "Not detected":
            explanation_parts.append("**Patient Information:**")
            explanation_parts.append(f"• Name: {prescription_data['patient_name']}")
            if prescription_data['patient_age']:
                explanation_parts.append(f"• Age: {prescription_data['patient_age']}")
            if prescription_data['patient_gender'] != "Not detected":
                explanation_parts.append(f"• Gender: {prescription_data['patient_gender']}")
            explanation_parts.append("")
        
        # Medicines
        explanation_parts.append("💊 **Medicines Prescribed:**")
        
        for i, med in enumerate(prescription_data['medicines'], 1):
            explanation_parts.append(f"")
            explanation_parts.append(f"**{i}. {med['name'].title()}** ({med['category'].title()})")
            explanation_parts.append(f"• **Dosage:** {med['dosage']}")
            explanation_parts.append(f"• **Frequency:** {med['frequency']}")
            explanation_parts.append(f"• **Duration:** {med['duration']}")
            if med['instructions']:
                explanation_parts.append(f"• **Instructions:** {med['instructions']}")
            explanation_parts.append(f"• **Route:** {med['route']}")
        
        explanation_parts.append("")
        
        # Notes
        if prescription_data['notes'] != "No notes detected":
            explanation_parts.append("📝 **Additional Notes:**")
            explanation_parts.append(prescription_data['notes'])
            explanation_parts.append("")
        
        # Warnings
        if prescription_data.get('validation_warnings'):
            explanation_parts.append("⚠️ **Important Warnings:**")
            for warning in prescription_data['validation_warnings']:
                explanation_parts.append(f"• {warning}")
            explanation_parts.append("")
        
        # Critical disclaimer
        explanation_parts.extend([
            "⚠️ **IMPORTANT MEDICAL DISCLAIMER**",
            "**I am interpreting the prescription text using OCR technology. This analysis may contain errors.**",
            "**Please confirm with your pharmacist or doctor before using any medication.**",
            "**Do not start, stop, or change any medication based solely on this analysis.**",
            "**This is not a substitute for professional medical advice or pharmaceutical verification.**"
        ])
        
        return "\n".join(explanation_parts)
