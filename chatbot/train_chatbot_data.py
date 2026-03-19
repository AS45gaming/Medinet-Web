"""
Comprehensive Chatbot Training Script
Processes dermatology, hospital, and disease PDFs to train the chatbot
"""

import os
import json
import sys
from typing import Dict, List, Tuple, Any
import re

# Add current directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from pdf_processor import extract_text_from_pdf, process_pdf_to_vectors
from vector_store import VectorStore
from hospital_processor import enhance_hospital_metadata
from medical_data_processor import enhance_medical_metadata

class DermatologyProcessor:
    """Process dermatology PDFs for skin disease image analysis"""
    
    def __init__(self):
        # Common skin diseases and conditions (expanded list)
        self.skin_diseases = [
            'Acne', 'Eczema', 'Psoriasis', 'Dermatitis', 'Rosacea', 'Vitiligo',
            'Melanoma', 'Basal Cell Carcinoma', 'Squamous Cell Carcinoma',
            'Hives', 'Urticaria', 'Shingles', 'Herpes', 'Warts', 'Moles',
            'Rash', 'Allergic Reaction', 'Contact Dermatitis', 'Atopic Dermatitis',
            'Seborrheic Dermatitis', 'Fungal Infection', 'Bacterial Infection',
            'Viral Infection', 'Skin Cancer', 'Melasma', 'Hyperpigmentation',
            'Hypopigmentation', 'Keloid', 'Scar', 'Burn', 'Wound', 'Ulcer',
            'Tinea', 'Ringworm', 'Athlete\'s Foot', 'Jock Itch', 'Candidiasis',
            'Impetigo', 'Cellulitis', 'Folliculitis', 'Boils', 'Carbuncles',
            'Seborrheic Keratosis', 'Actinic Keratosis', 'Dysplastic Nevi',
            'Basal Cell Carcinoma', 'Squamous Cell Carcinoma', 'Melanoma',
            'Pityriasis Rosea', 'Lichen Planus', 'Seborrheic Dermatitis',
            'Nummular Eczema', 'Dyshidrotic Eczema', 'Stasis Dermatitis'
        ]
        
        # Skin symptoms (expanded)
        self.skin_symptoms = [
            'redness', 'itching', 'burning', 'stinging', 'pain', 'swelling',
            'blisters', 'bumps', 'pustules', 'scales', 'flaking', 'dryness',
            'oily', 'discoloration', 'dark spots', 'light spots', 'roughness',
            'smooth', 'raised', 'flat', 'irregular border', 'asymmetric',
            'changing size', 'changing color', 'bleeding', 'crusting',
            'weeping', 'oozing', 'cracking', 'peeling', 'thickening',
            'thinning', 'hair loss', 'alopecia', 'warmth', 'tenderness'
        ]
        
        # Visual characteristics for image analysis (comprehensive)
        self.visual_keywords = [
            # Colors
            'red', 'pink', 'brown', 'black', 'white', 'yellow', 'purple',
            'blue', 'gray', 'grey', 'tan', 'flesh-colored', 'pearly',
            'erythematous', 'hyperpigmented', 'hypopigmented', 'depigmented',
            # Shapes
            'round', 'oval', 'circular', 'irregular', 'linear', 'annular',
            'serpiginous', 'polygonal', 'targetoid', 'coin-shaped',
            # Sizes
            'small', 'large', 'tiny', 'massive', 'millimeter', 'centimeter',
            'diameter', 'size', 'dimension',
            # Textures
            'smooth', 'rough', 'scaly', 'crusty', 'bumpy', 'warty',
            'papular', 'vesicular', 'pustular', 'nodular', 'plaque-like',
            # Borders
            'well-defined', 'ill-defined', 'sharp', 'blurred', 'irregular border',
            'smooth border', 'raised border', 'depressed border',
            # Patterns
            'mottled', 'patchy', 'diffuse', 'localized', 'generalized',
            'symmetrical', 'asymmetrical', 'bilateral', 'unilateral',
            # Elevation
            'raised', 'flat', 'depressed', 'elevated', 'papule', 'plaque',
            'nodule', 'tumor', 'macule', 'patch',
            # Surface
            'shiny', 'dull', 'glossy', 'matte', 'translucent', 'opaque',
            # Distribution
            'scattered', 'clustered', 'grouped', 'isolated', 'widespread',
            'localized', 'generalized', 'segmental', 'dermatomal'
        ]
    
    def extract_dermatology_data(self, text: str) -> Dict[str, Any]:
        """Extract structured dermatology data from PDF text with enhanced visual feature extraction"""
        dermatology_data = {
            'diseases': [],
            'symptoms': [],
            'treatments': [],
            'image_descriptions': []
        }
        
        # Pre-process text: extract visual descriptions from paragraphs
        paragraphs = re.split(r'\n{2,}', text)
        visual_paragraphs = []
        
        for para in paragraphs:
            para_lower = para.lower()
            # Check if paragraph contains visual description keywords
            visual_indicators = [
                'appears', 'looks like', 'characterized by', 'presents as',
                'visual', 'appearance', 'image', 'photograph', 'clinical presentation',
                'typically', 'usually', 'commonly', 'often', 'generally'
            ]
            if any(indicator in para_lower for indicator in visual_indicators):
                # Check if it also has visual characteristics
                has_visual_chars = any(char in para_lower for char in self.visual_keywords[:20])
                if has_visual_chars:
                    visual_paragraphs.append(para)
        
        lines = text.split('\n')
        current_disease = None
        
        for i, line in enumerate(lines):
            line = line.strip()
            if not line:
                continue
            
            # Extract disease information
            disease_info = self._extract_disease(line, lines, i)
            if disease_info:
                dermatology_data['diseases'].append(disease_info)
                current_disease = disease_info
                
                # Try to match visual paragraphs to this disease
                if visual_paragraphs:
                    disease_name_lower = disease_info['name'].lower()
                    for vp in visual_paragraphs:
                        if disease_name_lower in vp.lower():
                            # Add visual paragraph to disease visual features
                            if vp not in disease_info['visual_features']:
                                disease_info['visual_features'].append(vp)
                                # Extract characteristics from paragraph
                                self._extract_visual_characteristics(vp, disease_info['visual_characteristics'])
            
            # Extract symptoms
            symptoms = self._extract_skin_symptoms(line)
            if symptoms:
                if current_disease:
                    current_disease['symptoms'].extend(symptoms)
                dermatology_data['symptoms'].extend(symptoms)
            
            # Extract treatment information
            treatment = self._extract_treatment(line)
            if treatment:
                if current_disease:
                    current_disease['treatments'].append(treatment)
                dermatology_data['treatments'].append(treatment)
            
            # Extract image/visual descriptions
            image_desc = self._extract_image_description(line)
            if image_desc:
                dermatology_data['image_descriptions'].append(image_desc)
        
        # Post-process: enhance diseases with additional visual context
        for disease in dermatology_data['diseases']:
            # If disease has few visual features, try to extract from description
            if len(disease['visual_features']) < 2:
                self._extract_visual_characteristics(disease['description'], disease['visual_characteristics'])
        
        return dermatology_data
    
    def _extract_disease(self, line: str, lines: List[str], index: int) -> Dict[str, Any]:
        """Extract skin disease information with enhanced visual feature extraction"""
        for disease in self.skin_diseases:
            if disease.lower() in line.lower():
                disease_data = {
                    'name': disease,
                    'description': line,
                    'symptoms': [],
                    'treatments': [],
                    'visual_features': [],
                    'visual_characteristics': {
                        'colors': [],
                        'shapes': [],
                        'sizes': [],
                        'textures': [],
                        'borders': [],
                        'patterns': [],
                        'elevation': [],
                        'distribution': []
                    },
                    'severity': 'unknown',
                    'category': 'Dermatology'
                }
                
                # Extract visual features from current line
                self._extract_visual_characteristics(line, disease_data['visual_characteristics'])
                
                # Look ahead for additional context (increased window to 15 lines)
                for j in range(index + 1, min(index + 15, len(lines))):
                    next_line = lines[j].strip()
                    if not next_line:
                        continue
                    
                    # Extract visual features (important for image analysis)
                    visual_keywords = [
                        'appears', 'looks like', 'characterized by', 'presents as',
                        'color', 'shape', 'size', 'texture', 'border', 'pattern',
                        'appearance', 'manifestation', 'clinical presentation',
                        'visual', 'image', 'photograph', 'picture', 'seen as',
                        'typically', 'usually', 'commonly', 'often', 'generally'
                    ]
                    
                    if any(keyword in next_line.lower() for keyword in visual_keywords):
                        disease_data['visual_features'].append(next_line)
                        disease_data['description'] += ' ' + next_line
                        # Extract detailed visual characteristics
                        self._extract_visual_characteristics(next_line, disease_data['visual_characteristics'])
                    
                    # Extract symptoms
                    elif any(keyword in next_line.lower() for keyword in 
                            ['symptom', 'sign', 'feels', 'itch', 'burn', 'pain', 'tenderness']):
                        disease_data['description'] += ' ' + next_line
                    
                    # Extract treatments
                    elif any(keyword in next_line.lower() for keyword in 
                            ['treatment', 'therapy', 'medication', 'cream', 'ointment', 'management']):
                        # Still add treatment info but don't break - continue looking for visual features
                        disease_data['description'] += ' ' + next_line
                        # Only break if we've collected enough visual features
                        if len(disease_data['visual_features']) >= 3:
                            break
                
                return disease_data
        
        return None
    
    def _extract_visual_characteristics(self, text: str, characteristics: Dict[str, List[str]]):
        """Extract detailed visual characteristics from text for image matching"""
        text_lower = text.lower()
        
        # Color extraction
        color_keywords = ['red', 'pink', 'brown', 'black', 'white', 'yellow', 'purple', 
                         'blue', 'gray', 'grey', 'tan', 'flesh-colored', 'pearly',
                         'erythematous', 'hyperpigmented', 'hypopigmented', 'depigmented']
        for color in color_keywords:
            if color in text_lower and color not in characteristics['colors']:
                characteristics['colors'].append(color)
        
        # Shape extraction
        shape_keywords = ['round', 'oval', 'circular', 'irregular', 'linear', 'annular',
                         'serpiginous', 'polygonal', 'targetoid', 'coin-shaped']
        for shape in shape_keywords:
            if shape in text_lower and shape not in characteristics['shapes']:
                characteristics['shapes'].append(shape)
        
        # Texture extraction
        texture_keywords = ['smooth', 'rough', 'scaly', 'crusty', 'bumpy', 'warty',
                           'papular', 'vesicular', 'pustular', 'nodular', 'plaque-like']
        for texture in texture_keywords:
            if texture in text_lower and texture not in characteristics['textures']:
                characteristics['textures'].append(texture)
        
        # Border extraction
        border_keywords = ['well-defined', 'ill-defined', 'sharp', 'blurred', 'irregular border',
                          'smooth border', 'raised border', 'depressed border']
        for border in border_keywords:
            if border in text_lower and border not in characteristics['borders']:
                characteristics['borders'].append(border)
        
        # Pattern extraction
        pattern_keywords = ['mottled', 'patchy', 'diffuse', 'localized', 'generalized',
                           'symmetrical', 'asymmetrical', 'bilateral', 'unilateral']
        for pattern in pattern_keywords:
            if pattern in text_lower and pattern not in characteristics['patterns']:
                characteristics['patterns'].append(pattern)
        
        # Elevation extraction
        elevation_keywords = ['raised', 'flat', 'depressed', 'elevated', 'papule', 'plaque',
                             'nodule', 'tumor', 'macule', 'patch']
        for elevation in elevation_keywords:
            if elevation in text_lower and elevation not in characteristics['elevation']:
                characteristics['elevation'].append(elevation)
        
        # Distribution extraction
        distribution_keywords = ['scattered', 'clustered', 'grouped', 'isolated', 'widespread',
                                'localized', 'generalized', 'segmental', 'dermatomal']
        for dist in distribution_keywords:
            if dist in text_lower and dist not in characteristics['distribution']:
                characteristics['distribution'].append(dist)
        
        # Size extraction (look for measurements)
        size_patterns = [
            r'(\d+)\s*(?:mm|cm|millimeter|centimeter)',
            r'(?:small|large|tiny|massive|minute|gigantic)',
            r'(?:diameter|size|dimension)'
        ]
        for pattern in size_patterns:
            matches = re.findall(pattern, text_lower)
            if matches:
                characteristics['sizes'].extend(matches)
    
    def _extract_skin_symptoms(self, line: str) -> List[str]:
        """Extract skin-related symptoms"""
        symptoms = []
        line_lower = line.lower()
        
        for symptom in self.skin_symptoms:
            if symptom in line_lower:
                symptoms.append(symptom)
        
        # Also look for symptom patterns
        symptom_patterns = [
            r'itching|itchy|pruritus',
            r'redness|red|erythema',
            r'burning|burn|stinging',
            r'swelling|swollen|edema',
            r'blisters|blistering|vesicles',
            r'bumps|papules|nodules',
            r'scales|scaling|flaking',
            r'discoloration|pigmentation',
            r'pain|tenderness|sore'
        ]
        
        for pattern in symptom_patterns:
            if re.search(pattern, line_lower):
                match = re.search(pattern, line_lower)
                if match:
                    symptoms.append(match.group(0))
        
        return list(set(symptoms))  # Remove duplicates
    
    def _extract_treatment(self, line: str) -> str:
        """Extract treatment information"""
        treatment_keywords = [
            'treatment', 'therapy', 'medication', 'cream', 'ointment', 'gel',
            'topical', 'oral', 'injection', 'surgery', 'laser', 'phototherapy',
            'antihistamine', 'steroid', 'antibiotic', 'antifungal', 'antiviral'
        ]
        
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in treatment_keywords):
            return line
        
        return None
    
    def _extract_image_description(self, line: str) -> str:
        """Extract visual/image description features with enhanced pattern matching"""
        # Expanded image description keywords
        image_keywords = [
            'appears', 'looks like', 'characterized by', 'presents as',
            'color', 'shape', 'size', 'texture', 'border', 'pattern',
            'round', 'oval', 'irregular', 'asymmetric', 'symmetric',
            'red', 'brown', 'black', 'white', 'yellow', 'pink', 'purple',
            'raised', 'flat', 'bumpy', 'smooth', 'rough', 'scaly',
            'appearance', 'manifestation', 'clinical presentation', 'visual',
            'image', 'photograph', 'picture', 'seen as', 'typically',
            'usually', 'commonly', 'often', 'generally', 'may appear',
            'can present', 'shows', 'displays', 'exhibits', 'demonstrates'
        ]
        
        line_lower = line.lower()
        
        # Check for image description keywords
        if any(keyword in line_lower for keyword in image_keywords):
            # Also check if line contains visual characteristics
            has_visual_char = any(char in line_lower for char in self.visual_keywords)
            if has_visual_char or len(line.split()) >= 5:  # Substantial description
                return line
        
        # Pattern-based extraction for structured descriptions
        image_patterns = [
            r'(?:appears|presents|looks|seen)\s+(?:as|like)\s+[^.]{10,}',
            r'(?:characterized|identified|recognized)\s+by\s+[^.]{10,}',
            r'(?:color|shape|size|texture|border)\s+(?:is|are|of|:)\s+[^.]{5,}',
            r'(?:typically|usually|commonly|often)\s+[^.]{15,}',
        ]
        
        for pattern in image_patterns:
            if re.search(pattern, line_lower):
                return line
        
        return None
    
    def create_dermatology_chunks(self, dermatology_data: Dict[str, Any]) -> Tuple[List[str], List[Dict]]:
        """Create enhanced chunks for dermatology data with image analysis focus"""
        chunks = []
        metadata_list = []
        
        # Process diseases with visual features
        for disease in dermatology_data['diseases']:
            chunk_parts = [f"Skin Disease: {disease['name']}"]
            chunk_parts.append(f"Category: {disease['category']}")
            chunk_parts.append(f"Description: {disease['description']}")
            
            # Enhanced visual features (critical for image analysis)
            if disease['visual_features']:
                visual_text = ' '.join(disease['visual_features'][:7])  # Increased from 5 to 7
                chunk_parts.append(f"Visual Appearance: {visual_text}")
                chunk_parts.append(f"Image Characteristics: {visual_text}")
            
            # Detailed visual characteristics for image matching
            visual_chars = disease.get('visual_characteristics', {})
            if visual_chars:
                char_parts = []
                if visual_chars.get('colors'):
                    char_parts.append(f"Colors: {', '.join(visual_chars['colors'][:5])}")
                if visual_chars.get('shapes'):
                    char_parts.append(f"Shapes: {', '.join(visual_chars['shapes'][:5])}")
                if visual_chars.get('textures'):
                    char_parts.append(f"Textures: {', '.join(visual_chars['textures'][:5])}")
                if visual_chars.get('borders'):
                    char_parts.append(f"Borders: {', '.join(visual_chars['borders'][:5])}")
                if visual_chars.get('patterns'):
                    char_parts.append(f"Patterns: {', '.join(visual_chars['patterns'][:5])}")
                if visual_chars.get('elevation'):
                    char_parts.append(f"Elevation: {', '.join(visual_chars['elevation'][:5])}")
                if visual_chars.get('distribution'):
                    char_parts.append(f"Distribution: {', '.join(visual_chars['distribution'][:5])}")
                
                if char_parts:
                    chunk_parts.append(f"Visual Characteristics for Image Analysis:\n" + "\n".join(char_parts))
            
            # Symptoms
            if disease['symptoms']:
                symptoms_text = ', '.join(disease['symptoms'][:10])
                chunk_parts.append(f"Common Symptoms: {symptoms_text}")
            
            # Treatments
            if disease['treatments']:
                treatments_text = ' '.join(disease['treatments'][:3])
                chunk_parts.append(f"Treatment Options: {treatments_text}")
            
            # Enhanced image analysis searchable text
            if disease['visual_features']:
                chunk_parts.append(f"\nWhen analyzing skin images, look for: {', '.join(disease['visual_features'][:5])}")
                chunk_parts.append(f"This condition typically appears as: {disease['visual_features'][0] if disease['visual_features'] else 'various presentations'}")
                
                # Add searchable visual characteristics
                if visual_chars:
                    searchable_chars = []
                    for char_type, values in visual_chars.items():
                        if values:
                            searchable_chars.extend(values[:3])
                    if searchable_chars:
                        chunk_parts.append(f"Key visual indicators: {', '.join(searchable_chars)}")
            
            chunk_text = '\n'.join(chunk_parts)
            chunks.append(chunk_text)
            
            metadata_list.append({
                'source': 'encyclopedia',
                'type': 'dermatology',
                'disease_name': disease['name'],
                'category': disease['category'],
                'symptoms': disease['symptoms'],
                'visual_features': disease['visual_features'],
                'visual_characteristics': disease.get('visual_characteristics', {}),
                'has_treatment_info': len(disease['treatments']) > 0,
                'image_analysis_ready': len(disease['visual_features']) > 0 or bool(disease.get('visual_characteristics', {}))
            })
        
        # Create symptom-to-disease mapping chunks
        symptom_disease_map = {}
        for disease in dermatology_data['diseases']:
            for symptom in disease['symptoms']:
                if symptom not in symptom_disease_map:
                    symptom_disease_map[symptom] = []
                symptom_disease_map[symptom].append(disease['name'])
        
        for symptom, diseases in symptom_disease_map.items():
            chunk_parts = [f"Symptom: {symptom}"]
            chunk_parts.append(f"Possible Skin Conditions: {', '.join(diseases)}")
            chunk_parts.append(f"Recommended Specialist: Dermatologist")
            chunk_parts.append(f"Action: Consult a dermatologist for proper diagnosis")
            
            chunk_text = '\n'.join(chunk_parts)
            chunks.append(chunk_text)
            
            metadata_list.append({
                'source': 'encyclopedia',
                'type': 'symptom_mapping',
                'symptom': symptom,
                'possible_diseases': diseases,
                'specialty': 'Dermatology'
            })
        
        return chunks, metadata_list


class MentalHealthProcessor:
    """Process mental health CSV datasets for therapeutic AI context"""
    
    def __init__(self):
        self.categories = ['Mental Health', 'Therapy', 'Counseling', 'Psychology']
        
    def process_csv(self, file_path: str, category: str = 'mental_health') -> Tuple[List[str], List[Dict]]:
        """Process mental health CSV and return chunks + metadata"""
        import csv
        chunks = []
        metadata_list = []
        file_name = os.path.basename(file_path)
        
        print(f"🧠 Processing mental health CSV: {file_name}")
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                rows = list(reader)
                
                print(f"   ✅ Loaded {len(rows)} rows from {file_name}")
                
                for i, row in enumerate(rows):
                    # Try common column names
                    content_parts = []
                    context_data = {}
                    
                    # Question/Prompt
                    q_col = next((c for c in row.keys() if any(k in c.lower() for k in ['question', 'prompt', 'input', 'user'])), None)
                    # Answer/Response
                    a_col = next((c for c in row.keys() if any(k in c.lower() for k in ['answer', 'response', 'output', 'assistant', 'therapeutic'])), None)
                    
                    if q_col and row.get(q_col):
                        content_parts.append(f"Mental Health Query: {row[q_col]}")
                        context_data['question'] = row[q_col]
                    
                    if a_col and row.get(a_col):
                        content_parts.append(f"Therapeutic Response: {row[a_col]}")
                        context_data['response'] = row[a_col]
                    
                    # Add any other relevant columns as context
                    for k, v in row.items():
                        if k not in [q_col, a_col] and v:
                            content_parts.append(f"{k}: {v}")
                            context_data[k] = v
                    
                    if content_parts:
                        chunk_text = "\n".join(content_parts)
                        chunks.append(chunk_text)
                        
                        metadata_list.append({
                            'source': 'mental_health_dataset',
                            'type': 'mental_health',
                            'file_name': file_name,
                            'row_index': i,
                            'data': context_data
                        })
                        
        except Exception as e:
            print(f"   ❌ Error processing CSV {file_name}: {e}")
            
        return chunks, metadata_list


class DiseaseEncyclopediaProcessor:
    """Process disease encyclopedia PDFs for symptom-based matching"""
    
    def __init__(self):
        self.disease_patterns = [
            r'([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:is|are|refers to|characterized by)',
            r'Disease:\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)',
            r'Condition:\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)',
            r'([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+symptoms',
        ]
    
    def extract_disease_data(self, text: str) -> Dict[str, Any]:
        """Extract disease information with symptoms"""
        disease_data = {
            'diseases': [],
            'symptom_disease_map': {}
        }
        
        # Split into sections (diseases are usually separated)
        sections = re.split(r'\n{2,}', text)
        
        for section in sections:
            disease_info = self._extract_disease_section(section)
            if disease_info:
                disease_data['diseases'].append(disease_info)
                
                # Build symptom-to-disease mapping
                for symptom in disease_info.get('symptoms', []):
                    if symptom not in disease_data['symptom_disease_map']:
                        disease_data['symptom_disease_map'][symptom] = []
                    disease_data['symptom_disease_map'][symptom].append(disease_info['name'])
        
        return disease_data
    
    def _extract_disease_section(self, section: str) -> Dict[str, Any]:
        """Extract disease information from a text section"""
        lines = section.split('\n')
        disease_info = {
            'name': None,
            'description': '',
            'symptoms': [],
            'causes': [],
            'treatments': []
        }
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            # Extract disease name
            if not disease_info['name']:
                for pattern in self.disease_patterns:
                    match = re.search(pattern, line)
                    if match:
                        disease_info['name'] = match.group(1)
                        break
                
                # Fallback: look for capitalized words at start
                if not disease_info['name']:
                    words = line.split()
                    if words and words[0][0].isupper() and len(words[0]) > 3:
                        disease_info['name'] = words[0]
            
            # Extract symptoms
            if any(keyword in line.lower() for keyword in ['symptom', 'sign', 'manifestation']):
                # Extract symptom keywords
                symptom_keywords = [
                    'pain', 'fever', 'cough', 'headache', 'nausea', 'vomiting',
                    'diarrhea', 'fatigue', 'weakness', 'dizziness', 'rash',
                    'swelling', 'bleeding', 'breathing', 'chest', 'abdominal'
                ]
                for keyword in symptom_keywords:
                    if keyword in line.lower():
                        disease_info['symptoms'].append(keyword)
            
            # Extract causes
            if any(keyword in line.lower() for keyword in ['cause', 'due to', 'resulting from']):
                disease_info['causes'].append(line)
            
            # Extract treatments
            if any(keyword in line.lower() for keyword in ['treatment', 'therapy', 'medication', 'cure']):
                disease_info['treatments'].append(line)
            
            # Add to description
            if disease_info['description']:
                disease_info['description'] += ' ' + line
            else:
                disease_info['description'] = line
        
        if disease_info['name']:
            return disease_info
        return None
    
    def create_disease_chunks(self, disease_data: Dict[str, Any]) -> Tuple[List[str], List[Dict]]:
        """Create chunks for disease encyclopedia"""
        chunks = []
        metadata_list = []
        
        # Process each disease
        for disease in disease_data['diseases']:
            chunk_parts = [f"Disease: {disease['name']}"]
            chunk_parts.append(f"Description: {disease['description'][:500]}")
            
            if disease['symptoms']:
                symptoms_text = ', '.join(disease['symptoms'])
                chunk_parts.append(f"Symptoms: {symptoms_text}")
                chunk_parts.append(f"Common Symptoms Include: {symptoms_text}")
            
            if disease['causes']:
                causes_text = ' '.join(disease['causes'][:2])
                chunk_parts.append(f"Possible Causes: {causes_text}")
            
            if disease['treatments']:
                treatments_text = ' '.join(disease['treatments'][:2])
                chunk_parts.append(f"Treatment: {treatments_text}")
            
            chunk_parts.append(f"\nIf you experience symptoms like {', '.join(disease['symptoms'][:3]) if disease['symptoms'] else 'these symptoms'}, consult a healthcare professional.")
            
            chunk_text = '\n'.join(chunk_parts)
            chunks.append(chunk_text)
            
            metadata_list.append({
                'source': 'encyclopedia',
                'type': 'disease',
                'disease_name': disease['name'],
                'symptoms': disease['symptoms'],
                'has_treatment_info': len(disease['treatments']) > 0
            })
        
        # Create symptom-based search chunks
        for symptom, diseases in disease_data['symptom_disease_map'].items():
            chunk_parts = [f"User Symptom: {symptom}"]
            chunk_parts.append(f"Possible Diseases: {', '.join(diseases)}")
            chunk_parts.append(f"Action: Consult a healthcare provider for accurate diagnosis")
            
            chunk_text = '\n'.join(chunk_parts)
            chunks.append(chunk_text)
            
            metadata_list.append({
                'source': 'encyclopedia',
                'type': 'symptom_disease_mapping',
                'symptom': symptom,
                'possible_diseases': diseases
            })
        
        return chunks, metadata_list


def process_dermatology_pdf(pdf_path: str, base_metadata: Dict) -> Tuple[List[str], List[Dict]]:
    """Process dermatology PDF for skin disease analysis"""
    print(f"🔬 Processing dermatology PDF: {os.path.basename(pdf_path)}")
    
    processor = DermatologyProcessor()
    raw_text, pdf_metadata = extract_text_from_pdf(pdf_path)
    
    dermatology_data = processor.extract_dermatology_data(raw_text)
    
    print(f"   ✅ Extracted {len(dermatology_data['diseases'])} skin diseases")
    print(f"   ✅ Extracted {len(dermatology_data['symptoms'])} skin symptoms")
    print(f"   ✅ Extracted {len(dermatology_data['image_descriptions'])} image descriptions")
    
    chunks, metadata_list = processor.create_dermatology_chunks(dermatology_data)
    
    # Add base metadata
    for meta in metadata_list:
        meta.update({
            'source_file': base_metadata.get('source_file', ''),
            'encyclopedia_file': base_metadata.get('encyclopedia_file', '')
        })
    
    return chunks, metadata_list


def process_disease_pdf(pdf_path: str, base_metadata: Dict) -> Tuple[List[str], List[Dict]]:
    """Process disease encyclopedia PDF for symptom matching"""
    print(f"📖 Processing disease encyclopedia PDF: {os.path.basename(pdf_path)}")
    
    processor = DiseaseEncyclopediaProcessor()
    raw_text, pdf_metadata = extract_text_from_pdf(pdf_path)
    
    disease_data = processor.extract_disease_data(raw_text)
    
    print(f"   ✅ Extracted {len(disease_data['diseases'])} diseases")
    print(f"   ✅ Created {len(disease_data['symptom_disease_map'])} symptom mappings")
    
    chunks, metadata_list = processor.create_disease_chunks(disease_data)
    
    # Add base metadata
    for meta in metadata_list:
        meta.update({
            'source_file': base_metadata.get('source_file', ''),
            'encyclopedia_file': base_metadata.get('encyclopedia_file', '')
        })
    
    return chunks, metadata_list


def train_chatbot_from_pdfs(pdf_folder: str, output_path: str = "data/vector_store"):
    """
    Main training function: Process all PDFs and create unified vector store
    """
    print("🚀 Starting Comprehensive Chatbot Training")
    print("=" * 60)
    
    if not os.path.exists(pdf_folder):
        print(f"❌ PDF folder not found: {pdf_folder}")
        return
    
    pdf_files = [f for f in os.listdir(pdf_folder) if f.endswith('.pdf')]
    print(f"📚 Found {len(pdf_files)} PDF files to process")
    
    all_chunks = []
    all_metadata = []
    
    # Categorize PDFs
    dermatology_pdfs = [f for f in pdf_files if any(keyword in f.lower() 
                      for keyword in ['dermatology', 'skin', 'dermat'])]
    hospital_pdfs = [f for f in pdf_files if any(keyword in f.lower() 
                   for keyword in ['hospital', 'clinic', 'healthcare'])]
    disease_pdfs = [f for f in pdf_files if any(keyword in f.lower() 
                  for keyword in ['disease', 'encyclopedia', 'medical'])]
    other_pdfs = [f for f in pdf_files if f not in dermatology_pdfs + hospital_pdfs + disease_pdfs]
    
    print(f"\n📊 PDF Categorization:")
    print(f"   🔬 Dermatology PDFs: {len(dermatology_pdfs)}")
    print(f"   🏥 Hospital PDFs: {len(hospital_pdfs)}")
    print(f"   📖 Disease PDFs: {len(disease_pdfs)}")
    print(f"   📄 Other PDFs: {len(other_pdfs)}")
    
    # 🔥 NEW: Process Mental Health CSVs
    mh_dir = os.path.join(pdf_folder, 'mentalhealth-data')
    if os.path.exists(mh_dir):
        mh_files = [f for f in os.listdir(mh_dir) if f.endswith('.csv')]
        print(f"\n🧠 Found {len(mh_files)} mental health CSV datasets")
        mh_processor = MentalHealthProcessor()
        for mh_file in mh_files:
            mh_path = os.path.join(mh_dir, mh_file)
            chunks, metadata = mh_processor.process_csv(mh_path)
            all_chunks.extend(chunks)
            all_metadata.extend(metadata)
            print(f"   ✅ Added {len(chunks)} mental health chunks from {mh_file}")
    else:
        print(f"\n⚠️ Mental health directory not found at: {mh_dir}")
    
    # Process dermatology PDFs
    for pdf_file in dermatology_pdfs:
        pdf_path = os.path.join(pdf_folder, pdf_file)
        try:
            base_metadata = {
                'source_file': pdf_path,
                'encyclopedia_file': pdf_file,
                'category': 'dermatology'
            }
            chunks, metadata = process_dermatology_pdf(pdf_path, base_metadata)
            all_chunks.extend(chunks)
            all_metadata.extend(metadata)
            print(f"   ✅ Added {len(chunks)} dermatology chunks from {pdf_file}")
        except Exception as e:
            print(f"   ❌ Error processing {pdf_file}: {e}")
            continue
    
    # Process hospital PDFs
    for pdf_file in hospital_pdfs:
        pdf_path = os.path.join(pdf_folder, pdf_file)
        try:
            base_metadata = {
                'source_file': pdf_path,
                'encyclopedia_file': pdf_file,
                'category': 'hospital'
            }
            raw_text, pdf_metadata = extract_text_from_pdf(pdf_path)
            chunks, metadata = enhance_hospital_metadata(raw_text, base_metadata)
            all_chunks.extend(chunks)
            all_metadata.extend(metadata)
            print(f"   ✅ Added {len(chunks)} hospital chunks from {pdf_file}")
        except Exception as e:
            print(f"   ❌ Error processing {pdf_file}: {e}")
            continue
    
    # Process disease PDFs
    for pdf_file in disease_pdfs:
        pdf_path = os.path.join(pdf_folder, pdf_file)
        try:
            base_metadata = {
                'source_file': pdf_path,
                'encyclopedia_file': pdf_file,
                'category': 'disease'
            }
            chunks, metadata = process_disease_pdf(pdf_path, base_metadata)
            all_chunks.extend(chunks)
            all_metadata.extend(metadata)
            print(f"   ✅ Added {len(chunks)} disease chunks from {pdf_file}")
        except Exception as e:
            print(f"   ❌ Error processing {pdf_file}: {e}")
            continue
    
    # Process other PDFs (general medical)
    for pdf_file in other_pdfs:
        pdf_path = os.path.join(pdf_folder, pdf_file)
        try:
            base_metadata = {
                'source_file': pdf_path,
                'encyclopedia_file': pdf_file,
                'category': 'medical'
            }
            raw_text, pdf_metadata = extract_text_from_pdf(pdf_path)
            chunks, metadata = enhance_medical_metadata(raw_text, base_metadata)
            all_chunks.extend(chunks)
            all_metadata.extend(metadata)
            print(f"   ✅ Added {len(chunks)} medical chunks from {pdf_file}")
        except Exception as e:
            print(f"   ❌ Error processing {pdf_file}: {e}")
            continue
    
    # Create unified vector store
    print(f"\n🔨 Building unified vector store...")
    print(f"   📊 Total chunks: {len(all_chunks)}")
    
    vector_store = VectorStore()
    vector_store.build_index(all_chunks, all_metadata)
    
    # Save vector store
    os.makedirs(os.path.dirname(output_path) if os.path.dirname(output_path) else '.', exist_ok=True)
    vector_store.save(output_path)
    
    stats = vector_store.get_stats()
    print(f"\n✅ Training Complete!")
    print(f"   📊 Total chunks: {stats['total_chunks']}")
    print(f"   💾 Vector store saved to: {output_path}")
    print(f"   🎯 Ready for chatbot queries")
    
    return vector_store


if __name__ == "__main__":
    # Train chatbot with all PDFs
    pdf_folder = "data/pdf_encyclopedia"
    train_chatbot_from_pdfs(pdf_folder)

