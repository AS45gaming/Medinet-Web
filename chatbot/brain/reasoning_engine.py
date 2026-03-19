"""
Neuro-Symbolic Reasoning Engine
Combines LLM inference with medical knowledge graphs and rule-based reasoning
"""

import json
import networkx as nx
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass
import logging
import re
from datetime import datetime

logger = logging.getLogger(__name__)

@dataclass
class MedicalConcept:
    """Medical concept for knowledge graph"""
    id: str
    name: str
    category: str  # symptom, condition, treatment, risk_factor
    properties: Dict[str, Any]
    relationships: List[Tuple[str, str]]  # (target_id, relationship_type)

@dataclass
class ReasoningPath:
    """Path of reasoning for explainable AI"""
    steps: List[str]
    confidence: float
    evidence: List[str]
    conclusion: str

class MedicalKnowledgeGraph:
    """Medical knowledge graph for neuro-symbolic reasoning"""
    
    def __init__(self):
        self.graph = nx.DiGraph()
        self.concepts = {}
        self._load_medical_ontology()
    
    def _load_medical_ontology(self):
        """Load medical ontology and relationships"""
        # Core medical concepts
        concepts_data = [
            # Cardiovascular
            MedicalConcept("chest_pain", "Chest Pain", "symptom", 
                         {"urgency": "high", "system": "cardiovascular"},
                         [("heart_attack", "symptom_of"), ("angina", "symptom_of"), ("anxiety", "can_cause")]),
            
            MedicalConcept("heart_attack", "Heart Attack", "condition",
                         {"mortality_risk": 0.15, "treatment_urgency": "emergency"},
                         [("chest_pain", "has_symptom"), ("shortness_breath", "has_symptom"), ("hypertension", "risk_factor")]),
            
            MedicalConcept("hypertension", "Hypertension", "condition",
                         {"prevalence": 0.3, "chronic": True},
                         [("heart_attack", "risk_factor"), ("stroke", "risk_factor"), ("headache", "can_cause")]),
            
            # Respiratory
            MedicalConcept("cough", "Cough", "symptom",
                         {"duration_types": ["acute", "chronic"]},
                         [("flu", "symptom_of"), ("covid", "symptom_of"), ("asthma", "symptom_of")]),
            
            MedicalConcept("shortness_breath", "Shortness of Breath", "symptom",
                         {"urgency": "high"},
                         [("heart_attack", "symptom_of"), ("asthma", "symptom_of"), ("covid", "symptom_of")]),
            
            MedicalConcept("asthma", "Asthma", "condition",
                         {"chronic": True, "prevalence": 0.08},
                         [("cough", "has_symptom"), ("shortness_breath", "has_symptom"), ("wheezing", "has_symptom")]),
            
            # Neurological
            MedicalConcept("headache", "Headache", "symptom",
                         {"types": ["migraine", "tension", "cluster"]},
                         [("migraine", "symptom_of"), ("hypertension", "can_cause"), ("stress", "can_cause")]),
            
            MedicalConcept("migraine", "Migraine", "condition",
                         {"chronic": True, "prevalence": 0.12},
                         [("headache", "has_symptom"), ("nausea", "has_symptom"), ("light_sensitivity", "has_symptom")]),
            
            # Gastrointestinal
            MedicalConcept("abdominal_pain", "Abdominal Pain", "symptom",
                         {"urgency": "variable"},
                         [("appendicitis", "symptom_of"), ("gastritis", "symptom_of"), ("food_poisoning", "symptom_of")]),
            
            MedicalConcept("nausea", "Nausea", "symptom",
                         {"common": True},
                         [("food_poisoning", "symptom_of"), ("migraine", "symptom_of"), ("pregnancy", "symptom_of")]),
            
            # Risk Factors
            MedicalConcept("obesity", "Obesity", "risk_factor",
                         {"prevalence": 0.36, "modifiable": True},
                         [("diabetes", "risk_factor"), ("heart_attack", "risk_factor"), ("hypertension", "risk_factor")]),
            
            MedicalConcept("smoking", "Smoking", "risk_factor",
                         {"modifiable": True, "risk_multiplier": 2.0},
                         [("lung_cancer", "risk_factor"), ("heart_attack", "risk_factor"), ("copd", "risk_factor")]),
            
            MedicalConcept("stress", "Stress", "risk_factor",
                         {"psychological": True, "modifiable": True},
                         [("hypertension", "risk_factor"), ("migraine", "can_cause"), ("anxiety", "can_cause")]),
            
            # Emergency Conditions
            MedicalConcept("stroke", "Stroke", "condition",
                         {"urgency": "emergency", "mortality_risk": 0.2},
                         [("face_drooping", "has_symptom"), ("arm_weakness", "has_symptom"), ("speech_difficulty", "has_symptom")]),
            
            MedicalConcept("appendicitis", "Appendicitis", "condition",
                         {"urgency": "high", "treatment": "surgery"},
                         [("abdominal_pain", "has_symptom"), ("fever", "has_symptom"), ("nausea", "has_symptom")])
        ]
        
        # Build graph
        for concept in concepts_data:
            self.concepts[concept.id] = concept
            self.graph.add_node(concept.id, **concept.properties)
            
            for target_id, relationship in concept.relationships:
                self.graph.add_edge(concept.id, target_id, relationship=relationship)
        
        logger.info(f"✅ Loaded medical knowledge graph with {len(self.concepts)} concepts")
    
    def find_related_concepts(self, concept_id: str, max_depth: int = 2) -> List[str]:
        """Find concepts related to given concept"""
        if concept_id not in self.graph:
            return []
        
        related = set()
        for target in nx.single_source_shortest_path_length(self.graph, concept_id, cutoff=max_depth):
            if target != concept_id:
                related.add(target)
        
        return list(related)
    
    def get_reasoning_path(self, symptoms: List[str], patient_profile: Dict) -> ReasoningPath:
        """Generate reasoning path for symptoms"""
        steps = []
        evidence = []
        confidence = 0.0
        
        # Step 1: Symptom analysis
        steps.append("Analyzing symptoms...")
        for symptom in symptoms:
            if symptom in self.concepts:
                concept = self.concepts[symptom]
                evidence.append(f"Detected {concept.name} ({concept.category})")
                confidence += 0.2
        
        # Step 2: Risk factor assessment
        steps.append("Assessing risk factors...")
        risk_factors = patient_profile.get('risk_factors', [])
        for risk in risk_factors:
            if risk in self.concepts:
                evidence.append(f"Risk factor: {risk}")
                confidence += 0.1
        
        # Step 3: Condition probability calculation
        steps.append("Calculating condition probabilities...")
        possible_conditions = self._infer_conditions(symptoms, risk_factors)
        
        if possible_conditions:
            top_condition = max(possible_conditions, key=lambda x: x[1])
            evidence.append(f"Most likely: {top_condition[0]} (confidence: {top_condition[1]:.2f})")
            confidence = min(confidence, top_condition[1])
        
        # Step 4: Urgency determination
        steps.append("Determining urgency level...")
        urgency = self._calculate_urgency(symptoms, possible_conditions)
        evidence.append(f"Urgency level: {urgency}")
        
        conclusion = f"Based on analysis, urgency is {urgency} with {confidence:.2f} confidence"
        
        return ReasoningPath(
            steps=steps,
            confidence=min(confidence, 1.0),
            evidence=evidence,
            conclusion=conclusion
        )
    
    def _infer_conditions(self, symptoms: List[str], risk_factors: List[str]) -> List[Tuple[str, float]]:
        """Infer possible conditions from symptoms and risk factors"""
        condition_scores = {}
        
        # Score each condition based on symptom matches
        for condition_id, concept in self.concepts.items():
            if concept.category != "condition":
                continue
            
            score = 0.0
            
            # Check symptom matches
            for symptom in symptoms:
                if self.graph.has_edge(symptom, condition_id):
                    score += 0.3
            
            # Check risk factor matches
            for risk in risk_factors:
                if self.graph.has_edge(risk, condition_id):
                    score += 0.2
            
            if score > 0:
                condition_scores[condition_id] = min(score, 1.0)
        
        return sorted(condition_scores.items(), key=lambda x: x[1], reverse=True)
    
    def _calculate_urgency(self, symptoms: List[str], conditions: List[Tuple[str, float]]) -> str:
        """Calculate urgency level"""
        emergency_symptoms = ["chest_pain", "shortness_breath", "face_drooping", "arm_weakness", "speech_difficulty"]
        
        # Check for emergency symptoms
        for symptom in symptoms:
            if symptom in emergency_symptoms:
                return "emergency"
        
        # Check condition urgency
        for condition_id, confidence in conditions:
            if condition_id in self.concepts:
                concept = self.concepts[condition_id]
                if concept.properties.get("urgency") == "emergency" and confidence > 0.5:
                    return "emergency"
                elif concept.properties.get("urgency") == "high" and confidence > 0.6:
                    return "high"
        
        # Default based on number and severity of symptoms
        if len(symptoms) >= 3:
            return "moderate"
        elif len(symptoms) >= 1:
            return "low"
        else:
            return "low"

class ReasoningEngine:
    """Main reasoning engine combining neuro-symbolic approaches"""
    
    def __init__(self):
        self.knowledge_graph = MedicalKnowledgeGraph()
        self.medical_rules = self._load_medical_rules()
        logger.info("✅ Reasoning Engine initialized")
    
    def _load_medical_rules(self) -> List[Dict]:
        """Load medical reasoning rules"""
        return [
            {
                "name": "cardiac_emergency_rule",
                "conditions": ["chest_pain", "shortness_breath"],
                "risk_factors": ["hypertension", "smoking", "obesity"],
                "conclusion": "high_cardiac_risk",
                "urgency": "emergency",
                "confidence": 0.8
            },
            {
                "name": "stroke_rule",
                "conditions": ["face_drooping", "arm_weakness", "speech_difficulty"],
                "conclusion": "suspected_stroke",
                "urgency": "emergency",
                "confidence": 0.9
            },
            {
                "name": "respiratory_distress_rule",
                "conditions": ["shortness_breath", "cough", "wheezing"],
                "risk_factors": ["asthma", "smoking"],
                "conclusion": "respiratory_emergency",
                "urgency": "high",
                "confidence": 0.7
            },
            {
                "name": "migraine_rule",
                "conditions": ["headache", "nausea", "light_sensitivity"],
                "risk_factors": ["stress"],
                "conclusion": "migraine",
                "urgency": "moderate",
                "confidence": 0.6
            },
            {
                "name": "gastro_emergency_rule",
                "conditions": ["severe_abdominal_pain", "fever", "nausea"],
                "conclusion": "acute_abdomen",
                "urgency": "high",
                "confidence": 0.7
            }
        ]
    
    def reason(self, symptoms: List[str], patient_profile: Dict, context: Dict = None) -> Dict[str, Any]:
        """Main reasoning function"""
        try:
            # Normalize symptoms
            normalized_symptoms = self._normalize_symptoms(symptoms)
            
            # Rule-based reasoning
            rule_results = self._apply_rules(normalized_symptoms, patient_profile)
            
            # Knowledge graph reasoning
            kg_reasoning = self.knowledge_graph.get_reasoning_path(normalized_symptoms, patient_profile)
            
            # Combine results
            combined_result = self._combine_reasoning(rule_results, kg_reasoning, normalized_symptoms)
            
            # Generate explanation
            explanation = self._generate_explanation(combined_result, kg_reasoning)
            
            return {
                "symptoms": normalized_symptoms,
                "reasoning_result": combined_result,
                "explanation": explanation,
                "confidence": combined_result.get("confidence", 0.0),
                "urgency": combined_result.get("urgency", "low"),
                "possible_conditions": combined_result.get("conditions", []),
                "reasoning_path": kg_reasoning.steps,
                "evidence": kg_reasoning.evidence
            }
            
        except Exception as e:
            logger.error(f"❌ Error in reasoning: {e}")
            return {
                "error": str(e),
                "urgency": "moderate",
                "confidence": 0.0,
                "explanation": "Reasoning system encountered an error. Using fallback analysis."
            }
    
    def _normalize_symptoms(self, symptoms: List[str]) -> List[str]:
        """Normalize symptom names to match knowledge graph"""
        normalized = []
        symptom_mapping = {
            "chest pain": "chest_pain",
            "chest tightness": "chest_pain",
            "chest pressure": "chest_pain",
            "heart pain": "chest_pain",
            "shortness of breath": "shortness_breath",
            "difficulty breathing": "shortness_breath",
            "can't breathe": "shortness_breath",
            "headache": "headache",
            "migraine": "headache",
            "stomach pain": "abdominal_pain",
            "abdominal pain": "abdominal_pain",
            "cough": "cough",
            "nausea": "nausea",
            "face drooping": "face_drooping",
            "arm weakness": "arm_weakness",
            "speech difficulty": "speech_difficulty",
            "slurred speech": "speech_difficulty"
        }
        
        for symptom in symptoms:
            symptom_lower = symptom.lower()
            if symptom_lower in symptom_mapping:
                normalized.append(symptom_mapping[symptom_lower])
            else:
                # Try partial matching
                for key, value in symptom_mapping.items():
                    if key in symptom_lower or symptom_lower in key:
                        normalized.append(value)
                        break
                else:
                    normalized.append(symptom_lower.replace(" ", "_"))
        
        return list(set(normalized))  # Remove duplicates
    
    def _apply_rules(self, symptoms: List[str], patient_profile: Dict) -> List[Dict]:
        """Apply medical rules"""
        results = []
        risk_factors = patient_profile.get('risk_factors', [])
        
        for rule in self.medical_rules:
            # Check conditions
            conditions_met = sum(1 for condition in rule["conditions"] if condition in symptoms)
            condition_ratio = conditions_met / len(rule["conditions"])
            
            # Check risk factors
            risk_factors_met = sum(1 for risk in rule.get("risk_factors", []) if risk in risk_factors)
            risk_ratio = risk_factors_met / len(rule.get("risk_factors", [])) if rule.get("risk_factors") else 0
            
            # Calculate rule confidence
            rule_confidence = rule["confidence"] * (0.7 * condition_ratio + 0.3 * risk_ratio)
            
            if rule_confidence > 0.3:  # Threshold for rule activation
                results.append({
                    "rule_name": rule["name"],
                    "conclusion": rule["conclusion"],
                    "urgency": rule["urgency"],
                    "confidence": rule_confidence,
                    "conditions_met": conditions_met,
                    "risk_factors_met": risk_factors_met
                })
        
        return sorted(results, key=lambda x: x["confidence"], reverse=True)
    
    def _combine_reasoning(self, rule_results: List[Dict], kg_reasoning: ReasoningPath, symptoms: List[str]) -> Dict:
        """Combine rule-based and knowledge graph reasoning"""
        if not rule_results:
            # Fallback to knowledge graph only
            return {
                "method": "knowledge_graph_only",
                "urgency": kg_reasoning.conclusion.split("is ")[-1].split(" with")[0],
                "confidence": kg_reasoning.confidence,
                "conditions": []
            }
        
        # Use highest confidence rule result
        top_rule = rule_results[0]
        
        # Combine with knowledge graph confidence
        combined_confidence = (top_rule["confidence"] + kg_reasoning.confidence) / 2
        
        return {
            "method": "hybrid_reasoning",
            "urgency": top_rule["urgency"],
            "confidence": combined_confidence,
            "conditions": [rule["conclusion"] for rule in rule_results[:3]],
            "primary_rule": top_rule["rule_name"]
        }
    
    def _generate_explanation(self, result: Dict, reasoning_path: ReasoningPath) -> str:
        """Generate human-readable explanation"""
        explanation_parts = []
        
        if result.get("method") == "hybrid_reasoning":
            explanation_parts.append("🧠 **Neuro-Symbolic Analysis:**")
            explanation_parts.append("I combined medical rules with knowledge graph reasoning.")
            
            if result.get("primary_rule"):
                explanation_parts.append(f"📋 **Primary Rule:** {result['primary_rule'].replace('_', ' ').title()}")
            
            explanation_parts.append(f"🎯 **Confidence:** {result['confidence']:.2f}")
            
        elif result.get("method") == "knowledge_graph_only":
            explanation_parts.append("🔍 **Knowledge Graph Analysis:**")
            explanation_parts.append("I analyzed symptom relationships in the medical knowledge graph.")
        
        # Add reasoning steps
        if reasoning_path.steps:
            explanation_parts.append("\n📈 **Reasoning Steps:**")
            for i, step in enumerate(reasoning_path.steps, 1):
                explanation_parts.append(f"{i}. {step}")
        
        # Add evidence
        if reasoning_path.evidence:
            explanation_parts.append("\n🔬 **Evidence:**")
            for evidence in reasoning_path.evidence[:5]:  # Limit to top 5
                explanation_parts.append(f"• {evidence}")
        
        return "\n".join(explanation_parts)
