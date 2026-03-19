"""
Medical Data Processor
Extracts symptoms, diseases, doctors, and treatment information from medical PDFs
"""

import re
from typing import List, Dict, Tuple, Any

class MedicalDataProcessor:
    """Process medical PDFs to extract structured medical information"""
    
    def __init__(self):
        # Common disease categories
        self.disease_categories = {
            'Mental Health': [
                'Depression', 'Anxiety', 'Bipolar Disorder', 'Schizophrenia', 
                'PTSD', 'OCD', 'Panic Disorder', 'Social Anxiety', 'Phobia',
                'Eating Disorder', 'ADHD', 'Autism', 'Stress Disorder',
                'Personality Disorder', 'Substance Abuse', 'Insomnia',
                'Dementia', 'Alzheimer', 'Mood Disorder', 'Psychosis'
            ],
            'Chronic Disease': [
                'Diabetes', 'Hypertension', 'Arthritis', 'Asthma', 'COPD',
                'Heart Disease', 'Chronic Kidney Disease', 'HIV/AIDS',
                'Multiple Sclerosis', 'Lupus', 'Epilepsy', 'Thyroid Disorder'
            ],
            'Infectious Disease': [
                'Infullenza', 'COVID-19', 'Tuberculosis', 'Malaria', 'Dengue',
                'Hepatitis', 'Measles', 'Chickenpox', 'Typhoid', 'Choleraj'
            ],
            'Autoimmune': [
                'Rheumatoid Arthritis', 'Psoriasis', 'Type 1 Diabetes',
                'Celiac Disease', 'Graves Disease', 'Hashimoto'
            ],
            'Genetic': [
                'Cystic Fibrosis', 'Sickle Cell Anemia', 'Down Syndrome',
                'Hemophilia', 'Huntington Disease'
            ]
        }
        
        # Medical specialties
        self.doctor_specialties = [
            'Psychiatrist', 'Psychologist', 'Clinical Psychologist',
            'Counselor', 'Therapist', 'Neuropsychiatrist', 'Neurologist',
            'General Physician', 'Family Doctor', 'Mental Health Specialist',
            'Behavioral Therapist', 'Cognitive Behavioral Therapist',
            'Cardiologist', 'Dermatologist', 'Orthopedic Surgeon', 'Pediatrician',
            'Gynecologist', 'Oncologist', 'Endocrinologist', 'Gastroenterologist',
            'Nephrologist', 'Urologist', 'Ophthalmologist', 'ENT Specialist',
            'Pulmonologist', 'Rheumatologist', 'Hematologist'
        ]

        # Medicine classes
        self.medicine_classes = {
            'Antibiotics': ['Amoxicillin', 'Azithromycin', 'Ciprofloxacin', 'Doxycycline'],
            'Painkillers': ['Paracetamol', 'Ibuprofen', 'Acetaminophen', 'Aspirin', 'Naproxen'],
            'Antidiabetics': ['Metformin', 'Insulin', 'Glipizide', 'Sitagliptin'],
            'Antihypertensives': ['Amlodipine', 'Lisinopril', 'Losartan', 'Metoprolol'],
            'Statins': ['Atorvastatin', 'Simvastatin', 'Rosuvastatin'],
            'Antidepressants': ['Sertraline', 'Fluoxetine', 'Escitalopram', 'Amitriptyline'],
            'Antihistamines': ['Cetirizine', 'Loratadine', 'Fexofenadine', 'Diphenhydramine']
        }
    
    def extract_medical_data(self, text: str) -> Dict[str, Any]:
        """
        Extract comprehensive medical data from PDF text
        Returns structured data including symptoms, diseases, doctors, treatments, medicines
        """
        medical_data = {
            'conditions': [],
            'symptoms': [],
            'doctors': [],
            'treatments': [],
            'hospitals': [],
            'medicines': [],
            'first_aid': [],
            'preventive_care': []
        }
        
        lines = text.split('\n')
        current_condition = None
        current_medicine = None
        
        for i, line in enumerate(lines):
            line = line.strip()
            if not line:
                continue
            
            # Extract conditions/diseases
            condition_info = self._extract_condition(line, lines, i)
            if condition_info:
                medical_data['conditions'].append(condition_info)
                current_condition = condition_info
                current_medicine = None
            
            # Extract medicines
            medicine_info = self._extract_medicine(line, lines, i)
            if medicine_info:
                medical_data['medicines'].append(medicine_info)
                current_medicine = medicine_info
                current_condition = None
            
            # Extract symptoms
            symptoms = self._extract_symptoms(line)
            if symptoms:
                if current_condition:
                    current_condition['symptoms'].extend(symptoms)
                elif current_medicine:
                    current_medicine['side_effects'].extend([s['symptom'] for s in symptoms])
                medical_data['symptoms'].extend(symptoms)
            
            # Extract doctor information
            doctor_info = self._extract_doctor_info(line, lines, i)
            if doctor_info:
                medical_data['doctors'].append(doctor_info)
            
            # Extract first aid info
            first_aid = self._extract_first_aid(line)
            if first_aid:
                medical_data['first_aid'].append(first_aid)
                
            # Extract preventive care
            preventive = self._extract_preventive(line)
            if preventive:
                medical_data['preventive_care'].append(preventive)
        
        return medical_data
    
    def _extract_condition(self, line: str, lines: List[str], index: int) -> Dict[str, Any]:
        """Extract disease/condition information"""
        for category, conditions in self.disease_categories.items():
            for condition in conditions:
                if condition.lower() in line.lower():
                    condition_data = {
                        'name': condition,
                        'description': line,
                        'symptoms': [],
                        'causes': [],
                        'risk_factors': [],
                        'treatments': [],
                        'prevention': [],
                        'severity': self._detect_severity(line),
                        'category': category
                    }
                    
                    # Look ahead for more context
                    for j in range(index + 1, min(index + 10, len(lines))):
                        next_line = lines[j].strip()
                        if not next_line: continue
                        if any(k in next_line.lower() for k in ['symptom', 'sign']):
                            condition_data['description'] += ' ' + next_line
                        elif any(k in next_line.lower() for k in ['cause', 'origin']):
                            condition_data['causes'].append(next_line)
                    
                    return condition_data
        
        return None

    def _extract_medicine(self, line: str, lines: List[str], index: int) -> Dict[str, Any]:
        """Extract medicine/drug information"""
        for med_class, medicines in self.medicine_classes.items():
            for med in medicines:
                if med.lower() in line.lower():
                    med_data = {
                        'name': med,
                        'generic_name': med,
                        'drug_class': med_class,
                        'uses': [],
                        'side_effects': [],
                        'warnings': [],
                        'dosage': 'Consult professional',
                        'interactions': []
                    }
                    # Basic property extraction from line
                    if 'for' in line.lower():
                        med_data['uses'].append(line.split('for', 1)[1].strip())
                    return med_data
        return None
    
    def _extract_symptoms(self, line: str) -> List[Dict[str, Any]]:
        """Extract symptoms from text"""
        symptoms = []
        symptom_keywords = ['symptom', 'sign', 'indicates', 'feeling', 'pain', 'ache', 'fever']
        
        # Comprehensive symptom list
        common_symptoms = [
            'fever', 'cough', 'headache', 'pain', 'nausea', 'vomiting', 'diarrhea',
            'fatigue', 'weakness', 'dizziness', 'shortness of breath', 'chest pain',
            'rash', 'itching', 'swelling', 'weight loss', 'vision problems',
            'anxiety', 'depression', 'insomnia', 'thirst', 'frequent urination',
            'joint pain', 'muscle ache', 'sore throat', 'congestion'
        ]
        
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in symptom_keywords):
            for symptom in common_symptoms:
                if symptom in line_lower:
                    symptoms.append({
                        'symptom': symptom,
                        'context': line[:200],
                        'severity': self._detect_severity(line)
                    })
        return symptoms

    def _extract_first_aid(self, line: str) -> Dict[str, Any]:
        """Extract first aid guidance"""
        fa_keywords = ['burn', 'cut', 'bleeding', 'fracture', 'choking', 'cpr', 'first aid', 'nosebleed']
        line_lower = line.lower()
        if any(k in line_lower for k in fa_keywords):
            return {'topic': line, 'guidance': line, 'type': 'first_aid'}
        return None

    def _extract_preventive(self, line: str) -> Dict[str, Any]:
        """Extract preventive care information"""
        pre_keywords = ['vaccine', 'vaccination', 'screening', 'prevention', 'check-up', 'wellness']
        line_lower = line.lower()
        if any(k in line_lower for k in pre_keywords):
            return {'topic': line, 'info': line, 'type': 'preventive'}
        return None
    
    def _extract_doctor_info(self, line: str, lines: List[str], index: int) -> Dict[str, Any]:
        """Extract doctor/specialist information"""
        for specialty in self.doctor_specialties:
            if specialty.lower() in line.lower():
                doctor_info = {
                    'specialty': specialty,
                    'name': None,
                    'qualification': None,
                    'hospital': None,
                }
                name_match = re.search(r'Dr\.?\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)', line)
                if name_match:
                    doctor_info['name'] = name_match.group(1)
                
                qual_patterns = [r'MD', r'MBBS', r'PhD', r'PsyD', r'MS', r'DNB']
                for pattern in qual_patterns:
                    if re.search(pattern, line, re.IGNORECASE):
                        doctor_info['qualification'] = pattern
                        break
                return doctor_info
        return None
    
    def _detect_severity(self, text: str) -> str:
        """Detect severity level from text"""
        text_lower = text.lower()
        if any(word in text_lower for word in ['severe', 'critical', 'emergency', 'immediate']):
            return 'severe'
        elif any(word in text_lower for word in ['moderate', 'persistent']):
            return 'moderate'
        elif any(word in text_lower for word in ['mild', 'minor']):
            return 'mild'
        return 'unknown'
    
    def create_enhanced_chunks(self, medical_data: Dict[str, Any]) -> Tuple[List[str], List[Dict]]:
        """Create enhanced text chunks with rich metadata for vector embedding"""
        chunks = []
        metadata_list = []
        
        # Conditions
        for condition in medical_data['conditions']:
            chunk = f"DISEASE: {condition['name']}\nCategory: {condition['category']}\nSymptoms: {', '.join(condition['symptoms'])}\nDescription: {condition['description']}"
            chunks.append(chunk)
            metadata_list.append({
                'type': 'disease',
                'disease_name': condition['name'],
                'category': condition['category'],
                'source': 'encyclopedia'
            })
            
        # Medicine
        for med in medical_data['medicines']:
            chunk = f"MEDICINE: {med['name']}\nClass: {med['drug_class']}\nUses: {', '.join(med['uses'])}\nSide Effects: {', '.join(med['side_effects'])}"
            chunks.append(chunk)
            metadata_list.append({
                'type': 'medicine',
                'medicine_name': med['name'],
                'drug_class': med['drug_class'],
                'source': 'encyclopedia'
            })

        # First Aid
        for fa in medical_data['first_aid']:
            chunks.append(f"FIRST AID: {fa['topic']}\nGuidance: {fa['guidance']}")
            metadata_list.append({'type': 'first_aid', 'topic': fa['topic'], 'source': 'encyclopedia'})

        # Doctors
        for doctor in medical_data['doctors']:
            if doctor['name']:
                chunk = f"DOCTOR: {doctor['name']}, Specialty: {doctor['specialty']}, Qual: {doctor['qualification']}"
                chunks.append(chunk)
                metadata_list.append({'type': 'doctor', 'doctor_name': doctor['name'], 'specialty': doctor['specialty'], 'source': 'encyclopedia'})
        
        return chunks, metadata_list

def enhance_medical_metadata(text: str, base_metadata: Dict) -> Tuple[List[str], List[Dict]]:
    processor = MedicalDataProcessor()
    medical_data = processor.extract_medical_data(text)
    chunks, metadata_list = processor.create_enhanced_chunks(medical_data)
    for meta in metadata_list:
        meta.update({
            'source_file': base_metadata.get('source_file', ''),
            'encyclopedia_file': base_metadata.get('encyclopedia_file', '')
        })
    return chunks, metadata_list









