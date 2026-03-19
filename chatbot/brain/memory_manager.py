"""
Advanced Memory System for MediBrain
Manages Short-term, Long-term, and Semantic Memory
"""

import json
import redis
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
import logging
import hashlib

logger = logging.getLogger(__name__)

@dataclass
class PatientProfile:
    """Comprehensive patient memory structure"""
    patient_id: str
    age: Optional[int] = None
    gender: Optional[str] = None
    chronic_conditions: List[str] = None
    allergies: List[str] = None
    medications: List[str] = None
    risk_score: float = 0.0
    health_trends: Dict[str, Any] = None
    emotional_pattern: Dict[str, Any] = None
    last_updated: datetime = None
    conversation_count: int = 0
    
    def __post_init__(self):
        if self.chronic_conditions is None:
            self.chronic_conditions = []
        if self.allergies is None:
            self.allergies = []
        if self.medications is None:
            self.medications = []
        if self.health_trends is None:
            self.health_trends = {}
        if self.emotional_pattern is None:
            self.emotional_pattern = {}
        if self.last_updated is None:
            self.last_updated = datetime.now()

@dataclass
class ConversationMemory:
    """Short-term conversation memory"""
    session_id: str
    patient_id: str
    messages: List[Dict[str, Any]]
    symptoms: List[str]
    emotional_state: str
    risk_score: float
    timestamp: datetime
    
    def __post_init__(self):
        if self.messages is None:
            self.messages = []
        if self.symptoms is None:
            self.symptoms = []

class MemoryManager:
    """Advanced memory management system"""
    
    def __init__(self, redis_host='localhost', redis_port=6379, redis_db=0):
        try:
            # Redis for short-term memory (fast access)
            self.redis_client = redis.Redis(
                host=redis_host, 
                port=redis_port, 
                db=redis_db,
                decode_responses=True
            )
            self.redis_available = True
            logger.info("✅ Redis connected for short-term memory")
        except Exception as e:
            logger.warning(f"⚠️ Redis not available: {e}")
            self.redis_available = False
            # Fallback to in-memory storage
            self.short_term_memory = {}
        
        # File-based long-term storage
        self.patient_profiles_file = "data/patient_profiles.json"
        self.conversation_history_file = "data/conversation_history.json"
        
        # Semantic memory cache (medical knowledge)
        self.semantic_memory = {}
        
        # Load existing data
        self._load_patient_profiles()
        self._load_conversation_history()
    
    def store_conversation(self, session_id: str, patient_id: str, 
                          message: str, response: str, symptoms: List[str],
                          emotional_state: str, risk_score: float) -> bool:
        """Store conversation in short-term memory"""
        try:
            conversation = ConversationMemory(
                session_id=session_id,
                patient_id=patient_id,
                messages=[
                    {'type': 'user', 'content': message, 'timestamp': datetime.now().isoformat()},
                    {'type': 'assistant', 'content': response, 'timestamp': datetime.now().isoformat()}
                ],
                symptoms=symptoms,
                emotional_state=emotional_state,
                risk_score=risk_score,
                timestamp=datetime.now()
            )
            
            if self.redis_available:
                # Store in Redis with TTL (24 hours)
                key = f"conversation:{session_id}"
                self.redis_client.setex(
                    key, 
                    timedelta(hours=24), 
                    json.dumps(asdict(conversation), default=str)
                )
                
                # Update patient's recent conversations
                recent_key = f"recent:{patient_id}"
                self.redis_client.lpush(recent_key, session_id)
                self.redis_client.ltrim(recent_key, 0, 9)  # Keep last 10
                self.redis_client.expire(recent_key, timedelta(hours=24))
            else:
                # Fallback to memory
                self.short_term_memory[session_id] = conversation
            
            logger.info(f"✅ Stored conversation for session {session_id}")
            return True
            
        except Exception as e:
            logger.error(f"❌ Error storing conversation: {e}")
            return False
    
    def get_recent_conversations(self, patient_id: str, limit: int = 10) -> List[ConversationMemory]:
        """Retrieve recent conversations for a patient"""
        try:
            conversations = []
            
            if self.redis_available:
                recent_key = f"recent:{patient_id}"
                session_ids = self.redis_client.lrange(recent_key, 0, limit-1)
                
                for session_id in session_ids:
                    key = f"conversation:{session_id}"
                    data = self.redis_client.get(key)
                    if data:
                        conv_data = json.loads(data)
                        # Convert string timestamps back to datetime
                        conv_data['timestamp'] = datetime.fromisoformat(conv_data['timestamp'])
                        for msg in conv_data['messages']:
                            msg['timestamp'] = datetime.fromisoformat(msg['timestamp'])
                        conversations.append(ConversationMemory(**conv_data))
            else:
                # Fallback to memory
                patient_convs = [
                    conv for conv in self.short_term_memory.values() 
                    if conv.patient_id == patient_id
                ]
                conversations = sorted(patient_convs, key=lambda x: x.timestamp, reverse=True)[:limit]
            
            return conversations
            
        except Exception as e:
            logger.error(f"❌ Error retrieving conversations: {e}")
            return []
    
    def update_patient_profile(self, patient_id: str, **kwargs) -> bool:
        """Update or create patient profile"""
        try:
            # Load existing profile or create new
            profile = self.get_patient_profile(patient_id)
            if not profile:
                profile = PatientProfile(patient_id=patient_id)
            
            # Update fields
            for key, value in kwargs.items():
                if hasattr(profile, key):
                    setattr(profile, key, value)
            
            profile.last_updated = datetime.now()
            profile.conversation_count += 1
            
            # Save to file
            self.patient_profiles[patient_id] = profile
            self._save_patient_profiles()
            
            logger.info(f"✅ Updated patient profile for {patient_id}")
            return True
            
        except Exception as e:
            logger.error(f"❌ Error updating patient profile: {e}")
            return False
    
    def get_patient_profile(self, patient_id: str) -> Optional[PatientProfile]:
        """Retrieve patient profile"""
        return self.patient_profiles.get(patient_id)
    
    def store_semantic_memory(self, key: str, value: Any, category: str = 'general') -> bool:
        """Store medical knowledge in semantic memory"""
        try:
            if category not in self.semantic_memory:
                self.semantic_memory[category] = {}
            
            self.semantic_memory[category][key] = {
                'value': value,
                'timestamp': datetime.now().isoformat(),
                'access_count': 0
            }
            
            logger.info(f"✅ Stored semantic memory: {key}")
            return True
            
        except Exception as e:
            logger.error(f"❌ Error storing semantic memory: {e}")
            return False
    
    def retrieve_semantic_memory(self, key: str, category: str = 'general') -> Optional[Any]:
        """Retrieve from semantic memory"""
        try:
            if category in self.semantic_memory and key in self.semantic_memory[category]:
                memory = self.semantic_memory[category][key]
                memory['access_count'] += 1
                return memory['value']
            return None
            
        except Exception as e:
            logger.error(f"❌ Error retrieving semantic memory: {e}")
            return None
    
    def get_health_trends(self, patient_id: str, days: int = 30) -> Dict[str, Any]:
        """Analyze health trends from conversation history"""
        try:
            conversations = self.get_recent_conversations(patient_id, limit=50)
            
            # Filter conversations within date range
            cutoff_date = datetime.now() - timedelta(days=days)
            recent_convs = [
                conv for conv in conversations 
                if conv.timestamp > cutoff_date
            ]
            
            trends = {
                'symptom_frequency': {},
                'emotional_trends': {},
                'risk_trends': [],
                'conversation_frequency': len(recent_convs) / days
            }
            
            # Analyze symptoms
            for conv in recent_convs:
                for symptom in conv.symptoms:
                    trends['symptom_frequency'][symptom] = trends['symptom_frequency'].get(symptom, 0) + 1
                
                # Track emotional state
                if conv.emotional_state:
                    trends['emotional_trends'][conv.emotional_state] = \
                        trends['emotional_trends'].get(conv.emotional_state, 0) + 1
                
                # Track risk scores
                trends['risk_trends'].append({
                    'date': conv.timestamp.date().isoformat(),
                    'risk_score': conv.risk_score
                })
            
            return trends
            
        except Exception as e:
            logger.error(f"❌ Error analyzing health trends: {e}")
            return {}
    
    def _load_patient_profiles(self):
        """Load patient profiles from file"""
        try:
            with open(self.patient_profiles_file, 'r') as f:
                data = json.load(f)
                self.patient_profiles = {}
                for patient_id, profile_data in data.items():
                    # Convert string timestamps back to datetime
                    if 'last_updated' in profile_data:
                        profile_data['last_updated'] = datetime.fromisoformat(profile_data['last_updated'])
                    self.patient_profiles[patient_id] = PatientProfile(**profile_data)
            logger.info("✅ Loaded patient profiles")
        except FileNotFoundError:
            self.patient_profiles = {}
            logger.info("📝 Created new patient profiles storage")
        except Exception as e:
            logger.error(f"❌ Error loading patient profiles: {e}")
            self.patient_profiles = {}
    
    def _save_patient_profiles(self):
        """Save patient profiles to file"""
        try:
            # Convert to serializable format
            data = {}
            for patient_id, profile in self.patient_profiles.items():
                data[patient_id] = asdict(profile)
            
            with open(self.patient_profiles_file, 'w') as f:
                json.dump(data, f, indent=2, default=str)
            logger.info("✅ Saved patient profiles")
        except Exception as e:
            logger.error(f"❌ Error saving patient profiles: {e}")
    
    def _load_conversation_history(self):
        """Load conversation history from file"""
        try:
            with open(self.conversation_history_file, 'r') as f:
                self.conversation_history = json.load(f)
            logger.info("✅ Loaded conversation history")
        except FileNotFoundError:
            self.conversation_history = {}
            logger.info("📝 Created new conversation history storage")
        except Exception as e:
            logger.error(f"❌ Error loading conversation history: {e}")
            self.conversation_history = {}
    
    def generate_patient_summary(self, patient_id: str) -> str:
        """Generate comprehensive patient summary"""
        try:
            profile = self.get_patient_profile(patient_id)
            if not profile:
                return "No patient data available."
            
            trends = self.get_health_trends(patient_id)
            recent_convs = self.get_recent_conversations(patient_id, limit=3)
            
            summary = f"""📋 **Patient Summary: {patient_id}**
            
👤 **Demographics:** {profile.age or 'Unknown'} years, {profile.gender or 'Unknown'}

🏥 **Medical Profile:**
• Chronic Conditions: {', '.join(profile.chronic_conditions) if profile.chronic_conditions else 'None'}
• Allergies: {', '.join(profile.allergies) if profile.allergies else 'None'}
• Current Medications: {', '.join(profile.medications) if profile.medications else 'None'}

📊 **Health Metrics:**
• Current Risk Score: {profile.risk_score:.2f}
• Total Conversations: {profile.conversation_count}
• Last Updated: {profile.last_updated.strftime('%Y-%m-%d %H:%M')}

📈 **Recent Trends (30 days):**
• Most Common Symptoms: {', '.join(list(trends.get('symptom_frequency', {}).keys())[:3])}
• Emotional State: {list(trends.get('emotional_trends', {}).keys())[0] if trends.get('emotional_trends') else 'Stable'}
• Conversation Frequency: {trends.get('conversation_frequency', 0):.1f} per day

💡 **AI Insights:**
This patient shows {'stable' if profile.risk_score < 0.3 else 'elevated' if profile.risk_score < 0.7 else 'high'} risk patterns. 
{'Regular monitoring recommended.' if profile.risk_score >= 0.5 else 'Continue routine care.'}
"""
            
            return summary
            
        except Exception as e:
            logger.error(f"❌ Error generating patient summary: {e}")
            return "Error generating patient summary."
