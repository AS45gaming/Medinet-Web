import re
from typing import List, Dict, Tuple, Any

def extract_hospital_data(text: str) -> List[Dict[str, Any]]:
    """
    Extract structured hospital data from PDF text.
    
    Returns list of hospital dictionaries with:
    - name: Hospital name
    - city: City location
    - state: State/region
    - departments: List of departments
    - address: Full address if available
    - contact: Contact information if available
    """
    hospitals = []
    
    # Split text into potential hospital entries
    # Look for patterns like hospital names followed by location
    lines = text.split('\n')
    
    current_hospital = None
    
    for i, line in enumerate(lines):
        line = line.strip()
        if not line:
            continue
            
        # Detect hospital name (usually contains "Hospital", "Clinic", "Medical Centre", etc.)
        if any(keyword in line for keyword in ['Hospital', 'Clinic', 'Medical Centre', 'Medical Center', 'Healthcare', 'Institute']):
            # Save previous hospital if exists
            if current_hospital and current_hospital.get('name'):
                hospitals.append(current_hospital)
            
            # Start new hospital entry
            current_hospital = {
                'name': line,
                'city': '',
                'state': '',
                'departments': [],
                'address': '',
                'contact': '',
                'location_keywords': []
            }
        
        # Extract city names (common Indian cities)
        elif current_hospital:
            # City detection
            cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 
                     'Pune', 'Ahmedabad', 'Bhubaneswar', 'Visakhapatnam', 'Vijayawada',
                     'Ongole', 'Guntur', 'Nellore', 'Tirupati', 'Kurnool', 'Rajahmundry',
                     'Kakinada', 'Anantapur', 'Kadapa', 'Eluru', 'Srikakulam']
            
            for city in cities:
                if city in line:
                    current_hospital['city'] = city
                    current_hospital['location_keywords'].append(city.lower())
                    break
            
            # State detection
            states = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'West Bengal',
                     'Telangana', 'Andhra Pradesh', 'Gujarat', 'Odisha', 'Orissa']
            
            for state in states:
                if state in line:
                    current_hospital['state'] = state
                    current_hospital['location_keywords'].append(state.lower())
                    break
            
            # Department detection
            departments = [
                'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology',
                'Oncology', 'Dermatology', 'Ophthalmology', 'ENT', 'Psychiatry',
                'Nephrology', 'Urology', 'Gastroenterology', 'Pulmonology',
                'Emergency', 'Trauma', 'ICU', 'Critical Care', 'Surgery',
                'General Medicine', 'Internal Medicine', 'Radiology', 'Pathology',
                'Anesthesiology', 'Rehabilitation', 'Physiotherapy', 'Maternity',
                'Obstetrics', 'Neonatology', 'Endocrinology', 'Rheumatology',
                'Hematology', 'Infectious Diseases', 'Plastic Surgery',
                'Vascular Surgery', 'Neurosurgery', 'Cardiac Surgery'
            ]
            
            for dept in departments:
                if dept.lower() in line.lower():
                    if dept not in current_hospital['departments']:
                        current_hospital['departments'].append(dept)
            
            # Address detection (lines with numbers, street names)
            if re.search(r'\d+', line) and len(line) > 10:
                if not current_hospital['address']:
                    current_hospital['address'] = line
                else:
                    current_hospital['address'] += ', ' + line
            
            # Contact detection (phone numbers, emails)
            phone_pattern = r'[\+\d][\d\-\s\(\)]{8,}'
            email_pattern = r'[\w\.-]+@[\w\.-]+\.\w+'
            
            if re.search(phone_pattern, line):
                current_hospital['contact'] = line
            elif re.search(email_pattern, line):
                if current_hospital['contact']:
                    current_hospital['contact'] += ', ' + line
                else:
                    current_hospital['contact'] = line
    
    # Add last hospital
    if current_hospital and current_hospital.get('name'):
        hospitals.append(current_hospital)
    
    return hospitals


def create_hospital_chunks(hospitals: List[Dict[str, Any]]) -> Tuple[List[str], List[Dict]]:
    """
    Create text chunks and metadata for hospital data.
    
    Returns:
    - chunks: List of formatted text chunks for vector embedding
    - metadata: List of metadata dictionaries for each chunk
    """
    chunks = []
    metadata_list = []
    
    for hospital in hospitals:
        # Create comprehensive text chunk
        chunk_parts = []
        
        # Hospital name
        chunk_parts.append(f"Hospital Name: {hospital['name']}")
        
        # Location
        if hospital['city']:
            chunk_parts.append(f"City: {hospital['city']}")
        if hospital['state']:
            chunk_parts.append(f"State: {hospital['state']}")
        
        # Address
        if hospital['address']:
            chunk_parts.append(f"Address: {hospital['address']}")
        
        # Departments
        if hospital['departments']:
            dept_str = ', '.join(hospital['departments'])
            chunk_parts.append(f"Departments: {dept_str}")
            chunk_parts.append(f"Specialties Available: {dept_str}")
        
        # Contact
        if hospital['contact']:
            chunk_parts.append(f"Contact: {hospital['contact']}")
        
        # Create searchable chunk
        chunk_text = '\n'.join(chunk_parts)
        
        # Add location-based search variations
        if hospital['city']:
            chunk_text += f"\n\nThis hospital is located in {hospital['city']}"
            if hospital['state']:
                chunk_text += f", {hospital['state']}"
        
        # Add department-based search variations
        if hospital['departments']:
            chunk_text += f"\n\nAvailable medical services: {', '.join(hospital['departments'])}"
        
        chunks.append(chunk_text)
        
        # Create metadata
        meta = {
            'source': 'encyclopedia',
            'type': 'hospital',
            'hospital_name': hospital['name'],
            'city': hospital['city'],
            'state': hospital['state'],
            'departments': hospital['departments'],
            'location_keywords': hospital['location_keywords'],
            'has_emergency': any(dept.lower() in ['emergency', 'trauma', 'critical care'] 
                                for dept in hospital['departments'])
        }
        
        metadata_list.append(meta)
    
    return chunks, metadata_list


def enhance_hospital_metadata(text: str, base_metadata: Dict) -> Tuple[List[str], List[Dict]]:
    """
    Process hospital PDF and create enhanced chunks with metadata.
    
    This is the main function called by encyclopedia_loader.py
    """
    # Extract hospital data
    hospitals = extract_hospital_data(text)
    
    print(f"🏥 Extracted {len(hospitals)} hospital entries")
    
    # Create chunks and metadata
    chunks, metadata_list = create_hospital_chunks(hospitals)
    
    # Enhance with base metadata
    for meta in metadata_list:
        meta.update({
            'source_file': base_metadata.get('source_file', ''),
            'encyclopedia_file': base_metadata.get('encyclopedia_file', '')
        })
    
    return chunks, metadata_list


def match_symptoms_to_departments(symptoms: List[str]) -> List[str]:
    """
    Map symptoms to relevant medical departments.
    Used for symptom-based hospital recommendations.
    """
    symptom_department_map = {
        # Cardiac symptoms
        'chest pain': ['Cardiology', 'Emergency'],
        'heart': ['Cardiology'],
        'palpitation': ['Cardiology'],
        'breathlessness': ['Cardiology', 'Pulmonology', 'Emergency'],
        
        # Neurological symptoms
        'headache': ['Neurology', 'General Medicine'],
        'dizziness': ['Neurology', 'ENT'],
        'seizure': ['Neurology', 'Emergency'],
        'stroke': ['Neurology', 'Emergency'],
        'paralysis': ['Neurology', 'Rehabilitation'],
        
        # Orthopedic symptoms
        'bone': ['Orthopedics'],
        'fracture': ['Orthopedics', 'Emergency'],
        'joint pain': ['Orthopedics', 'Rheumatology'],
        'back pain': ['Orthopedics', 'Physiotherapy'],
        
        # Gastrointestinal symptoms
        'stomach': ['Gastroenterology', 'General Medicine'],
        'abdominal pain': ['Gastroenterology', 'Emergency'],
        'vomiting': ['Gastroenterology', 'General Medicine'],
        'diarrhea': ['Gastroenterology', 'General Medicine'],
        
        # Respiratory symptoms
        'cough': ['Pulmonology', 'General Medicine'],
        'breathing': ['Pulmonology', 'Emergency'],
        'asthma': ['Pulmonology'],
        
        # Emergency symptoms
        'accident': ['Emergency', 'Trauma'],
        'injury': ['Emergency', 'Orthopedics'],
        'bleeding': ['Emergency'],
        'unconscious': ['Emergency', 'Critical Care'],
        
        # Pediatric symptoms
        'child': ['Pediatrics'],
        'infant': ['Pediatrics', 'Neonatology'],
        
        # Women's health
        'pregnancy': ['Obstetrics', 'Gynecology', 'Maternity'],
        'menstrual': ['Gynecology'],
        
        # Eye symptoms
        'vision': ['Ophthalmology'],
        'eye': ['Ophthalmology'],
        
        # ENT symptoms
        'ear': ['ENT'],
        'nose': ['ENT'],
        'throat': ['ENT'],
        'hearing': ['ENT'],
        
        # Skin symptoms
        'skin': ['Dermatology'],
        'rash': ['Dermatology'],
        'allergy': ['Dermatology', 'General Medicine'],
        
        # Kidney symptoms
        'kidney': ['Nephrology', 'Urology'],
        'urinary': ['Urology', 'Nephrology'],
        
        # General symptoms
        'fever': ['General Medicine', 'Infectious Diseases'],
        'pain': ['General Medicine'],
        'weakness': ['General Medicine', 'Neurology']
    }
    
    recommended_departments = set()
    
    for symptom in symptoms:
        symptom_lower = symptom.lower()
        for key, departments in symptom_department_map.items():
            if key in symptom_lower:
                recommended_departments.update(departments)
    
    # Always include Emergency and General Medicine as fallback
    if not recommended_departments:
        recommended_departments = {'General Medicine', 'Emergency'}
    
    return list(recommended_departments)
