"""
Medical API Integrations
Connects to free, trusted medical data sources:
- MedlinePlus (NIH) for disease information
- OpenFDA for medicine/drug information
- RxNorm for drug standardization
- WHO for global health statistics
"""

import requests
import json
from typing import Dict, List, Optional, Any
import logging

logger = logging.getLogger(__name__)

class MedicalAPIService:
    """Centralized service for all medical API integrations"""
    
    def __init__(self):
        # API Base URLs
        self.medlineplus_base = "https://connect.medlineplus.gov/service"
        self.openfda_base = "https://api.fda.gov"
        self.rxnorm_base = "https://rxnav.nlm.nih.gov/REST"
        self.who_base = "https://ghoapi.azureedge.net/api"
        
        # Cache for API responses (simple in-memory cache)
        self.cache = {}
        
    def get_disease_info(self, disease_name: str) -> Optional[Dict[str, Any]]:
        """
        Get disease information from MedlinePlus Connect API
        Returns structured disease data including description, symptoms, causes, treatment
        """
        try:
            # Check cache first
            cache_key = f"disease_{disease_name.lower()}"
            if cache_key in self.cache:
                logger.info(f"✅ Cache hit for disease: {disease_name}")
                return self.cache[cache_key]
            
            # MedlinePlus Connect API query
            params = {
                'mainSearchCriteria.v.c': disease_name,
                'knowledgeResponseType': 'application/json'
            }
            
            response = requests.get(self.medlineplus_base, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                # Extract relevant information
                disease_info = {
                    'source': 'MedlinePlus (NIH)',
                    'name': disease_name,
                    'entries': []
                }
                
                # Parse the response structure
                if 'feed' in data and 'entry' in data['feed']:
                    for entry in data['feed']['entry']:
                        disease_entry = {
                            'title': entry.get('title', {}).get('_value', ''),
                            'summary': entry.get('summary', {}).get('_value', ''),
                            'link': entry.get('link', [{}])[0].get('href', '') if entry.get('link') else ''
                        }
                        disease_info['entries'].append(disease_entry)
                
                # Cache the result
                self.cache[cache_key] = disease_info
                logger.info(f"✅ Retrieved disease info for: {disease_name}")
                return disease_info
            else:
                logger.warning(f"⚠️ MedlinePlus API returned status {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"❌ Error fetching disease info: {e}")
            return None
    
    def get_medicine_info(self, medicine_name: str) -> Optional[Dict[str, Any]]:
        """
        Get comprehensive medicine information from OpenFDA API
        Returns drug label data including uses, warnings, side effects, interactions
        """
        try:
            # Check cache
            cache_key = f"medicine_{medicine_name.lower()}"
            if cache_key in self.cache:
                logger.info(f"✅ Cache hit for medicine: {medicine_name}")
                return self.cache[cache_key]
            
            # OpenFDA Drug Label API
            url = f"{self.openfda_base}/drug/label.json"
            params = {
                'search': f'openfda.brand_name:"{medicine_name}" OR openfda.generic_name:"{medicine_name}"',
                'limit': 1
            }
            
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                if 'results' in data and len(data['results']) > 0:
                    result = data['results'][0]
                    
                    medicine_info = {
                        'source': 'OpenFDA',
                        'name': medicine_name,
                        'brand_names': result.get('openfda', {}).get('brand_name', []),
                        'generic_name': result.get('openfda', {}).get('generic_name', []),
                        'manufacturer': result.get('openfda', {}).get('manufacturer_name', []),
                        'substance_name': result.get('openfda', {}).get('substance_name', []),
                        'product_type': result.get('openfda', {}).get('product_type', []),
                        'route': result.get('openfda', {}).get('route', []),
                        
                        # Critical information
                        'indications_and_usage': result.get('indications_and_usage', []),
                        'dosage_and_administration': result.get('dosage_and_administration', []),
                        'warnings': result.get('warnings', []),
                        'warnings_and_cautions': result.get('warnings_and_cautions', []),
                        'adverse_reactions': result.get('adverse_reactions', []),
                        'drug_interactions': result.get('drug_interactions', []),
                        'contraindications': result.get('contraindications', []),
                        'pregnancy': result.get('pregnancy', []),
                        'pediatric_use': result.get('pediatric_use', []),
                        'geriatric_use': result.get('geriatric_use', []),
                        'overdosage': result.get('overdosage', []),
                        'description': result.get('description', []),
                        'clinical_pharmacology': result.get('clinical_pharmacology', []),
                        'how_supplied': result.get('how_supplied', []),
                        'storage_and_handling': result.get('storage_and_handling', [])
                    }
                    
                    # Cache the result
                    self.cache[cache_key] = medicine_info
                    logger.info(f"✅ Retrieved medicine info for: {medicine_name}")
                    return medicine_info
                else:
                    logger.warning(f"⚠️ No results found for medicine: {medicine_name}")
                    return None
            else:
                logger.warning(f"⚠️ OpenFDA API returned status {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"❌ Error fetching medicine info: {e}")
            return None
    
    def get_drug_standardization(self, drug_name: str) -> Optional[Dict[str, Any]]:
        """
        Get standardized drug information from RxNorm API
        Returns drug class, generic/brand mapping, related drugs
        """
        try:
            # Check cache
            cache_key = f"rxnorm_{drug_name.lower()}"
            if cache_key in self.cache:
                logger.info(f"✅ Cache hit for RxNorm: {drug_name}")
                return self.cache[cache_key]
            
            # RxNorm API - Get RxCUI (unique identifier)
            url = f"{self.rxnorm_base}/drugs.json"
            params = {'name': drug_name}
            
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                if 'drugGroup' in data and 'conceptGroup' in data['drugGroup']:
                    drug_info = {
                        'source': 'RxNorm (NLM)',
                        'query': drug_name,
                        'concepts': []
                    }
                    
                    for group in data['drugGroup']['conceptGroup']:
                        if 'conceptProperties' in group:
                            for concept in group['conceptProperties']:
                                drug_concept = {
                                    'rxcui': concept.get('rxcui'),
                                    'name': concept.get('name'),
                                    'synonym': concept.get('synonym'),
                                    'tty': concept.get('tty'),  # Term type (e.g., BN=Brand Name, IN=Ingredient)
                                    'language': concept.get('language')
                                }
                                drug_info['concepts'].append(drug_concept)
                    
                    # Get additional details for the first concept
                    if drug_info['concepts']:
                        rxcui = drug_info['concepts'][0]['rxcui']
                        
                        # Get related drugs
                        related_url = f"{self.rxnorm_base}/rxcui/{rxcui}/related.json"
                        related_params = {'tty': 'SCD+SBD+GPCK+BPCK'}  # Clinical drugs and packs
                        
                        related_response = requests.get(related_url, params=related_params, timeout=10)
                        if related_response.status_code == 200:
                            related_data = related_response.json()
                            drug_info['related'] = related_data.get('relatedGroup', {})
                    
                    # Cache the result
                    self.cache[cache_key] = drug_info
                    logger.info(f"✅ Retrieved RxNorm info for: {drug_name}")
                    return drug_info
                else:
                    logger.warning(f"⚠️ No RxNorm results for: {drug_name}")
                    return None
            else:
                logger.warning(f"⚠️ RxNorm API returned status {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"❌ Error fetching RxNorm info: {e}")
            return None
    
    def get_who_statistics(self, indicator_code: str = None) -> Optional[Dict[str, Any]]:
        """
        Get global health statistics from WHO API
        Useful for prevalence data, global health trends
        """
        try:
            # WHO API for indicator data
            url = f"{self.who_base}/IndicatorData"
            
            response = requests.get(url, timeout=15)
            
            if response.status_code == 200:
                data = response.json()
                logger.info(f"✅ Retrieved WHO statistics")
                return {
                    'source': 'WHO',
                    'data': data
                }
            else:
                logger.warning(f"⚠️ WHO API returned status {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"❌ Error fetching WHO statistics: {e}")
            return None
    
    def search_medical_info(self, query: str, query_type: str = 'auto') -> Dict[str, Any]:
        """
        Unified search function that determines query type and fetches from appropriate API
        
        Args:
            query: User's search query
            query_type: 'disease', 'medicine', 'auto' (auto-detect)
        
        Returns:
            Comprehensive medical information from multiple sources
        """
        results = {
            'query': query,
            'type': query_type,
            'sources': []
        }
        
        # Auto-detect query type if not specified
        if query_type == 'auto':
            # Simple heuristic: check for medicine-related keywords
            medicine_keywords = ['tablet', 'capsule', 'syrup', 'mg', 'ml', 'dose', 'prescription']
            if any(keyword in query.lower() for keyword in medicine_keywords):
                query_type = 'medicine'
            else:
                query_type = 'disease'
        
        # Fetch from appropriate APIs
        if query_type == 'disease':
            # Get disease info from MedlinePlus
            disease_info = self.get_disease_info(query)
            if disease_info:
                results['sources'].append(disease_info)
        
        elif query_type == 'medicine':
            # Get medicine info from OpenFDA
            medicine_info = self.get_medicine_info(query)
            if medicine_info:
                results['sources'].append(medicine_info)
            
            # Get standardization from RxNorm
            rxnorm_info = self.get_drug_standardization(query)
            if rxnorm_info:
                results['sources'].append(rxnorm_info)
        
        return results
    
    def format_for_rag(self, api_results: Dict[str, Any]) -> List[str]:
        """
        Convert API results into text chunks suitable for RAG context
        """
        chunks = []
        
        for source in api_results.get('sources', []):
            if source.get('source') == 'MedlinePlus (NIH)':
                # Format disease information
                for entry in source.get('entries', []):
                    chunk = f"**Disease Information from NIH MedlinePlus**\n\n"
                    chunk += f"**Condition:** {entry.get('title', 'N/A')}\n\n"
                    chunk += f"**Description:** {entry.get('summary', 'N/A')}\n\n"
                    chunk += f"**Source:** {entry.get('link', 'N/A')}\n"
                    chunks.append(chunk)
            
            elif source.get('source') == 'OpenFDA':
                # Format medicine information
                chunk = f"**Medicine Information from FDA**\n\n"
                chunk += f"**Drug Name:** {source.get('name')}\n"
                
                if source.get('brand_names'):
                    chunk += f"**Brand Names:** {', '.join(source['brand_names'][:3])}\n"
                if source.get('generic_name'):
                    chunk += f"**Generic Name:** {', '.join(source['generic_name'][:3])}\n"
                
                # Indications
                if source.get('indications_and_usage'):
                    chunk += f"\n**Uses:** {source['indications_and_usage'][0][:500]}...\n"
                
                # Warnings
                if source.get('warnings') or source.get('warnings_and_cautions'):
                    warnings = source.get('warnings') or source.get('warnings_and_cautions')
                    chunk += f"\n**Warnings:** {warnings[0][:500]}...\n"
                
                # Side effects
                if source.get('adverse_reactions'):
                    chunk += f"\n**Side Effects:** {source['adverse_reactions'][0][:500]}...\n"
                
                # Interactions
                if source.get('drug_interactions'):
                    chunk += f"\n**Drug Interactions:** {source['drug_interactions'][0][:500]}...\n"
                
                chunks.append(chunk)
            
            elif source.get('source') == 'RxNorm (NLM)':
                # Format drug standardization
                chunk = f"**Drug Classification from RxNorm**\n\n"
                chunk += f"**Query:** {source.get('query')}\n\n"
                
                if source.get('concepts'):
                    chunk += "**Related Drug Names:**\n"
                    for concept in source['concepts'][:5]:
                        chunk += f"- {concept.get('name')} ({concept.get('tty')})\n"
                
                chunks.append(chunk)
        
        return chunks


# Global instance
medical_api_service = MedicalAPIService()
