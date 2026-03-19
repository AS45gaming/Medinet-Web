"""
MediBrain Controller - Central Intelligence System
Orchestrates all brain components for advanced medical AI
"""

import json
import asyncio
from typing import Dict, List, Optional, Any, Tuple
from datetime import datetime, timedelta
from dataclasses import dataclass
import logging
import uuid

from .memory_manager import MemoryManager, PatientProfile, ConversationMemory
from .reasoning_engine import ReasoningEngine
from .predictive_model import PredictiveModel, RiskPrediction, HealthForecast
from .digital_twin import DigitalTwin, SimulationResult
from .emotional_engine import EmotionalIntelligenceEngine, EmotionalAnalysis

logger = logging.getLogger(__name__)

@dataclass
class PerceptionInput:
    """Input data for perception layer"""
    text: str
    voice_data: Optional[bytes] = None
    images: Optional[List[bytes]] = None
    vitals: Optional[Dict[str, float]] = None
    patient_id: str = "anonymous"
    session_id: str = None
    
    def __post_init__(self):
        if not self.session_id:
            self.session_id = str(uuid.uuid4())

@dataclass
class DecisionOutput:
    """Final decision and response"""
    response: str
    urgency: str
    confidence: float
    recommended_actions: List[str]
    risk_assessment: Dict[str, Any]
    emotional_tone: str
    follow_up_needed: bool
    escalation_required: bool

class MediBrain:
    """Advanced neuromorphic medical AI system"""
    
    def __init__(self, redis_host='localhost', redis_port=6379):
        """Initialize all brain components"""
        logger.info("🧠 Initializing MediBrain...")
        
        # Core brain components
        self.memory_manager = MemoryManager(redis_host, redis_port)
        self.reasoning_engine = ReasoningEngine()
        self.predictive_model = PredictiveModel()
        self.digital_twin = DigitalTwin()
        self.emotional_engine = EmotionalIntelligenceEngine()
        
        # System state
        self.active_sessions = {}
        self.patient_contexts = {}
        
        logger.info("✅ MediBrain fully initialized and ready")
    
    async def perceive(self, input_data: PerceptionInput) -> Dict[str, Any]:
        """Perception Layer - Process multimodal input"""
        try:
            logger.info(f"👁️ Perceiving input for patient {input_data.patient_id}")
            
            perception_result = {
                'text_analysis': self._analyze_text(input_data.text),
                'symptoms': self._extract_symptoms(input_data.text),
                'emotional_analysis': None,
                'vitals_analysis': None,
                'timestamp': datetime.now()
            }
            
            # Emotional analysis
            emotional_analysis = self.emotional_engine.analyze_emotion(
                input_data.text, input_data.patient_id
            )
            perception_result['emotional_analysis'] = emotional_analysis
            
            # Vitals analysis if provided
            if input_data.vitals:
                perception_result['vitals_analysis'] = self._analyze_vitals(input_data.vitals)
            
            return perception_result
            
        except Exception as e:
            logger.error(f"❌ Error in perception: {e}")
            return {'error': str(e)}
    
    def remember(self, patient_id: str, perception_data: Dict, session_id: str) -> bool:
        """Memory System - Store and retrieve information"""
        try:
            logger.info(f"🧠 Remembering for patient {patient_id}")
            
            # Extract key information
            symptoms = perception_data.get('symptoms', [])
            emotional_state = str(perception_data.get('emotional_analysis', {}).get('primary_emotion', 'calm'))
            risk_score = self._calculate_session_risk(perception_data)
            
            # Store conversation in short-term memory
            success = self.memory_manager.store_conversation(
                session_id=session_id,
                patient_id=patient_id,
                message=perception_data.get('text_analysis', {}).get('text', ''),
                response='',  # Will be filled after response generation
                symptoms=symptoms,
                emotional_state=emotional_state,
                risk_score=risk_score
            )
            
            # Update patient profile
            self.memory_manager.update_patient_profile(
                patient_id=patient_id,
                last_symptoms=symptoms,
                emotional_state=emotional_state,
                risk_score=risk_score
            )
            
            return success
            
        except Exception as e:
            logger.error(f"❌ Error in memory: {e}")
            return False
    
    def reason(self, perception_data: Dict, patient_context: Dict) -> Dict[str, Any]:
        """Reasoning Engine - Process information through neuro-symbolic reasoning"""
        try:
            logger.info("🧠 Reasoning through medical information")
            
            symptoms = perception_data.get('symptoms', [])
            
            # Neuro-symbolic reasoning
            reasoning_result = self.reasoning_engine.reason(
                symptoms=symptoms,
                patient_profile=patient_context,
                context=perception_data
            )
            
            return reasoning_result
            
        except Exception as e:
            logger.error(f"❌ Error in reasoning: {e}")
            return {'error': str(e)}
    
    def predict(self, patient_context: Dict, historical_data: List[Dict] = None) -> Dict[str, Any]:
        """Predictive Engine - Forecast health risks and trends"""
        try:
            logger.info("🔮 Predicting health outcomes")
            
            predictions = {}
            
            # Risk predictions
            risk_predictions = self.predictive_model.predict_health_risks(patient_context)
            predictions['risk_predictions'] = risk_predictions
            
            # Health trend forecasting
            if historical_data:
                # Forecast for different metrics
                for metric in ['blood_pressure', 'glucose', 'weight', 'stress_level']:
                    forecast = self.predictive_model.forecast_health_trends(
                        historical_data, metric, days_ahead=30
                    )
                    if forecast:
                        predictions[f'{metric}_forecast'] = forecast
            
            return predictions
            
        except Exception as e:
            logger.error(f"❌ Error in prediction: {e}")
            return {'error': str(e)}
    
    def simulate(self, patient_context: Dict, interventions: List[str] = None) -> Dict[str, Any]:
        """Digital Twin - Simulate health interventions"""
        try:
            logger.info("🧬 Running digital twin simulations")
            
            simulations = {}
            
            if interventions:
                # Simulate specific interventions
                for intervention in interventions:
                    simulation = self.digital_twin.simulate_intervention(
                        patient_context, intervention
                    )
                    if simulation:
                        simulations[intervention] = simulation
            else:
                # Simulate recommended interventions based on profile
                recommended_interventions = self._recommend_interventions(patient_context)
                for intervention in recommended_interventions[:3]:  # Top 3
                    simulation = self.digital_twin.simulate_intervention(
                        patient_context, intervention
                    )
                    if simulation:
                        simulations[intervention] = simulation
            
            return simulations
            
        except Exception as e:
            logger.error(f"❌ Error in simulation: {e}")
            return {'error': str(e)}
    
    def decide(self, reasoning_result: Dict, predictions: Dict, simulations: Dict, 
              emotional_analysis: EmotionalAnalysis) -> DecisionOutput:
        """Decision Optimizer - Make final decisions"""
        try:
            logger.info("⚖️ Making final decision")
            
            # Determine urgency
            urgency = self._determine_overall_urgency(reasoning_result, predictions, emotional_analysis)
            
            # Generate response
            response = self._generate_comprehensive_response(
                reasoning_result, predictions, simulations, emotional_analysis
            )
            
            # Determine recommended actions
            actions = self._determine_recommended_actions(reasoning_result, predictions, urgency)
            
            # Assess overall risk
            risk_assessment = self._assess_overall_risk(predictions, reasoning_result)
            
            # Determine emotional tone
            emotional_tone = self._determine_response_tone(emotional_analysis, urgency)
            
            # Check if follow-up or escalation needed
            follow_up_needed = self._needs_follow_up(reasoning_result, predictions)
            escalation_required = self._needs_escalation(urgency, emotional_analysis)
            
            return DecisionOutput(
                response=response,
                urgency=urgency,
                confidence=reasoning_result.get('confidence', 0.5),
                recommended_actions=actions,
                risk_assessment=risk_assessment,
                emotional_tone=emotional_tone,
                follow_up_needed=follow_up_needed,
                escalation_required=escalation_required
            )
            
        except Exception as e:
            logger.error(f"❌ Error in decision: {e}")
            return DecisionOutput(
                response="I'm experiencing a technical issue. Please try again or contact support.",
                urgency="moderate",
                confidence=0.0,
                recommended_actions=["Contact support"],
                risk_assessment={},
                emotional_tone="neutral",
                follow_up_needed=True,
                escalation_required=False
            )
    
    async def respond(self, decision: DecisionOutput, session_id: str, patient_id: str) -> str:
        """Action Layer - Generate and deliver response"""
        try:
            logger.info(f"🗣️ Generating response for session {session_id}")
            
            # Store response in memory
            # Note: In a real implementation, you'd update the conversation memory here
            
            # Log the interaction
            self._log_interaction(session_id, patient_id, decision)
            
            return decision.response
            
        except Exception as e:
            logger.error(f"❌ Error in response: {e}")
            return "I apologize, but I encountered an error. Please try again."
    
    async def process_input(self, input_data: PerceptionInput) -> str:
        """Main processing pipeline - integrates all brain components"""
        try:
            logger.info(f"🧠 MediBrain processing input for {input_data.patient_id}")
            
            # Step 1: Perception
            perception_result = await self.perceive(input_data)
            
            # Step 2: Memory
            self.remember(input_data.patient_id, perception_result, input_data.session_id)
            
            # Step 3: Get patient context
            patient_context = self._get_patient_context(input_data.patient_id)
            
            # Step 4: Reasoning
            reasoning_result = self.reason(perception_result, patient_context)
            
            # Step 5: Prediction
            historical_data = self.memory_manager.get_recent_conversations(input_data.patient_id, limit=20)
            predictions = self.predict(patient_context, historical_data)
            
            # Step 6: Simulation
            simulations = self.simulate(patient_context)
            
            # Step 7: Decision
            emotional_analysis = perception_result.get('emotional_analysis')
            decision = self.decide(reasoning_result, predictions, simulations, emotional_analysis)
            
            # Step 8: Response
            response = await self.respond(decision, input_data.session_id, input_data.patient_id)
            
            return response
            
        except Exception as e:
            logger.error(f"❌ Error in main processing: {e}")
            return "I apologize, but I encountered an error processing your request. Please try again."
    
    # Helper methods
    
    def _analyze_text(self, text: str) -> Dict[str, Any]:
        """Analyze text input"""
        return {
            'text': text,
            'word_count': len(text.split()),
            'sentiment': 'neutral',  # Simplified
            'complexity': 'medium'
        }
    
    def _extract_symptoms(self, text: str) -> List[str]:
        """Extract symptoms from text"""
        # Use existing symptom triage system
        from ..ai_symptom_triage import SymptomTriageSystem
        triage = SymptomTriageSystem()
        symptoms_data = triage.extract_symptoms(text)
        return [s['symptom'] for s in symptoms_data.get('symptoms', [])]
    
    def _analyze_vitals(self, vitals: Dict[str, float]) -> Dict[str, Any]:
        """Analyze vital signs"""
        analysis = {'status': 'normal', 'alerts': []}
        
        # Check blood pressure
        if 'blood_pressure_systolic' in vitals:
            bp = vitals['blood_pressure_systolic']
            if bp >= 140:
                analysis['alerts'].append('High blood pressure detected')
                analysis['status'] = 'attention_needed'
            elif bp < 90:
                analysis['alerts'].append('Low blood pressure detected')
                analysis['status'] = 'attention_needed'
        
        # Check heart rate
        if 'heart_rate' in vitals:
            hr = vitals['heart_rate']
            if hr >= 100:
                analysis['alerts'].append('Elevated heart rate')
            elif hr < 60:
                analysis['alerts'].append('Low heart rate')
        
        return analysis
    
    def _calculate_session_risk(self, perception_data: Dict) -> float:
        """Calculate risk score for current session"""
        risk = 0.0
        
        # Symptom-based risk
        symptoms = perception_data.get('symptoms', [])
        risk += len(symptoms) * 0.1
        
        # Emotional risk
        emotional_analysis = perception_data.get('emotional_analysis', {})
        if emotional_analysis:
            stress = emotional_analysis.stress_level
            risk += (stress / 10) * 0.3
            
            if emotional_analysis.urgency.value == 'critical':
                risk += 0.5
            elif emotional_analysis.urgency.value == 'high':
                risk += 0.3
        
        # Vitals risk
        vitals_analysis = perception_data.get('vitals_analysis', {})
        if vitals_analysis.get('status') == 'attention_needed':
            risk += 0.2
        
        return min(1.0, risk)
    
    def _get_patient_context(self, patient_id: str) -> Dict[str, Any]:
        """Get comprehensive patient context"""
        profile = self.memory_manager.get_patient_profile(patient_id)
        
        if not profile:
            return {'patient_id': patient_id, 'new_patient': True}
        
        return {
            'patient_id': patient_id,
            'age': profile.age,
            'gender': profile.gender,
            'chronic_conditions': profile.chronic_conditions,
            'allergies': profile.allergies,
            'medications': profile.medications,
            'risk_score': profile.risk_score,
            'risk_factors': profile.chronic_conditions + profile.allergies,
            'conversation_count': profile.conversation_count
        }
    
    def _recommend_interventions(self, patient_context: Dict) -> List[str]:
        """Recommend interventions based on patient profile"""
        interventions = []
        
        # Age-based recommendations
        age = patient_context.get('age', 50)
        if age >= 50:
            interventions.append('exercise_moderate')
            interventions.append('mediterranean_diet')
        
        # Condition-based recommendations
        conditions = patient_context.get('chronic_conditions', [])
        if 'hypertension' in conditions:
            interventions.append('stress_management')
            interventions.append('sleep_optimization')
        
        if 'diabetes' in conditions:
            interventions.append('mediterranean_diet')
            interventions.append('exercise_moderate')
        
        # Risk-based recommendations
        risk_score = patient_context.get('risk_score', 0.0)
        if risk_score >= 0.7:
            interventions.append('stress_management')
        
        return list(set(interventions))  # Remove duplicates
    
    def _determine_overall_urgency(self, reasoning_result: Dict, predictions: Dict, 
                                 emotional_analysis: EmotionalAnalysis) -> str:
        """Determine overall urgency level"""
        urgencies = []
        
        # Reasoning urgency
        if 'urgency' in reasoning_result:
            urgencies.append(reasoning_result['urgency'])
        
        # Prediction urgency
        risk_predictions = predictions.get('risk_predictions', [])
        for risk in risk_predictions:
            if risk.risk_level in ['high', 'very_high']:
                urgencies.append('high')
                break
        
        # Emotional urgency
        if emotional_analysis:
            urgencies.append(emotional_analysis.urgency.value)
        
        # Determine highest urgency
        if 'critical' in urgencies or 'emergency' in urgencies:
            return 'critical'
        elif 'high' in urgencies:
            return 'high'
        elif 'moderate' in urgencies:
            return 'moderate'
        else:
            return 'low'
    
    def _generate_comprehensive_response(self, reasoning_result: Dict, predictions: Dict,
                                       simulations: Dict, emotional_analysis: EmotionalAnalysis) -> str:
        """Generate comprehensive response integrating all components"""
        response_parts = []
        
        # Start with emotional acknowledgment
        if emotional_analysis:
            empathetic = self.emotional_engine.generate_empathetic_response(emotional_analysis)
            response_parts.append(empathetic)
        
        # Add medical analysis
        if reasoning_result and 'explanation' in reasoning_result:
            response_parts.append(f"\n🧠 **Medical Analysis:**\n{reasoning_result['explanation']}")
        
        # Add risk predictions
        if predictions and 'risk_predictions' in predictions:
            risk_report = self.predictive_model.generate_risk_report(predictions['risk_predictions'])
            response_parts.append(f"\n🔮 {risk_report}")
        
        # Add digital twin insights
        if simulations:
            response_parts.append("\n🧬 **Personalized Health Simulations:**")
            for intervention, simulation in list(simulations.items())[:2]:  # Top 2
                report = self.digital_twin.generate_twin_report(simulation)
                response_parts.append(f"\n{report}")
        
        # Add medical disclaimer
        response_parts.append("\n⚠️ **Medical Disclaimer:** This AI system provides information for educational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.")
        
        return "\n".join(response_parts)
    
    def _determine_recommended_actions(self, reasoning_result: Dict, predictions: Dict, 
                                     urgency: str) -> List[str]:
        """Determine recommended actions"""
        actions = []
        
        if urgency == 'critical':
            actions.extend([
                "Seek immediate medical attention",
                "Call emergency services if symptoms are severe",
                "Contact crisis hotline if experiencing mental health crisis"
            ])
        elif urgency == 'high':
            actions.extend([
                "Schedule doctor appointment within 24 hours",
                "Monitor symptoms closely",
                "Consider urgent care visit"
            ])
        elif urgency == 'moderate':
            actions.extend([
                "Schedule doctor appointment soon",
                "Monitor symptoms",
                "Implement lifestyle modifications"
            ])
        else:
            actions.extend([
                "Continue routine care",
                "Maintain healthy lifestyle",
                "Schedule regular checkups"
            ])
        
        # Add prediction-based actions
        risk_predictions = predictions.get('risk_predictions', [])
        for risk in risk_predictions:
            if risk.risk_level in ['high', 'very_high']:
                actions.append(f"Address {risk.condition} risk factors")
        
        return list(set(actions))  # Remove duplicates
    
    def _assess_overall_risk(self, predictions: Dict, reasoning_result: Dict) -> Dict[str, Any]:
        """Assess overall patient risk"""
        risk_assessment = {
            'overall_risk': 'moderate',
            'risk_factors': [],
            'protective_factors': [],
            'recommendations': []
        }
        
        # Analyze risk predictions
        risk_predictions = predictions.get('risk_predictions', [])
        high_risk_conditions = [r for r in risk_predictions if r.risk_level in ['high', 'very_high']]
        
        if high_risk_conditions:
            risk_assessment['overall_risk'] = 'high'
            risk_assessment['risk_factors'] = [r.condition for r in high_risk_conditions]
        
        # Add reasoning-based risks
        if reasoning_result.get('urgency') == 'emergency':
            risk_assessment['overall_risk'] = 'critical'
        
        return risk_assessment
    
    def _determine_response_tone(self, emotional_analysis: EmotionalAnalysis, urgency: str) -> str:
        """Determine appropriate response tone"""
        if urgency == 'critical':
            return 'urgent_caring'
        elif emotional_analysis and emotional_analysis.primary_emotion.value in ['anxious', 'scared']:
            return 'calm_reassuring'
        elif emotional_analysis and emotional_analysis.primary_emotion.value in ['sad', 'depressed']:
            return 'gentle_supportive'
        elif urgency == 'high':
            return 'concerned_direct'
        else:
            return 'professional_caring'
    
    def _needs_follow_up(self, reasoning_result: Dict, predictions: Dict) -> bool:
        """Determine if follow-up is needed"""
        # High urgency requires follow-up
        if reasoning_result.get('urgency') in ['high', 'emergency']:
            return True
        
        # High risk predictions require follow-up
        risk_predictions = predictions.get('risk_predictions', [])
        high_risks = [r for r in risk_predictions if r.risk_level in ['high', 'very_high']]
        if high_risks:
            return True
        
        return False
    
    def _needs_escalation(self, urgency: str, emotional_analysis: EmotionalAnalysis) -> bool:
        """Determine if escalation is required"""
        if urgency == 'critical':
            return True
        
        if emotional_analysis and emotional_analysis.urgency.value == 'critical':
            return True
        
        return False
    
    def _log_interaction(self, session_id: str, patient_id: str, decision: DecisionOutput):
        """Log interaction for monitoring and improvement"""
        try:
            log_entry = {
                'timestamp': datetime.now().isoformat(),
                'session_id': session_id,
                'patient_id': patient_id,
                'urgency': decision.urgency,
                'confidence': decision.confidence,
                'escalation_required': decision.escalation_required,
                'follow_up_needed': decision.follow_up_needed
            }
            
            # In a real implementation, this would be stored securely
            logger.info(f"📊 Interaction logged: {json.dumps(log_entry, default=str)}")
            
        except Exception as e:
            logger.error(f"❌ Error logging interaction: {e}")
    
    def get_patient_summary(self, patient_id: str) -> str:
        """Get comprehensive patient summary"""
        return self.memory_manager.generate_patient_summary(patient_id)
    
    def shutdown(self):
        """Gracefully shutdown brain components"""
        logger.info("🧠 MediBrain shutting down...")
        # Cleanup resources
        logger.info("✅ MediBrain shutdown complete")
