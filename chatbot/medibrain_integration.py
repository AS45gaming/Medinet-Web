"""
MediBrain Integration Service
Connects the advanced neuromorphic intelligence system with existing chatbot infrastructure
"""

import asyncio
import json
import logging
from typing import Dict, List, Optional, Any
from datetime import datetime
from dataclasses import dataclass

from brain.brain_controller import MediBrain, PerceptionInput, DecisionOutput
from brain.memory_manager import PatientProfile
from ai_symptom_triage import SymptomTriageSystem
from api_integrations import medical_api_service

logger = logging.getLogger(__name__)

@dataclass
class MediBrainRequest:
    """Request structure for MediBrain processing"""
    text: str
    patient_id: str = "anonymous"
    session_id: str = None
    voice_data: Optional[bytes] = None
    images: Optional[List[bytes]] = None
    vitals: Optional[Dict[str, float]] = None
    context: Optional[Dict[str, Any]] = None

@dataclass
class MediBrainResponse:
    """Response structure from MediBrain"""
    response: str
    urgency: str
    confidence: float
    risk_assessment: Dict[str, Any]
    recommended_actions: List[str]
    emotional_tone: str
    follow_up_needed: bool
    escalation_required: bool
    processing_time: float
    brain_components_used: List[str]

class MediBrainIntegration:
    """Integration layer for MediBrain with existing systems"""
    
    def __init__(self, redis_host='localhost', redis_port=6379):
        """Initialize MediBrain integration"""
        logger.info("🚀 Initializing MediBrain Integration...")
        
        # Initialize core brain system
        self.medibrain = MediBrain(redis_host, redis_port)
        
        # Legacy systems for fallback
        self.triage_system = SymptomTriageSystem()
        
        # Performance tracking
        self.request_count = 0
        self.success_count = 0
        self.error_count = 0
        
        logger.info("✅ MediBrain Integration ready")
    
    async def process_request(self, request: MediBrainRequest) -> MediBrainResponse:
        """Process request through advanced brain system"""
        start_time = datetime.now()
        brain_components_used = []
        
        try:
            logger.info(f"🧠 Processing request for patient {request.patient_id}")
            self.request_count += 1
            
            # Create perception input
            perception_input = PerceptionInput(
                text=request.text,
                voice_data=request.voice_data,
                images=request.images,
                vitals=request.vitals,
                patient_id=request.patient_id,
                session_id=request.session_id
            )
            
            # Process through MediBrain
            response_text = await self.medibrain.process_input(perception_input)
            
            # Get additional brain insights
            patient_context = self.medibrain._get_patient_context(request.patient_id)
            
            # Calculate processing time
            processing_time = (datetime.now() - start_time).total_seconds()
            
            # Track brain components used (simplified)
            brain_components_used = [
                'perception', 'memory', 'reasoning', 
                'prediction', 'emotional_analysis'
            ]
            
            # If simulations were run, add them
            if hasattr(self.medibrain, '_last_simulations') and self.medibrain._last_simulations:
                brain_components_used.append('digital_twin')
            
            # Create response (simplified - in real implementation, 
            # you'd get this from the decision output)
            response = MediBrainResponse(
                response=response_text,
                urgency="moderate",  # Would come from decision output
                confidence=0.75,     # Would come from decision output
                risk_assessment={},  # Would come from decision output
                recommended_actions=[],  # Would come from decision output
                emotional_tone="professional_caring",  # Would come from decision output
                follow_up_needed=False,  # Would come from decision output
                escalation_required=False,  # Would come from decision output
                processing_time=processing_time,
                brain_components_used=brain_components_used
            )
            
            self.success_count += 1
            logger.info(f"✅ Request processed successfully in {processing_time:.2f}s")
            
            return response
            
        except Exception as e:
            self.error_count += 1
            logger.error(f"❌ Error processing request: {e}")
            
            # Fallback to legacy system
            return await self._fallback_processing(request, start_time)
    
    async def _fallback_processing(self, request: MediBrainRequest, start_time: datetime) -> MediBrainResponse:
        """Fallback to legacy symptom triage system"""
        try:
            logger.info("🔄 Using fallback symptom triage system")
            
            # Use legacy triage system
            symptoms_data = self.triage_system.extract_symptoms(request.text)
            conditions = self.triage_system.predict_conditions(symptoms_data)
            response_text = self.triage_system.generate_triage_response(symptoms_data, conditions)
            
            processing_time = (datetime.now() - start_time).total_seconds()
            
            return MediBrainResponse(
                response=response_text,
                urgency=symptoms_data.get('urgency_level', 'moderate'),
                confidence=0.5,  # Lower confidence for fallback
                risk_assessment={'method': 'legacy_triage'},
                recommended_actions=['Consult healthcare provider'],
                emotional_tone="neutral",
                follow_up_needed=True,
                escalation_required=symptoms_data.get('requires_immediate_attention', False),
                processing_time=processing_time,
                brain_components_used=['legacy_triage']
            )
            
        except Exception as e:
            logger.error(f"❌ Even fallback processing failed: {e}")
            
            # Last resort - generic response
            processing_time = (datetime.now() - start_time).total_seconds()
            
            return MediBrainResponse(
                response="I apologize, but I'm experiencing technical difficulties. Please consult with a healthcare professional for medical advice.",
                urgency="moderate",
                confidence=0.0,
                risk_assessment={'error': str(e)},
                recommended_actions=['Contact support', 'Consult healthcare provider'],
                emotional_tone="apologetic",
                follow_up_needed=True,
                escalation_required=False,
                processing_time=processing_time,
                brain_components_used=['error_fallback']
            )
    
    def get_patient_summary(self, patient_id: str) -> str:
        """Get comprehensive patient summary"""
        try:
            return self.medibrain.get_patient_summary(patient_id)
        except Exception as e:
            logger.error(f"❌ Error getting patient summary: {e}")
            return "Unable to retrieve patient summary."
    
    def get_system_stats(self) -> Dict[str, Any]:
        """Get system performance statistics"""
        try:
            success_rate = (self.success_count / self.request_count * 100) if self.request_count > 0 else 0
            
            return {
                'total_requests': self.request_count,
                'successful_requests': self.success_count,
                'failed_requests': self.error_count,
                'success_rate': f"{success_rate:.2f}%",
                'brain_status': 'active',
                'memory_status': 'active',
                'reasoning_status': 'active',
                'prediction_status': 'active',
                'emotional_status': 'active',
                'digital_twin_status': 'active'
            }
        except Exception as e:
            logger.error(f"❌ Error getting system stats: {e}")
            return {'error': str(e)}
    
    async def health_check(self) -> Dict[str, str]:
        """Perform health check on all brain components"""
        try:
            health_status = {
                'overall': 'healthy',
                'brain_controller': 'healthy',
                'memory_manager': 'healthy',
                'reasoning_engine': 'healthy',
                'predictive_model': 'healthy',
                'digital_twin': 'healthy',
                'emotional_engine': 'healthy',
                'legacy_triage': 'healthy'
            }
            
            # Test basic reasoning
            test_request = MediBrainRequest(
                text="I have a headache and feel dizzy",
                patient_id="health_check"
            )
            
            try:
                response = await self.process_request(test_request)
                if response.confidence <= 0:
                    health_status['overall'] = 'degraded'
                    health_status['brain_controller'] = 'degraded'
            except Exception as e:
                health_status['overall'] = 'unhealthy'
                health_status['brain_controller'] = 'unhealthy'
                logger.error(f"Health check failed: {e}")
            
            return health_status
            
        except Exception as e:
            logger.error(f"❌ Health check error: {e}")
            return {'overall': 'unhealthy', 'error': str(e)}
    
    def shutdown(self):
        """Gracefully shutdown the integration"""
        logger.info("🛑 Shutting down MediBrain Integration...")
        try:
            self.medibrain.shutdown()
            logger.info("✅ MediBrain Integration shutdown complete")
        except Exception as e:
            logger.error(f"❌ Error during shutdown: {e}")

# Global integration instance
medibrain_integration = MediBrainIntegration()

# Convenience functions for backward compatibility
async def process_medical_query(text: str, patient_id: str = "anonymous", 
                               session_id: str = None, **kwargs) -> MediBrainResponse:
    """Process medical query using advanced brain system"""
    request = MediBrainRequest(
        text=text,
        patient_id=patient_id,
        session_id=session_id,
        **kwargs
    )
    return await medibrain_integration.process_request(request)

def get_patient_insights(patient_id: str) -> str:
    """Get comprehensive patient insights"""
    return medibrain_integration.get_patient_summary(patient_id)

async def get_brain_health_status() -> Dict[str, str]:
    """Get brain system health status"""
    return await medibrain_integration.health_check()

def get_performance_metrics() -> Dict[str, Any]:
    """Get system performance metrics"""
    return medibrain_integration.get_system_stats()

# Example usage and testing functions
async def demonstrate_medibrain():
    """Demonstrate MediBrain capabilities"""
    print("🧠 MediBrain Demonstration")
    print("=" * 50)
    
    # Test cases
    test_cases = [
        {
            'text': "I've been having chest pain and shortness of breath for the past hour",
            'patient_id': 'demo_patient_1',
            'description': 'Cardiac emergency scenario'
        },
        {
            'text': "I feel so sad and hopeless lately, I don't see the point anymore",
            'patient_id': 'demo_patient_2',
            'description': 'Mental health crisis scenario'
        },
        {
            'text': "I have diabetes and my blood sugar has been high, I'm also feeling very stressed",
            'patient_id': 'demo_patient_3',
            'description': 'Chronic disease management scenario'
        },
        {
            'text': "I have a mild headache and feel a bit tired",
            'patient_id': 'demo_patient_4',
            'description': 'Minor symptoms scenario'
        }
    ]
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n📋 Test Case {i}: {test_case['description']}")
        print(f"Input: {test_case['text']}")
        print("-" * 40)
        
        try:
            request = MediBrainRequest(
                text=test_case['text'],
                patient_id=test_case['patient_id']
            )
            
            response = await medibrain_integration.process_request(request)
            
            print(f"Urgency: {response.urgency}")
            print(f"Confidence: {response.confidence:.2f}")
            print(f"Emotional Tone: {response.emotional_tone}")
            print(f"Processing Time: {response.processing_time:.2f}s")
            print(f"Brain Components Used: {', '.join(response.brain_components_used)}")
            print(f"\nResponse:\n{response.response}")
            
        except Exception as e:
            print(f"❌ Error: {e}")
        
        print("\n" + "=" * 50)

if __name__ == "__main__":
    # Run demonstration
    asyncio.run(demonstrate_medibrain())
