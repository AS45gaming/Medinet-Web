"""
Medicine PDF Analyzer System
Analyzes medicine PDFs and provides disease-wise medicine suggestions
"""

import os
import json
import pandas as pd
import PyPDF2
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
import re
from pathlib import Path

@dataclass
class MedicineInfo:
    """Data class for medicine information"""
    id: int
    brand_name: str
    generic_name: str
    category: str
    dosage_form: str
    strength: str
    used_for: List[str]
    prescription_required: bool
    source: str = "database"

@dataclass
class DiseaseMedicineMapping:
    """Data class for disease-medicine mapping"""
    disease: str
    medicines: List[MedicineInfo]
    categories: List[str]
    prescription_only_count: int
    otc_count: int

class MedicinePDFAnalyzer:
    """Analyzes medicine PDFs and CSV to create comprehensive medicine database"""
    
    def __init__(self, data_directory: str = "data/pdf_encyclopedia"):
        self.data_directory = Path(data_directory)
        self.medicines: List[MedicineInfo] = []
        self.disease_medicine_map: Dict[str, DiseaseMedicineMapping] = {}
        self.medicine_categories = set()
        
    def load_csv_medicines(self) -> None:
        """Load medicines from CSV file"""
        csv_path = self.data_directory / "medicine_550_dataset.csv"
        
        if not csv_path.exists():
            print(f"❌ CSV file not found: {csv_path}")
            return
            
        try:
            df = pd.read_csv(csv_path)
            print(f"📊 Loaded {len(df)} medicines from CSV")
            
            for _, row in df.iterrows():
                # Parse used_for field (semicolon separated)
                used_for_list = [disease.strip() for disease in str(row['Used_For']).split(';') if disease.strip()]
                
                medicine = MedicineInfo(
                    id=int(row['ID']),
                    brand_name=str(row['Brand_Name']),
                    generic_name=str(row['Generic_Name']),
                    category=str(row['Category']),
                    dosage_form=str(row['Dosage_Form']),
                    strength=str(row['Strength']),
                    used_for=used_for_list,
                    prescription_required=str(row['Prescription']).lower() == 'yes',
                    source="CSV Database"
                )
                
                self.medicines.append(medicine)
                self.medicine_categories.add(medicine.category)
                
            print(f"✅ Successfully loaded {len(self.medicines)} medicines")
            print(f"📋 Categories found: {sorted(self.medicine_categories)}")
            
        except Exception as e:
            print(f"❌ Error loading CSV: {e}")
            
    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """Extract text from PDF file"""
        try:
            with open(pdf_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page_num in range(len(pdf_reader.pages)):
                    page = pdf_reader.pages[page_num]
                    text += page.extract_text() + "\n"
                return text
        except Exception as e:
            print(f"❌ Error extracting text from {pdf_path}: {e}")
            return ""
            
    def parse_medicine_from_text(self, text: str, source: str) -> List[MedicineInfo]:
        """Parse medicine information from extracted text"""
        medicines = []
        
        # Common patterns for medicine information
        medicine_patterns = [
            r'([A-Z][a-zA-Z\s]+)\s+(\d+(?:\.\d+)?[mgmc]+)',
            r'([A-Z][a-zA-Z\s]+)\s+(Tablet|Capsule|Syrup|Injection)',
            r'Generic:\s*([A-Za-z\s]+)',
            r'Brand:\s*([A-Za-z\s]+)',
            r'Used for:\s*([A-Za-z,\s]+)',
            r'Indication:\s*([A-Za-z,\s]+)'
        ]
        
        lines = text.split('\n')
        current_medicine = {}
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
                
            # Try to match medicine patterns
            for pattern in medicine_patterns:
                matches = re.findall(pattern, line, re.IGNORECASE)
                if matches:
                    # Process matches based on pattern type
                    if 'Generic:' in line or 'Brand:' in line:
                        current_medicine['name'] = matches[0][0].strip()
                    elif 'Used for:' in line or 'Indication:' in line:
                        current_medicine['used_for'] = [d.strip() for d in matches[0][0].split(',')]
                    elif len(matches[0]) == 2:
                        current_medicine['name'] = matches[0][0].strip()
                        current_medicine['strength'] = matches[0][1].strip()
                        
            # Check if we have enough information to create a medicine
            if 'name' in current_medicine and 'used_for' in current_medicine:
                medicine = MedicineInfo(
                    id=len(self.medicines) + len(medicines) + 1,
                    brand_name=current_medicine.get('name', ''),
                    generic_name=current_medicine.get('name', ''),
                    category='Extracted',
                    dosage_form='Tablet',
                    strength=current_medicine.get('strength', 'Unknown'),
                    used_for=current_medicine.get('used_for', []),
                    prescription_required=True,  # Default to prescription required
                    source=source
                )
                medicines.append(medicine)
                current_medicine = {}
                
        return medicines
        
    def load_pdf_medicines(self) -> None:
        """Load medicines from PDF files"""
        pdf_files = [
            "medicine_550_dataset.pdf",
            "medicine_550_dataset (1).pdf"
        ]
        
        for pdf_file in pdf_files:
            pdf_path = self.data_directory / pdf_file
            if pdf_path.exists():
                print(f"📄 Processing PDF: {pdf_file}")
                text = self.extract_text_from_pdf(str(pdf_path))
                if text:
                    medicines = self.parse_medicine_from_text(text, pdf_file)
                    self.medicines.extend(medicines)
                    print(f"✅ Extracted {len(medicines)} medicines from {pdf_file}")
            else:
                print(f"⚠️ PDF file not found: {pdf_file}")
                
    def create_disease_medicine_mapping(self) -> None:
        """Create mapping of diseases to medicines"""
        disease_map = {}
        
        for medicine in self.medicines:
            for disease in medicine.used_for:
                disease_key = disease.lower().strip()
                
                if disease_key not in disease_map:
                    disease_map[disease_key] = {
                        'medicines': [],
                        'categories': set(),
                        'prescription_only': 0,
                        'otc': 0
                    }
                    
                disease_map[disease_key]['medicines'].append(medicine)
                disease_map[disease_key]['categories'].add(medicine.category)
                
                if medicine.prescription_required:
                    disease_map[disease_key]['prescription_only'] += 1
                else:
                    disease_map[disease_key]['otc'] += 1
                    
        # Convert to DiseaseMedicineMapping objects
        for disease, data in disease_map.items():
            self.disease_medicine_map[disease] = DiseaseMedicineMapping(
                disease=disease.title(),
                medicines=data['medicines'],
                categories=list(data['categories']),
                prescription_only_count=data['prescription_only'],
                otc_count=data['otc']
            )
            
        print(f"🗺️ Created disease-medicine mapping for {len(self.disease_medicine_map)} diseases")
        
    def search_medicines_by_disease(self, disease_query: str) -> Optional[DiseaseMedicineMapping]:
        """Search medicines by disease name"""
        disease_key = disease_query.lower().strip()
        
        # Direct match
        if disease_key in self.disease_medicine_map:
            return self.disease_medicine_map[disease_key]
            
        # Partial match
        for disease, mapping in self.disease_medicine_map.items():
            if disease_key in disease or disease in disease_key:
                return mapping
                
        return None
        
    def search_medicines_by_name(self, medicine_query: str) -> List[MedicineInfo]:
        """Search medicines by brand or generic name"""
        query = medicine_query.lower().strip()
        results = []
        
        for medicine in self.medicines:
            if (query in medicine.brand_name.lower() or 
                query in medicine.generic_name.lower()):
                results.append(medicine)
                
        return results
        
    def get_medicine_by_id(self, medicine_id: int) -> Optional[MedicineInfo]:
        """Get medicine by ID"""
        for medicine in self.medicines:
            if medicine.id == medicine_id:
                return medicine
        return None
        
    def analyze_prescription_medicines(self, medicine_names: List[str]) -> Dict:
        """Analyze prescription medicines against database"""
        analysis = {
            'found_medicines': [],
            'not_found': [],
            'prescription_required': [],
            'otc_medicines': [],
            'categories': set(),
            'drug_interactions': [],
            'warnings': []
        }
        
        for name in medicine_names:
            found = False
            matches = self.search_medicines_by_name(name)
            
            if matches:
                found = True
                best_match = matches[0]  # Take first match
                analysis['found_medicines'].append(best_match)
                analysis['categories'].add(best_match.category)
                
                if best_match.prescription_required:
                    analysis['prescription_required'].append(best_match)
                else:
                    analysis['otc_medicines'].append(best_match)
                    
            if not found:
                analysis['not_found'].append(name)
                
        # Check for potential interactions (simplified)
        if len(analysis['prescription_required']) > 1:
            analysis['warnings'].append("Multiple prescription medications detected - consult doctor")
            
        if 'Antibiotic' in analysis['categories'] and 'NSAID' in analysis['categories']:
            analysis['drug_interactions'].append("Antibiotic + NSAID interaction possible")
            
        analysis['categories'] = list(analysis['categories'])
        
        return analysis
        
    def get_statistics(self) -> Dict:
        """Get database statistics"""
        return {
            'total_medicines': len(self.medicines),
            'total_diseases': len(self.disease_medicine_map),
            'categories': sorted(self.medicine_categories),
            'prescription_medicines': len([m for m in self.medicines if m.prescription_required]),
            'otc_medicines': len([m for m in self.medicines if not m.prescription_required])
        }
        
    def initialize(self) -> None:
        """Initialize the medicine database"""
        print("🚀 Initializing Medicine PDF Analyzer...")
        
        self.load_csv_medicines()
        self.load_pdf_medicines()
        self.create_disease_medicine_mapping()
        
        stats = self.get_statistics()
        print(f"📊 Database Statistics:")
        print(f"   Total Medicines: {stats['total_medicines']}")
        print(f"   Total Diseases: {stats['total_diseases']}")
        print(f"   Categories: {len(stats['categories'])}")
        print(f"   Prescription Required: {stats['prescription_medicines']}")
        print(f"   Over the Counter: {stats['otc_medicines']}")
        
        print("✅ Medicine PDF Analyzer initialized successfully!")

# Global instance
medicine_analyzer = MedicinePDFAnalyzer()

if __name__ == "__main__":
    # Test the analyzer
    analyzer = MedicinePDFAnalyzer()
    analyzer.initialize()
    
    # Test searches
    print("\n🔍 Testing searches:")
    
    # Search by disease
    fever_meds = analyzer.search_medicines_by_disease("fever")
    if fever_meds:
        print(f"Fever medicines: {len(fever_meds.medicines)} found")
        
    # Search by name
    paracetamol = analyzer.search_medicines_by_name("paracetamol")
    print(f"Paracetamol results: {len(paracetamol)} found")
    
    # Test prescription analysis
    test_meds = ["Paracetamol 500mg", "Amoxicillin 500mg"]
    analysis = analyzer.analyze_prescription_medicines(test_meds)
    print(f"Prescription analysis: {analysis}")
