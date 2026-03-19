"""
Complete Medicine Information System
Comprehensive drug database with safety features
"""

import json
import re
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass

@dataclass
class MedicineInfo:
    """Structured medicine information"""
    generic_name: str
    brand_names: List[str]
    drug_class: str
    uses: List[str]
    how_it_works: str
    dosage_range: str
    side_effects: List[str]
    warnings: List[str]
    contraindications: List[str]
    drug_interactions: List[str]
    pregnancy_safety: str
    storage_instructions: str

class MedicineDatabase:
    """Comprehensive medicine information system"""
    
    def __init__(self):
        self.medicines = self._initialize_medicine_database()
        self.drug_classes = self._initialize_drug_classes()
        
    def _initialize_medicine_database(self) -> Dict[str, MedicineInfo]:
        """Initialize comprehensive medicine database"""
        return {
            # Painkillers
            'paracetamol': MedicineInfo(
                generic_name='Paracetamol',
                brand_names=['Tylenol', 'Crocin', 'Calpol', 'Panadol'],
                drug_class='Analgesic - Antipyretic',
                uses=['Mild to moderate pain', 'Fever reduction', 'Headache', 'Muscle aches'],
                how_it_works='Blocks pain signals in the brain and reduces fever by acting on the hypothalamus',
                dosage_range='Adults: 500-1000mg every 4-6 hours (max 4000mg/day)',
                side_effects=['Rare: liver damage with high doses', 'Skin rash', 'Allergic reactions'],
                warnings=['Do not exceed recommended dose', 'Avoid with alcohol', 'Liver disease patients consult doctor'],
                contraindications=['Severe liver disease', 'Allergy to paracetamol'],
                drug_interactions=['Warfarin', 'Alcohol', 'Certain seizure medications'],
                pregnancy_safety='Generally considered safe in pregnancy when used as directed',
                storage_instructions='Store at room temperature, away from moisture and heat'
            ),
            
            'ibuprofen': MedicineInfo(
                generic_name='Ibuprofen',
                brand_names=['Advil', 'Motrin', 'Brufen', 'Neurofen'],
                drug_class='NSAID (Non-Steroidal Anti-Inflammatory Drug)',
                uses=['Pain relief', 'Inflammation reduction', 'Fever', 'Arthritis', 'Menstrual cramps'],
                how_it_works='Blocks prostaglandin production, reducing pain and inflammation',
                dosage_range='Adults: 200-400mg every 4-6 hours (max 1200mg/day over-the-counter)',
                side_effects=['Stomach upset', 'Nausea', 'Headache', 'Dizziness', 'Increased bleeding risk'],
                warnings=['Take with food', 'Avoid if you have stomach ulcers', 'May increase heart attack risk'],
                contraindications=['Stomach ulcers', 'Kidney disease', 'Heart failure', 'Bleeding disorders'],
                drug_interactions=['Aspirin', 'Blood thinners', 'Blood pressure medications', 'Methotrexate'],
                pregnancy_safety='Avoid in third trimester, consult doctor in first and second trimesters',
                storage_instructions='Store at room temperature, protect from light'
            ),
            
            'aspirin': MedicineInfo(
                generic_name='Aspirin',
                brand_names=['Ecotrin', 'Bayer Aspirin', 'Disprin'],
                drug_class='NSAID - Antiplatelet',
                uses=['Pain relief', 'Fever reduction', 'Blood thinner (low dose)', 'Heart attack prevention'],
                how_it_works='Blocks prostaglandins and prevents blood clot formation',
                dosage_range='Pain: 325-650mg every 4 hours. Heart protection: 81mg daily',
                side_effects=['Stomach irritation', 'Bleeding', 'Tinnitus (high doses)', 'Reye\'s syndrome in children'],
                warnings=['Do not give to children under 18 with fever', 'May cause stomach bleeding'],
                contraindications=['Bleeding disorders', 'Stomach ulcers', 'Asthma (in some people)', 'Children with viral illness'],
                drug_interactions=['Blood thinners', 'NSAIDs', 'Methotrexate', 'SSRIs'],
                pregnancy_safety='Generally avoided, especially in third trimester',
                storage_instructions='Store at room temperature, keep container tightly closed'
            ),
            
            # Antibiotics
            'amoxicillin': MedicineInfo(
                generic_name='Amoxicillin',
                brand_names=['Amoxil', 'Augmentin (with clavulanate)', 'Moxikind'],
                drug_class='Penicillin Antibiotic',
                uses=['Bacterial infections', 'Strep throat', 'Ear infections', 'UTI', 'Respiratory infections'],
                how_it_works='Kills bacteria by preventing cell wall formation',
                dosage_range='Adults: 250-500mg every 8 hours or 500-875mg every 12 hours',
                side_effects=['Diarrhea', 'Nausea', 'Rash', 'Yeast infections', 'Allergic reactions'],
                warnings=['Complete full course', 'May reduce birth control pill effectiveness'],
                contraindications=['Penicillin allergy', 'Mononucleosis'],
                drug_interactions=['Birth control pills', 'Blood thinners', 'Other antibiotics'],
                pregnancy_safety='Generally considered safe in pregnancy',
                storage_instructions='Store at room temperature, discard after 14 days of mixed suspension'
            ),
            
            # Diabetes medications
            'metformin': MedicineInfo(
                generic_name='Metformin',
                brand_names=['Glucophage', 'Fortamet', 'Riomet'],
                drug_class='Biguanide - Antidiabetic',
                uses=['Type 2 diabetes', 'PCOS', 'Prediabetes (sometimes)'],
                how_it_works='Reduces glucose production in liver and improves insulin sensitivity',
                dosage_range='Start 500mg once daily, increase to 2000mg/day as needed',
                side_effects=['Diarrhea', 'Nausea', 'Stomach upset', 'Metallic taste', 'Vitamin B12 deficiency'],
                warnings=['May cause lactic acidosis (rare)', 'Monitor kidney function', 'Take with meals'],
                contraindications=['Severe kidney disease', 'Liver failure', 'Acute heart failure'],
                drug_interactions=['Contrast dye', 'Alcohol', 'Certain diuretics'],
                pregnancy_safety='Generally continued in pregnancy under medical supervision',
                storage_instructions='Store at room temperature, protect from moisture'
            ),
            
            # Cardiovascular
            'atorvastatin': MedicineInfo(
                generic_name='Atorvastatin',
                brand_names=['Lipitor', 'Atorva'],
                drug_class='Statin - Cholesterol Lowering',
                uses=['High cholesterol', 'Heart disease prevention', 'Stroke prevention'],
                how_it_works='Blocks cholesterol production in the liver',
                dosage_range='10-80mg once daily, usually taken at bedtime',
                side_effects=['Muscle pain', 'Liver enzyme elevation', 'Digestive problems', 'Headache'],
                warnings=['Monitor liver function', 'Report muscle pain immediately', 'Avoid grapefruit juice'],
                contraindications=['Liver disease', 'Pregnancy', 'Breastfeeding'],
                drug_interactions=['Grapefruit juice', 'Certain antibiotics', 'Antifungals', 'Birth control pills'],
                pregnancy_safety='Contraindicated in pregnancy',
                storage_instructions='Store at room temperature, protect from light'
            ),
            
            # Mental Health
            'sertraline': MedicineInfo(
                generic_name='Sertraline',
                brand_names=['Zoloft', 'Serlift', 'Serta'],
                drug_class='SSRI Antidepressant',
                uses=['Depression', 'Anxiety', 'OCD', 'PTSD', 'Panic disorder'],
                how_it_works='Increases serotonin levels in the brain by blocking reuptake',
                dosage_range='25-200mg once daily, usually in the morning',
                side_effects=['Nausea', 'Insomnia', 'Sexual dysfunction', 'Headache', 'Dry mouth'],
                warnings=['May increase suicidal thoughts initially', 'Do not stop abruptly', 'Takes 4-6 weeks for full effect'],
                contraindications=['MAOI use (within 14 days)', 'Severe liver disease'],
                drug_interactions=['MAOIs', 'Blood thinners', 'NSAIDs', 'Triptans'],
                pregnancy_safety='Benefits may outweigh risks - discuss with doctor',
                storage_instructions='Store at room temperature, away from moisture'
            ),
            
            # Respiratory
            'salbutamol': MedicineInfo(
                generic_name='Salbutamol (Albuterol)',
                brand_names=['Ventolin', 'ProAir', 'Proventil'],
                drug_class='Beta-2 Agonist - Bronchodilator',
                uses=['Asthma', 'COPD', 'Exercise-induced bronchospasm', 'Allergic reactions'],
                how_it_works='Relaxes airway muscles to improve breathing',
                dosage_range='Inhaler: 1-2 puffs every 4-6 hours as needed',
                side_effects=['Tremor', 'Nervousness', 'Headache', 'Rapid heartbeat', 'Throat irritation'],
                warnings=['Do not exceed recommended dose', 'May cause paradoxical bronchospasm'],
                contraindications=['Severe heart disease', 'Certain arrhythmias'],
                drug_interactions=['Beta blockers', 'Diuretics', 'Other stimulants'],
                pregnancy_safety='Generally considered safe when used as directed',
                storage_instructions=['Store at room temperature', 'Clean inhaler regularly', 'Protect from extreme temperatures']
            )
        }
    
    def _initialize_drug_classes(self) -> Dict[str, List[str]]:
        """Initialize drug class categories"""
        return {
            'antibiotic': ['amoxicillin', 'azithromycin', 'ciprofloxacin', 'doxycycline'],
            'painkiller': ['paracetamol', 'ibuprofen', 'aspirin', 'naproxen'],
            'antidiabetic': ['metformin', 'insulin', 'glipizide', 'empagliflozin'],
            'statin': ['atorvastatin', 'simvastatin', 'rosuvastatin'],
            'antidepressant': ['sertraline', 'fluoxetine', 'escitalopram', 'duloxetine'],
            'blood_pressure': ['lisinopril', 'amlodipine', 'metoprolol', 'losartan'],
            'bronchodilator': ['salbutamol', 'formoterol', 'tiotropium']
        }

class MedicineSearchService:
    """Service for searching and providing medicine information"""
    
    def __init__(self):
        self.db = MedicineDatabase()
        
    def search_medicine(self, query: str, search_type: str = 'all') -> List[Dict]:
        """Search for medicines by various criteria"""
        query = query.lower().strip()
        results = []
        
        if search_type == 'all' or search_type == 'name':
            # Search by generic name
            if query in self.db.medicines:
                results.append(self._format_medicine_info(self.db.medicines[query]))
            
            # Search by brand name
            for med_info in self.db.medicines.values():
                for brand in med_info.brand_names:
                    if query in brand.lower():
                        results.append(self._format_medicine_info(med_info))
                        break
        
        if search_type == 'all' or search_type == 'class':
            # Search by drug class
            for class_name, generics in self.db.drug_classes.items():
                if query in class_name:
                    for generic in generics:
                        if generic in self.db.medicines:
                            results.append(self._format_medicine_info(self.db.medicines[generic]))
        
        if search_type == 'all' or search_type == 'disease':
            # Search by use/indication
            for med_info in self.db.medicines.values():
                for use in med_info.uses:
                    if query in use.lower():
                        results.append(self._format_medicine_info(med_info))
                        break
        
        # Remove duplicates
        unique_results = []
        seen = set()
        for result in results:
            key = result['generic_name']
            if key not in seen:
                seen.add(key)
                unique_results.append(result)
        
        return unique_results
    
    def get_medicine_details(self, generic_name: str) -> Optional[Dict]:
        """Get detailed information about a specific medicine"""
        generic_name = generic_name.lower()
        if generic_name in self.db.medicines:
            return self._format_medicine_info(self.db.medicines[generic_name])
        return None
    
    def check_drug_interactions(self, medicines: List[str]) -> Dict:
        """Check for potential drug interactions"""
        interactions = []
        severe_interactions = []
        
        for i, med1 in enumerate(medicines):
            for med2 in medicines[i+1:]:
                interaction = self._check_interaction_between(med1, med2)
                if interaction:
                    if interaction['severity'] == 'severe':
                        severe_interactions.append(interaction)
                    else:
                        interactions.append(interaction)
        
        return {
            'severe_interactions': severe_interactions,
            'moderate_interactions': interactions,
            'total_interactions': len(severe_interactions) + len(interactions)
        }
    
    def _format_medicine_info(self, med_info: MedicineInfo) -> Dict:
        """Format medicine information for display"""
        return {
            'generic_name': med_info.generic_name,
            'brand_names': med_info.brand_names,
            'drug_class': med_info.drug_class,
            'uses': med_info.uses,
            'how_it_works': med_info.how_it_works,
            'dosage_range': med_info.dosage_range,
            'side_effects': med_info.side_effects,
            'warnings': med_info.warnings,
            'contraindications': med_info.contraindications,
            'drug_interactions': med_info.drug_interactions,
            'pregnancy_safety': med_info.pregnancy_safety,
            'storage_instructions': med_info.storage_instructions
        }
    
    def _check_interaction_between(self, med1: str, med2: str) -> Optional[Dict]:
        """Check interaction between two specific medicines"""
        med1_info = self.db.medicines.get(med1.lower())
        med2_info = self.db.medicines.get(med2.lower())
        
        if not med1_info or not med2_info:
            return None
        
        # Check if med2 is in med1's interactions
        if med2.lower() in [i.lower() for i in med1_info.drug_interactions]:
            return {
                'medicine1': med1,
                'medicine2': med2,
                'interaction_type': 'moderate',
                'description': f'{med1} may interact with {med2}',
                'severity': 'moderate'
            }
        
        # Check for class-based interactions
        med1_class = med1_info.drug_class
        med2_class = med2_info.drug_class
        
        # NSAID interactions
        if 'NSAID' in med1_class and 'NSAID' in med2_class:
            return {
                'medicine1': med1,
                'medicine2': med2,
                'interaction_type': 'increased_risk',
                'description': 'Taking two NSAIDs increases risk of stomach bleeding and kidney problems',
                'severity': 'severe'
            }
        
        # Multiple antidepressants
        if 'Antidepressant' in med1_class and 'Antidepressant' in med2_class:
            return {
                'medicine1': med1,
                'medicine2': med2,
                'interaction_type': 'serotonin_syndrome',
                'description': 'Combining antidepressants may increase risk of serotonin syndrome',
                'severity': 'severe'
            }
        
        return None
    
    def generate_medicine_response(self, medicine_info: Dict) -> str:
        """Generate formatted response with medicine information"""
        
        response_parts = [
            f"💊 **{medicine_info['generic_name'].title()}**",
            f"**Brand Names:** {', '.join(medicine_info['brand_names'])}",
            f"**Drug Class:** {medicine_info['drug_class']}",
            "",
            "**🎯 Uses:**"
        ]
        
        for use in medicine_info['uses']:
            response_parts.append(f"• {use}")
        
        response_parts.extend([
            "",
            "**⚙️ How It Works:**",
            medicine_info['how_it_works'],
            "",
            "**📏 General Dosage Range:**",
            medicine_info['dosage_range'],
            "",
            "**⚠️ Common Side Effects:**"
        ])
        
        for side_effect in medicine_info['side_effects']:
            response_parts.append(f"• {side_effect}")
        
        response_parts.extend([
            "",
            "**🚨 Important Warnings:**"
        ])
        
        for warning in medicine_info['warnings']:
            response_parts.append(f"• {warning}")
        
        response_parts.extend([
            "",
            "**🚫 Contraindications (Do NOT use if you have):**"
        ])
        
        for contraindication in medicine_info['contraindications']:
            response_parts.append(f"• {contraindication}")
        
        response_parts.extend([
            "",
            "**🤰 Pregnancy Safety:**",
            medicine_info['pregnancy_safety'],
            "",
            "**📦 Storage:**",
            medicine_info['storage_instructions'],
            "",
            "⚠️ **IMPORTANT MEDICAL DISCLAIMER**",
            "**Do not start or stop any medication without consulting a licensed doctor.**",
            "**This information is for educational purposes only and is not a substitute for professional medical advice.**"
        ])
        
        return "\n".join(response_parts)
