"""
Emotional Intelligence Engine
Analyzes sentiment, detects stress, and provides emotionally aware responses
"""

import re
import numpy as np
from typing import Dict, List, Optional, Any, Tuple
from datetime import datetime
from dataclasses import dataclass
import json
import logging
from enum import Enum

logger = logging.getLogger(__name__)

class EmotionalState(Enum):
    CALM = "calm"
    HAPPY = "happy"
    ANXIOUS = "anxious"
    STRESSED = "stressed"
    SAD = "sad"
    FRUSTRATED = "frustrated"
    CONFUSED = "confused"
    ANGRY = "angry"
    SCARED = "scared"
    DEPRESSED = "depressed"

class UrgencyLevel(Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    CRITICAL = "critical"

@dataclass
class EmotionalProfile:
    """Patient emotional profile"""
    patient_id: str
    current_state: EmotionalState
    stress_level: float  # 0-10 scale
    mood_score: float    # -1 to 1 scale
    energy_level: float  # 0-10 scale
    sleep_quality: float # 0-10 scale
    social_support: float # 0-10 scale
    anxiety_level: float  # 0-10 scale
    depression_risk: float # 0-1 scale
    suicide_risk: float   # 0-1 scale
    last_updated: datetime
    
    def __post_init__(self):
        if not isinstance(self.last_updated, datetime):
            self.last_updated = datetime.now()

@dataclass
class EmotionalAnalysis:
    """Result of emotional analysis"""
    detected_emotions: List[EmotionalState]
    primary_emotion: EmotionalState
    stress_level: float
    mood_score: float
    urgency: UrgencyLevel
    risk_indicators: List[str]
    confidence: float
    linguistic_markers: Dict[str, int]

class EmotionalIntelligenceEngine:
    """Advanced emotional intelligence and mental health analysis"""
    
    def __init__(self):
        self.emotional_keywords = self._load_emotional_keywords()
        self.risk_patterns = self._load_risk_patterns()
        self.emotional_profiles = {}
        self.conversation_history = {}
        logger.info("✅ Emotional Intelligence Engine initialized")
    
    def _load_emotional_keywords(self) -> Dict[EmotionalState, List[str]]:
        """Load emotional keyword patterns"""
        return {
            EmotionalState.ANXIOUS: [
                "worried", "anxious", "nervous", "panic", "fear", "afraid", "scared",
                "tense", "uneasy", "restless", "can't relax", "overthinking", "racing thoughts",
                "butterflies", "heart racing", "can't breathe", "what if", "dread"
            ],
            
            EmotionalState.STRESSED: [
                "overwhelmed", "stressed", "pressure", "too much", "can't cope", "burned out",
                "exhausted", "drained", "busy", "no time", "deadline", "pressure", "struggling",
                "barely keeping up", "drowning", "swamped"
            ],
            
            EmotionalState.SAD: [
                "sad", "depressed", "down", "blue", "unhappy", "miserable", "hopeless",
                "empty", "numb", "crying", "tears", "lonely", "isolated", "worthless",
                "pointless", "can't feel anything"
            ],
            
            EmotionalState.FRUSTRATED: [
                "frustrated", "annoyed", "irritated", "angry", "mad", "upset", "disappointed",
                "why me", "unfair", "stuck", "can't do this", "giving up", "fed up"
            ],
            
            EmotionalState.CONFUSED: [
                "confused", "lost", "don't understand", "unclear", "unsure", "uncertain",
                "what should I do", "don't know", "puzzled", "bewildered", "overwhelmed"
            ],
            
            EmotionalState.HAPPY: [
                "happy", "good", "great", "excited", "relieved", "better", "improving",
                "positive", "optimistic", "hopeful", "grateful", "thankful", "pleased"
            ],
            
            EmotionalState.CALM: [
                "calm", "relaxed", "peaceful", "okay", "fine", "alright", "normal",
                "stable", "balanced", "centered", "at ease"
            ],
            
            EmotionalState.SCARED: [
                "terrified", "horror", "nightmare", "panic attack", "scared to death",
                "frightened", "intense fear", "phobia", "trauma"
            ],
            
            EmotionalState.ANGRY: [
                "furious", "rage", "outraged", "enraged", "livid", "irate", "hostile",
                "resentful", "bitter", "can't stand", "hate"
            ],
            
            EmotionalState.DEPRESSED: [
                "clinically depressed", "major depression", "severe depression",
                "treatment resistant", "therapy not working", "meds not working",
                "nothing helps", "no hope", "end it all", "want to die"
            ]
        }
    
    def _load_risk_patterns(self) -> Dict[str, Dict]:
        """Load mental health risk patterns"""
        return {
            "suicide_risk": {
                "high_risk": [
                    "want to die", "kill myself", "end my life", "suicide", "suicidal",
                    "better off dead", "no point living", "end it all", "goodbye forever",
                    "won't be here tomorrow", "final goodbye", "can't go on"
                ],
                "moderate_risk": [
                    "death wishes", "hopeless", "no future", "burden", "everyone better off",
                    "disappear", "vanish", "give up completely"
                ],
                "behavioral": [
                    "giving things away", "saying goodbye", "writing will", "final plans",
                    "access to means", "recent loss", "isolation"
                ]
            },
            
            "self_harm": {
                "indicators": [
                    "cut myself", "hurt myself", "self harm", "punish myself", "deserve pain",
                    "cutting", "burning", "injure myself", "hitting myself"
                ]
            },
            
            "psychosis": {
                "indicators": [
                    "hearing voices", "seeing things", "paranoia", "delusions", "reality off",
                    "people watching me", "conspiracy", "mind control", "special powers"
                ]
            },
            
            "panic_attack": {
                "indicators": [
                    "panic attack", "can't breathe", "dying", "heart attack", "losing control",
                    "going crazy", "choking", "chest tightness", "dizzy", "sweating"
                ]
            }
        }
    
    def analyze_emotion(self, text: str, patient_id: str = None) -> EmotionalAnalysis:
        """Analyze emotional content of text"""
        try:
            text_lower = text.lower()
            
            # Detect emotions
            detected_emotions = []
            emotion_scores = {}
            
            for emotion, keywords in self.emotional_keywords.items():
                score = 0
                for keyword in keywords:
                    if keyword in text_lower:
                        score += 1
                if score > 0:
                    detected_emotions.append(emotion)
                    emotion_scores[emotion] = score
            
            # Determine primary emotion
            primary_emotion = EmotionalState.CALM  # Default
            if emotion_scores:
                primary_emotion = max(emotion_scores, key=emotion_scores.get)
            
            # Calculate stress level (0-10)
            stress_level = self._calculate_stress_level(text_lower, detected_emotions)
            
            # Calculate mood score (-1 to 1)
            mood_score = self._calculate_mood_score(detected_emotions)
            
            # Determine urgency
            urgency = self._determine_emotional_urgency(text_lower, detected_emotions)
            
            # Check for risk indicators
            risk_indicators = self._check_risk_indicators(text_lower)
            
            # Calculate confidence
            confidence = self._calculate_confidence(emotion_scores, len(text.split()))
            
            # Extract linguistic markers
            linguistic_markers = self._extract_linguistic_markers(text)
            
            # Update patient profile if provided
            if patient_id:
                self._update_patient_emotional_profile(patient_id, primary_emotion, 
                                                     stress_level, mood_score)
            
            return EmotionalAnalysis(
                detected_emotions=detected_emotions,
                primary_emotion=primary_emotion,
                stress_level=stress_level,
                mood_score=mood_score,
                urgency=urgency,
                risk_indicators=risk_indicators,
                confidence=confidence,
                linguistic_markers=linguistic_markers
            )
            
        except Exception as e:
            logger.error(f"❌ Error analyzing emotion: {e}")
            return EmotionalAnalysis(
                detected_emotions=[EmotionalState.CALM],
                primary_emotion=EmotionalState.CALM,
                stress_level=5.0,
                mood_score=0.0,
                urgency=UrgencyLevel.MODERATE,
                risk_indicators=[],
                confidence=0.0,
                linguistic_markers={}
            )
    
    def _calculate_stress_level(self, text: str, emotions: List[EmotionalState]) -> float:
        """Calculate stress level from text and emotions"""
        base_stress = 5.0
        
        # Stress-related emotions increase stress
        if EmotionalState.STRESSED in emotions:
            base_stress += 2.5
        if EmotionalState.ANXIOUS in emotions:
            base_stress += 2.0
        if EmotionalState.SCARED in emotions:
            base_stress += 2.0
        if EmotionalState.FRUSTRATED in emotions:
            base_stress += 1.5
        if EmotionalState.ANGRY in emotions:
            base_stress += 1.5
        
        # Positive emotions decrease stress
        if EmotionalState.CALM in emotions:
            base_stress -= 2.0
        if EmotionalState.HAPPY in emotions:
            base_stress -= 1.5
        
        # Stress-related keywords
        stress_keywords = ["overwhelmed", "pressure", "can't cope", "exhausted", "burned out"]
        for keyword in stress_keywords:
            if keyword in text:
                base_stress += 0.5
        
        # Intensity indicators
        if any(word in text for word in ["very", "extremely", "really", "so"]):
            base_stress *= 1.2
        
        return min(10.0, max(0.0, base_stress))
    
    def _calculate_mood_score(self, emotions: List[EmotionalState]) -> float:
        """Calculate mood score (-1 to 1)"""
        mood_map = {
            EmotionalState.HAPPY: 0.8,
            EmotionalState.CALM: 0.4,
            EmotionalState.CONFUSED: -0.1,
            EmotionalState.FRUSTRATED: -0.3,
            EmotionalState.ANXIOUS: -0.4,
            EmotionalState.SAD: -0.6,
            EmotionalState.STRESSED: -0.5,
            EmotionalState.SCARED: -0.7,
            EmotionalState.ANGRY: -0.6,
            EmotionalState.DEPRESSED: -0.9
        }
        
        if not emotions:
            return 0.0
        
        scores = [mood_map.get(emotion, 0.0) for emotion in emotions]
        return np.mean(scores)
    
    def _determine_emotional_urgency(self, text: str, emotions: List[EmotionalState]) -> UrgencyLevel:
        """Determine urgency level based on emotional content"""
        # Check for critical risk indicators
        if self._check_critical_risk(text):
            return UrgencyLevel.CRITICAL
        
        # High urgency emotions
        high_urgency_emotions = [EmotionalState.SCARED, EmotionalState.DEPRESSED, 
                                EmotionalState.ANGRY]
        if any(emotion in high_urgency_emotions for emotion in emotions):
            return UrgencyLevel.HIGH
        
        # Moderate urgency emotions
        moderate_urgency_emotions = [EmotionalState.ANXIOUS, EmotionalState.STRESSED,
                                    EmotionalState.SAD, EmotionalState.FRUSTRATED]
        if any(emotion in moderate_urgency_emotions for emotion in emotions):
            return UrgencyLevel.MODERATE
        
        return UrgencyLevel.LOW
    
    def _check_risk_indicators(self, text: str) -> List[str]:
        """Check for mental health risk indicators"""
        risk_indicators = []
        
        # Suicide risk
        suicide_patterns = self.risk_patterns["suicide_risk"]
        for pattern in suicide_patterns["high_risk"]:
            if pattern in text:
                risk_indicators.append("HIGH_SUICIDE_RISK")
                break
        
        for pattern in suicide_patterns["moderate_risk"]:
            if pattern in text:
                risk_indicators.append("MODERATE_SUICIDE_RISK")
                break
        
        # Self harm
        for pattern in self.risk_patterns["self_harm"]["indicators"]:
            if pattern in text:
                risk_indicators.append("SELF_HARM_RISK")
                break
        
        # Psychosis
        for pattern in self.risk_patterns["psychosis"]["indicators"]:
            if pattern in text:
                risk_indicators.append("PSYCHOSIS_RISK")
                break
        
        # Panic attack
        for pattern in self.risk_patterns["panic_attack"]["indicators"]:
            if pattern in text:
                risk_indicators.append("PANIC_ATTACK")
                break
        
        return risk_indicators
    
    def _check_critical_risk(self, text: str) -> bool:
        """Check for immediate critical risk"""
        critical_patterns = [
            "want to die", "kill myself", "end my life", "suicide",
            "going to kill", "hurt myself badly", "can't stay safe"
        ]
        
        return any(pattern in text for pattern in critical_patterns)
    
    def _calculate_confidence(self, emotion_scores: Dict[EmotionalState, int], 
                            word_count: int) -> float:
        """Calculate confidence in emotional analysis"""
        if not emotion_scores:
            return 0.0
        
        # Base confidence from emotion clarity
        max_score = max(emotion_scores.values())
        total_score = sum(emotion_scores.values())
        clarity = max_score / total_score if total_score > 0 else 0.0
        
        # Adjust for text length
        length_factor = min(1.0, word_count / 10.0)  # More words = more confidence
        
        return clarity * length_factor
    
    def _extract_linguistic_markers(self, text: str) -> Dict[str, int]:
        """Extract linguistic markers of emotional state"""
        markers = {
            "first_person_singular": 0,
            "negations": 0,
            "intensifiers": 0,
            "questions": 0,
            "exclamations": 0,
            "capitalization": 0
        }
        
        # First person singular (I, me, my, myself)
        first_person = ["i", "me", "my", "myself"]
        markers["first_person_singular"] = sum(1 for word in text.lower().split() if word in first_person)
        
        # Negations
        negations = ["no", "not", "never", "nothing", "nowhere", "neither", "nobody"]
        markers["negations"] = sum(1 for word in text.lower().split() if word in negations)
        
        # Intensifiers
        intensifiers = ["very", "extremely", "really", "so", "absolutely", "completely"]
        markers["intensifiers"] = sum(1 for word in text.lower().split() if word in intensifiers)
        
        # Questions
        markers["questions"] = text.count("?")
        
        # Exclamations
        markers["exclamations"] = text.count("!")
        
        # All caps (intensity indicator)
        words = text.split()
        markers["capitalization"] = sum(1 for word in words if word.isupper() and len(word) > 1)
        
        return markers
    
    def _update_patient_emotional_profile(self, patient_id: str, emotion: EmotionalState,
                                        stress_level: float, mood_score: float):
        """Update patient emotional profile"""
        try:
            if patient_id not in self.emotional_profiles:
                self.emotional_profiles[patient_id] = EmotionalProfile(
                    patient_id=patient_id,
                    current_state=emotion,
                    stress_level=stress_level,
                    mood_score=mood_score,
                    energy_level=5.0,
                    sleep_quality=5.0,
                    social_support=5.0,
                    anxiety_level=5.0,
                    depression_risk=0.0,
                    suicide_risk=0.0,
                    last_updated=datetime.now()
                )
            else:
                profile = self.emotional_profiles[patient_id]
                profile.current_state = emotion
                profile.stress_level = (profile.stress_level * 0.7 + stress_level * 0.3)  # Weighted average
                profile.mood_score = (profile.mood_score * 0.7 + mood_score * 0.3)
                profile.last_updated = datetime.now()
                
                # Update risk scores based on patterns
                if emotion == EmotionalState.DEPRESSED:
                    profile.depression_risk = min(1.0, profile.depression_risk + 0.1)
                if emotion in [EmotionalState.SAD, EmotionalState.ANXIOUS]:
                    profile.depression_risk = min(1.0, profile.depression_risk + 0.05)
                
                if emotion == EmotionalState.SCARED or stress_level >= 8:
                    profile.anxiety_level = min(10.0, profile.anxiety_level + 0.5)
            
            logger.debug(f"Updated emotional profile for {patient_id}")
            
        except Exception as e:
            logger.error(f"❌ Error updating emotional profile: {e}")
    
    def generate_empathetic_response(self, analysis: EmotionalAnalysis, 
                                   context: Dict = None) -> str:
        """Generate emotionally appropriate response"""
        try:
            response_parts = []
            
            # Handle critical risk first
            if analysis.urgency == UrgencyLevel.CRITICAL:
                return self._generate_crisis_response(analysis)
            
            # Acknowledge emotions
            if analysis.primary_emotion != EmotionalState.CALM:
                response_parts.append(self._acknowledge_emotion(analysis.primary_emotion))
            
            # Provide emotional support
            response_parts.append(self._provide_emotional_support(analysis))
            
            # Offer coping strategies if needed
            if analysis.stress_level >= 6:
                response_parts.append(self._suggest_coping_strategies(analysis))
            
            # Maintain therapeutic boundaries
            response_parts.append(self._add_therapeutic_boundaries())
            
            return "\n\n".join(response_parts)
            
        except Exception as e:
            logger.error(f"❌ Error generating empathetic response: {e}")
            return "I'm here to support you. Could you tell me more about how you're feeling?"
    
    def _generate_crisis_response(self, analysis: EmotionalAnalysis) -> str:
        """Generate immediate crisis response"""
        return """🚨 **IMMEDIATE SUPPORT NEEDED**

I'm very concerned about you right now. Please reach out for immediate help:

**Emergency Resources:**
• 📞 **988 Suicide & Crisis Lifeline** - Call or text 988
• 📞 **Crisis Text Line** - Text HOME to 741741
• 📞 **Emergency Services** - Call 911

**You are not alone.** Help is available 24/7, and people care about you.

Please reach out to one of these resources now. They are trained to help in exactly this situation.

Your life matters. 💙"""
    
    def _acknowledge_emotion(self, emotion: EmotionalState) -> str:
        """Acknowledge and validate patient's emotion"""
        acknowledgments = {
            EmotionalState.ANXIOUS: "I can hear that you're feeling anxious. That's a really difficult feeling to experience.",
            EmotionalState.STRESSED: "It sounds like you're under a lot of stress right now. That must feel overwhelming.",
            EmotionalState.SAD: "I hear that you're feeling sad. It's okay to feel this way, and I'm here with you.",
            EmotionalState.FRUSTRATED: "I can understand your frustration. It sounds like you're dealing with something really challenging.",
            EmotionalState.CONFUSED: "It makes sense that you're feeling confused. This situation sounds complex and uncertain.",
            EmotionalState.HAPPY: "I'm glad to hear you're feeling positive! That's wonderful.",
            EmotionalState.SCARED: "I can hear how scared you're feeling. That's a terrifying place to be, and you don't have to face it alone.",
            EmotionalState.ANGRY: "I understand your anger. Your feelings are valid, and it's okay to feel this way.",
            EmotionalState.DEPRESSED: "I hear how much pain you're in. Depression is incredibly difficult, and you deserve support."
        }
        
        return acknowledgments.get(emotion, "I hear you, and I'm here to support you.")
    
    def _provide_emotional_support(self, analysis: EmotionalAnalysis) -> str:
        """Provide appropriate emotional support"""
        support_messages = []
        
        if analysis.stress_level >= 7:
            support_messages.append("You're carrying a heavy emotional load right now. It's strong of you to reach out.")
        
        if analysis.mood_score < -0.5:
            support_messages.append("These feelings are temporary, even if they don't feel that way right now.")
        
        if analysis.primary_emotion in [EmotionalState.ANXIOUS, EmotionalState.SCARED]:
            support_messages.append("Take a slow breath. You're safe in this moment, and we can work through this together.")
        
        if not support_messages:
            support_messages.append("Thank you for sharing how you're feeling with me.")
        
        return " ".join(support_messages)
    
    def _suggest_coping_strategies(self, analysis: EmotionalAnalysis) -> str:
        """Suggest appropriate coping strategies"""
        strategies = []
        
        if analysis.stress_level >= 6:
            strategies.extend([
                "🧘 **Deep Breathing:** Try 4-7-8 breathing (inhale 4, hold 7, exhale 8)",
                "🚶 **Movement:** A short walk can help process intense emotions",
                "📝 **Journaling:** Writing down your thoughts can provide relief"
            ])
        
        if analysis.primary_emotion == EmotionalState.ANXIOUS:
            strategies.extend([
                "🔍 **Grounding:** Name 5 things you can see, 4 you can touch, 3 you can hear",
                "⏰ **5-4-3-2-1 Technique:** Engage your senses to return to the present"
            ])
        
        if analysis.primary_emotion == EmotionalState.SAD:
            strategies.extend([
                "🎵 **Music:** Listen to something that matches or gently shifts your mood",
                "🤝 **Connection:** Consider reaching out to someone you trust"
            ])
        
        if strategies:
            return "\n**Gentle Coping Strategies:**\n" + "\n".join(f"• {strategy}" for strategy in strategies[:3])
        
        return ""
    
    def _add_therapeutic_boundaries(self) -> str:
        """Add therapeutic boundaries and disclaimer"""
        return """💙 **I'm Here With You**

Remember: I'm an AI assistant here to support you, but I'm not a substitute for professional mental healthcare. If you're struggling, please consider reaching out to a mental health professional.

You deserve support, and it's brave to ask for help."""
