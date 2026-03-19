"""
Real-time Voice Service for Medical AI Assistant
"""
import os
import asyncio
import json
import base64
import tempfile
import logging
from typing import Dict, Optional, List, Any
from datetime import datetime, timedelta
from dataclasses import dataclass
from enum import Enum
import re

import websockets
from websockets.server import WebSocketServerProtocol

# ─── assumed external services ────────────────────────────────
from voice_translation_service import voice_translation_service
from rag_service import generate_answer
from openai import AsyncOpenAI
import google.generativeai as genai

# ─── Logging ───────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s | %(levelname)-7s | %(name)s | %(message)s'
)
logger = logging.getLogger("VoiceAI")

# ─── Enums & Data Classes ──────────────────────────────────────

class Emotion(Enum):
    JOY          = "joy"
    SADNESS      = "sadness"
    ANGER        = "anger"
    FEAR         = "fear"
    SHAME        = "shame"
    GUILT        = "guilt"
    NEUTRAL      = "neutral"
    STRESS       = "stress"
    ANXIETY      = "anxiety"
    HOPELESSNESS = "hopelessness"
    DEPRESSION   = "depression"
    OVERWHELMED  = "overwhelmed"


class RiskLevel(Enum):
    LOW       = "LOW"
    MODERATE  = "MODERATE"
    HIGH      = "HIGH"
    CRITICAL  = "CRITICAL"


@dataclass
class EmotionResult:
    primary: Emotion
    scores: Dict[Emotion, float]
    confidence: float           # 0–1
    risk_level: RiskLevel
    risk_score: int             # 0–10
    crisis_markers: List[str]
    suggested_actions: List[str]


# ─── Sesion Alias for backward compatibility ──────────────────
# (The main Session logic is now in RealTimeVoiceSession below)

Session = Any

# ─── Global manager & Compatibility ────────────────────────────

class RealTimeVoiceSession:
    def __init__(self, id: str, ws: Any):
        self.id = id
        self.ws = ws
        self.history = []
        self.emotion_history = []
        self.user_language = "en"
        self.audio_buffer = bytearray()
        self.is_processing = False
        self.last_activity = datetime.now()
        self.crisis_escalation_count = 0

    def add_message(self, role: str, content: str, meta: dict = None):
        entry = {
            "role": role,
            "content": content.strip(),
            "ts": datetime.now().isoformat(),
        }
        if meta:
            entry.update(meta)
        self.history.append(entry)
        if len(self.history) > 24:
            self.history = self.history[-24:]

    async def add_to_history(self, role: str, content: str, emotion_data: Any = None):
        meta = {"emotion": emotion_data.primary.value if hasattr(emotion_data, "primary") else emotion_data}
        self.add_message(role, content, meta)

    def recent_context(self, lines: int = 6) -> str:
        if not self.history:
            return ""
        parts = []
        for msg in self.history[-lines:]:
            role = "User" if msg["role"] == "user" else "Assistant"
            parts.append(f"{role}: {msg['content']}")
        return "\n".join(parts)

    def get_context_prompt(self, lines: int = 6) -> str:
        return self.recent_context(lines)

    def update_emotion(self, result: EmotionResult):
        self.emotion_history.append({
            "ts": datetime.now().isoformat(),
            "primary": result.primary.value if hasattr(result.primary, "value") else str(result.primary),
            "risk": result.risk_level.value if hasattr(result.risk_level, "value") else str(result.risk_level),
            "score": result.risk_score if hasattr(result, "risk_score") else 0
        })
        if len(self.emotion_history) > 12:
            self.emotion_history = self.emotion_history[-12:]

    def update_emotion_state(self, emotion_result: Any):
        if isinstance(emotion_result, EmotionResult):
            self.update_emotion(emotion_result)
        else:
            # Handle dictionary or other types if necessary
            if isinstance(emotion_result, dict):
                self.emotion_history.append(emotion_result)


class VoiceSessionManager:
    def __init__(self):
        self.sessions: Dict[str, RealTimeVoiceSession] = {}
        self.voice_service = voice_translation_service

    def create_session(self, session_id: str, ws: Any) -> RealTimeVoiceSession:
        session = RealTimeVoiceSession(id=session_id, ws=ws)
        self.sessions[session_id] = session
        logger.info(f"New session {session_id}")
        return session

    def get(self, sid: str) -> Optional[RealTimeVoiceSession]:
        return self.sessions.get(sid)

    def remove_session(self, sid: str):
        if sid in self.sessions:
            del self.sessions[sid]
            logger.info(f"Removed session {sid}")

    # For standalone mode compatibility
    def new(self, ws: Any) -> RealTimeVoiceSession:
        sid = f"vs_{id(ws)}_{int(datetime.now().timestamp())}"
        return self.create_session(sid, ws)

    def remove(self, sid: str):
        self.remove_session(sid)


voice_manager = VoiceSessionManager()
manager = voice_manager # Alias for standalone script


# ─── Better Emotion Analyzer (still lexical – but much stronger) ─────

class LexicalEmotionAnalyzer:

    def __init__(self):
        self.lexicon = self._build_lexicon()
        self.crisis_indicators = self._build_crisis_indicators()
        self.negators = {"not", "never", "no", "don't", "doesn't", "didn't", "won't", "wouldn't", "can't", "cannot"}
        self.boosters = {
            "very": 1.6, "really": 1.5, "extremely": 2.0, "so": 1.45,
            "completely": 1.8, "totally": 1.7, "absolutely": 1.9, "utterly": 2.1
        }

    def _build_lexicon(self) -> Dict[Emotion, Dict[str, float]]:
        return {
            Emotion.JOY: {
                "happy":0.92, "great":0.85, "awesome":0.94, "excited":0.88, "love":0.90,
                "wonderful":0.89, "good":0.75, "fantastic":0.93, "grateful":0.87
            },
            Emotion.SADNESS: {
                "sad":0.93, "depressed":0.96, "hopeless":0.97, "empty":0.88,
                "lonely":0.91, "worthless":0.94, "tired":0.72, "miserable":0.92
            },
            Emotion.ANGER: {
                "angry":0.94, "mad":0.90, "furious":0.96, "frustrated":0.89,
                "pissed":0.88, "hate":0.85, "irritated":0.82
            },
            Emotion.FEAR: {
                "scared":0.93, "afraid":0.91, "terrified":0.96, "anxious":0.90,
                "nervous":0.87, "worried":0.85, "panic":0.94
            },
            Emotion.ANXIETY: {
                "anxious":0.92, "nervous":0.89, "stressed":0.84, "overwhelmed":0.91,
                "tense":0.82, "worried":0.87
            },
            Emotion.SHAME: {
                "ashamed":0.95, "embarrassed":0.91, "humiliated":0.94, "guilty":0.88
            },
            Emotion.GUILT: {
                "guilty":0.93, "regret":0.89, "sorry":0.78, "fault":0.82
            },
            Emotion.STRESS: {
                "stressed":0.90, "overwhelmed":0.88, "pressure":0.83, "exhausted":0.79
            },
            Emotion.HOPELESSNESS: {
                "hopeless":0.98, "no point":0.95, "give up":0.92, "never better":0.85
            },
            Emotion.DEPRESSION: {
                "depressed":0.98, "empty":0.90, "numb":0.88, "darkness":0.85, "worthless":0.95
            },
            Emotion.OVERWHELMED: {
                "overwhelmed":0.96, "too much":0.90, "drowning":0.88, "cannot cope":0.92
            }
        }


    def _build_crisis_indicators(self) -> Dict[str, int]:
        return {
            "suicide": 10, "kill myself": 10, "end my life": 10, "want to die": 9,
            "better off dead": 9, "no reason to live": 9,
            "self harm": 9, "cutting": 8, "hurt myself": 8,
            "can't go on": 8, "give up": 7, "hopeless": 7
        }

    async def analyze(self, text: str, context: str = "") -> EmotionResult:
        if not text.strip():
            return EmotionResult(
                primary=Emotion.NEUTRAL,
                scores={e: 0.0 for e in Emotion},
                confidence=0.85,
                risk_level=RiskLevel.LOW,
                risk_score=0,
                crisis_markers=[],
                suggested_actions=["I'm here whenever you want to talk."]
            )

        t = text.lower()
        words = re.findall(r"\b\w+\b", t)

        scores = {e: 0.0 for e in Emotion}
        negation_window = False
        booster_mult = 1.0

        for i, w in enumerate(words):
            # negation
            if w in self.negators:
                negation_window = True
                continue
            # booster
            if w in self.boosters:
                booster_mult = self.boosters[w]
                continue

            for emo, word_dict in self.lexicon.items():
                if w in word_dict:
                    s = word_dict[w] * booster_mult
                    if negation_window:
                        s *= -0.65
                    scores[emo] += s
                    negation_window = False
                    booster_mult = 1.0

        # Normalize and filter
        total = sum(abs(v) for v in scores.values()) or 1.0
        scores = {k: round(max(0.0, v / total), 3) for k, v in scores.items()}

        primary = max(scores, key=scores.get, default=Emotion.NEUTRAL)
        # Confidence logic: difference between top 2 scores
        sorted_scores = sorted(scores.values(), reverse=True)
        top_diff = (sorted_scores[0] - sorted_scores[1]) if len(sorted_scores) > 1 else sorted_scores[0]
        confidence = max(0.4, min(1.0, 0.4 + top_diff))

        # Crisis detection
        crisis_markers = []
        risk_score = 0
        for phrase, pts in self.crisis_indicators.items():
            if phrase in t:
                crisis_markers.append(phrase)
                risk_score = max(risk_score, pts)

        # Better risk boosting
        if scores[Emotion.SADNESS] > 0.55 or scores[Emotion.ANXIETY] > 0.60:
            risk_score = max(risk_score, 7)
        if any(m in t for m in ["hopeless", "give up", "no point", "end it", "worthless"]):
            risk_score = max(risk_score, 9)

        # Determine risk level
        risk_level = RiskLevel.LOW
        if risk_score >= 9:
            risk_level = RiskLevel.CRITICAL
        elif risk_score >= 6:
            risk_level = RiskLevel.HIGH
        elif risk_score >= 3:
            risk_level = RiskLevel.MODERATE


        actions = []
        if risk_level == RiskLevel.CRITICAL:
            actions = [
                "Please call 988 or emergency services right now.",
                "You are not alone – help is available 24/7."
            ]
        elif risk_level == RiskLevel.HIGH:
            actions = ["It might help to talk to someone you trust soon.", "988 is available anytime."]
        elif primary == Emotion.ANXIETY:
            actions = ["Try slow breathing: 4 sec in, 6 sec out.", "5-4-3-2-1 grounding can help."]
        elif primary == Emotion.SADNESS:
            actions = ["It's okay to feel this way. Small steps matter.", "Talking to someone can lighten the load."]

        # 🚀 UPGRADE: Gemini Deep Insight (Replaces OpenAI)
        gemini_key = os.getenv("GEMINI_API_KEY")
        if gemini_key:
            try:
                genai.configure(api_key=gemini_key)
                # Use gemini-1.5-flash for rapid analysis
                model = genai.GenerativeModel('gemini-1.5-flash')
                
                insight_prompt = f"""
                You are a psychiatric analysis assistant. Analyze the following text for deep emotional insights.
                
                User Text: "{text}"
                Recent Context: {context}
        Act as a professional, empathetic Mental Health Clinical Psychologist.
        Analyze this user's message: "{text}"
        
        Recent Session Context: {context_summary if context_summary else "Beginning of session."}
        
        Your goal is to provide a deep psychological insight and a therapeutic response.
        
        Return a JSON object with:
        1. primary: dominant emotion (e.g., anxiety, depression, stress, suicidal_ideation)
        2. risk_score: 0 to 10 scale (8+ requires emergency escalation)
        3. insight: 1 sentence on their current mental state
        4. response: A warm, conversational, therapeutic response (2-4 sentences max for voice)
        5. technique: The therapeutic approach used (e.g., CBT, DBT, ACT, Validation)
        6. scores: Object containing scores (0-1) for: anxiety, depression, stress, anger, joy
        7. action_required: true/false if psychiatric intervention is recommended
        
        IMPORTANT: If risk_score > 8, prioritize safety and provide crisis resources.
        Respond ONLY with the JSON object.
        """
                
                # Gemini Pro/Flash call
                response = await asyncio.to_thread(
                    model.generate_content,
                    insight_prompt,
                    generation_config={"response_mime_type": "application/json"}
                )
                
                deep_data = json.loads(response.text)
                
                # Refine results with Gemini insights
                if deep_data.get("primary") in [e.value for e in Emotion]:
                    primary = Emotion(deep_data["primary"])
                
                confidence = max(confidence, deep_data.get("confidence", 0.0))
                
                if deep_data.get("actions"):
                    actions = deep_data["actions"]
                
                if deep_data.get("scores"):
                    for em_name, em_val in deep_data["scores"].items():
                        try:
                            em_enum = Emotion(em_name)
                            scores[em_enum] = max(scores.get(em_enum, 0.0), em_val)
                        except: pass

                logger.info(f"✨ Gemini Deep Insight: {primary.value} (Conf: {confidence})")
            except Exception as e:
                logger.warning(f"⚠️ Gemini deep insight failed: {e}")
        elif os.getenv("OPENAI_API_KEY"):
            # Fallback to OpenAI if Gemini key is missing but OpenAI is present
            try:
                client = AsyncOpenAI(
                    api_key=os.getenv("OPENAI_API_KEY"),
                    base_url="https://openrouter.ai/api/v1"
                )
                # ... existing OpenAI logic ...
                insight_prompt = f"Analyze for deep emotional insights. Text: \"{text}\". Return JSON ONLY."
                response = await client.chat.completions.create(
                    model="openai/gpt-4o-mini",
                    messages=[{"role": "system", "content": "Psychiatric assistant. Output JSON."}, {"role": "user", "content": insight_prompt}],
                    response_format={"type": "json_object"}
                )
                deep_data = json.loads(response.choices[0].message.content)
                if deep_data.get("primary") in [e.value for e in Emotion]:
                    primary = Emotion(deep_data["primary"])
                confidence = max(confidence, deep_data.get("confidence", 0.0))
                if deep_data.get("actions"): actions = deep_data["actions"]
            except Exception as e:
                logger.warning(f"⚠️ OpenAI deep insight fallback failed: {e}")

        return EmotionResult(
            primary=primary,
            scores=scores,
            confidence=round(confidence, 3),
            risk_level=risk_level,
            risk_score=risk_score,
            crisis_markers=crisis_markers,
            suggested_actions=actions
        )


analyzer = LexicalEmotionAnalyzer()

async def analyze_emotion_realtime(text: str, context: str = "") -> EmotionResult:
    return await analyzer.analyze(text, context)


# ─── Therapeutic Response Logic ─────────────────────────────────

async def craft_therapeutic_reply(
    text: str,
    emo: EmotionResult,
    context: str,
    session: Any = None
) -> dict:

    is_crisis = emo.risk_level == RiskLevel.CRITICAL or emo.risk_score >= 9

    if is_crisis:
        return {
            "text": (
                "I'm really worried about what you're saying. "
                "Your safety matters most right now. "
                "Please call 988 or emergency services immediately. "
                "You don't have to face this alone."
            ),
            "is_crisis": True,
            "urgency": "immediate",
            "resources": ["988 – Suicide & Crisis Lifeline", "911 – Emergency", "Text HOME to 741741"],
            "say_after": ["Are you safe right now?", "Can you reach someone near you?"]
        }

    # Try Gemini API (Primary)
    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key:
        try:
            genai.configure(api_key=gemini_key)
            model = genai.GenerativeModel('gemini-1.5-flash')

            system_instr = """You are MediNet's Mental Health AI, a warm, trauma-informed, non-judgmental voice companion.
            Respond in 2-4 sentences. Be natural, conversational, and empathetic.
            Use validation, CBT, or grounding techniques. NEVER give medical advice.
            Output JSON only."""

            user_input = f"""
            User said: "{text}"
            Primary emotion: {emo.primary.value}
            Risk: {emo.risk_level.value} (score: {emo.risk_score}/10)
            Context: {context}

            Return JSON:
            {{
              "text": "natural spoken reply",
              "technique": "CBT | Validation | Grounding",
              "follow_up": ["question 1", "question 2"],
              "tip": "brief tip or null"
            }}"""

            response = await asyncio.to_thread(
                model.generate_content,
                f"{system_instr}\n\n{user_input}",
                generation_config={"response_mime_type": "application/json"}
            )
            
            parsed = json.loads(response.text)
            return {
                "text": parsed.get("text", "I'm here for you, and I'm listening."),
                "technique": parsed.get("technique", "Empathetic Presence"),
                "follow_up": parsed.get("follow_up", ["How can I best support you right now?"]),
                "tip": parsed.get("tip"),
                "resources": [],
                "is_crisis": False
            }
        except Exception as e:
            logger.warning(f"✨ Gemini generator failed: {e}. Trying fallback...")

    # Try OpenAI/OpenRouter API (Secondary Fallback)
    openai_key = os.getenv("OPENAI_API_KEY")
    if openai_key:
        try:
            client = AsyncOpenAI(
                api_key=openai_key,
                base_url="https://openrouter.ai/api/v1"
            )
            # ... existing OpenAI logic ...
            system_prompt = "Mental health assistent. Output JSON."
            user_input_prompt = f"User: {text}, Emotion: {emo.primary.value}"
            response = await client.chat.completions.create(
                model="openai/gpt-4o-mini",
                messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": user_input_prompt}],
                response_format={"type": "json_object"}
            )
            parsed = json.loads(response.choices[0].message.content)
            return { "text": parsed.get("text"), "technique": parsed.get("technique"), "follow_up": parsed.get("follow_up"), "tip": parsed.get("tip"), "resources": [], "is_crisis": False }
        except Exception as e:
            logger.warning(f"OpenAI generator fallback failed: {e}. Trying static fallback...")

    # ── Structured fallback ─────────────────────────────────────
    emotion_map = {
        Emotion.ANXIETY: {
            "text": "That sounds really heavy right now. It's okay to feel anxious — you're not wrong for feeling this way.",
            "technique": "Validation + Grounding",
            "follow_up": ["Can you tell me what's feeling biggest right now?", "Would slowing your breathing together help a little?"]
        },
        Emotion.SADNESS: {
            "text": "I'm really sorry you're hurting this much. Your feelings make sense. You're allowed to feel this.",
            "technique": "Validation",
            "follow_up": ["How long has it been feeling this heavy?", "Is there someone you feel safe telling?"]
        },
        Emotion.ANGER: {
            "text": "I can hear how frustrated / angry you are — and that feeling is valid. Something important is happening here.",
            "technique": "Validation + Curiosity",
            "follow_up": ["What happened just before this feeling got strong?", "What would help you feel even a tiny bit lighter?"]
        },
        Emotion.FEAR: {
            "text": "It sounds frightening. You're not overreacting. Let's stay here together for a moment.",
            "technique": "Co-regulation",
            "follow_up": ["What's the scariest thought right now?", "Can you feel your feet on the ground?"]
        }
    }

    data = emotion_map.get(emo.primary, {
        "text": "I'm right here with you. Thank you for sharing this with me.",
        "technique": "Presence",
        "follow_up": ["What's on your mind the most right now?", "How can I best be with you in this?"]
    })

    data["is_crisis"] = False
    data["resources"] = []
    return data

async def generate_therapeutic_response_realtime(text: str, emo: Any, context: str) -> dict:
    return await craft_therapeutic_reply(text, emo, context)


# ─── Core message handlers ─────────────────────────────────────

async def process_audio_complete(session: Any, ws: Any):
    # Standalone mode handler
    if len(session.audio_buffer) < 1200:
        await ws.send(json.dumps({"type": "error", "msg": "Audio too short"}))
        session.audio_buffer.clear()
        return

    session.is_processing = True

    try:
        await ws.send(json.dumps({"type": "status", "stage": "transcribing"}))

        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp.write(session.audio_buffer)
            path = tmp.name

        try:
            text, lang = await asyncio.to_thread(
                voice_translation_service.transcribe_audio,
                path,
                session.user_language
            )
            session.user_language = lang

            await ws.send(json.dumps({
                "type": "transcription",
                "text": text,
                "lang": lang
            }))

            await process_text(session, text, ws)

        finally:
            if os.path.exists(path):
                os.unlink(path)

    except Exception as e:
        logger.error(f"Audio processing failed: {e}")
        await ws.send(json.dumps({"type": "error", "msg": str(e)}))

    finally:
        session.audio_buffer.clear()
        session.is_processing = False


async def process_text(session: Any, text: str, ws: Any):
    # Standalone mode handler
    if not text.strip():
        return

    try:
        await ws.send(json.dumps({"type": "status", "stage": "emotion"}))

        emo = await analyzer.analyze(text, session.recent_context())

        session.update_emotion(emo)

        await ws.send(json.dumps({
            "type": "emotion",
            "data": {
                "primary": emo.primary.value,
                "risk_score": emo.risk_score,
                "risk_level": emo.risk_level.value,
                "crisis_markers": emo.crisis_markers,
                "scores": {k.value: v for k, v in emo.scores.items()},
                "confidence": emo.confidence
            }
        }))

        session.add_message("user", text, {"emotion": emo.primary.value})

        await ws.send(json.dumps({"type": "status", "stage": "thinking"}))

        reply = await craft_therapeutic_reply(
            text, emo, session.recent_context(), session
        )

        session.add_message("assistant", reply["text"])

        await ws.send(json.dumps({"type": "status", "stage": "synthesizing"}))

        try:
            audio_bytes = await asyncio.to_thread(
                voice_translation_service.text_to_speech,
                reply["text"],
                session.user_language
            )
            b64_audio = base64.b64encode(audio_bytes).decode('utf-8')

            await ws.send(json.dumps({
                "type": "response",
                "text": reply["text"],
                "audio": b64_audio,
                "is_crisis": reply.get("is_crisis", False),
                "technique": reply.get("technique"),
                "follow_up": reply.get("follow_up", []),
                "emotion": emo.primary.value
            }))

        except Exception as e:
            logger.warning(f"TTS failed: {e}")
            await ws.send(json.dumps({
                "type": "response",
                "text": reply["text"],
                "audio": None,
                "is_crisis": reply.get("is_crisis", False),
                "emotion": emo.primary.value,
                "tts_error": str(e)
            }))

    except Exception as e:
        logger.error(f"Text processing failed: {e}", exc_info=True)
        await ws.send(json.dumps({"type": "error", "msg": "Sorry, something went wrong on our side."}))

# Dummy functions for app.py imports
async def process_complete_audio(*args, **kwargs): pass
async def process_text_message(*args, **kwargs): pass


# ─── WebSocket handler (Standalone) ───────────────────────────

async def handle_ws(ws: WebSocketServerProtocol, path: str):
    session = None
    logger.info(f"🎤 Voice WS attempt on path: {path}")

    try:
        session = manager.new(ws)
        await ws.send(json.dumps({
            "type": "welcome",
            "session": session.id,
            "msg": "Voice AI connected – you can start speaking"
        }))

        async for msg in ws:
            try:
                data = json.loads(msg)
                typ = data.get("type")

                if typ == "audio":
                    session.audio_buffer.extend(base64.b64decode(data["data"]))
                    await ws.send(json.dumps({"type": "ack", "size": len(session.audio_buffer)}))

                elif typ == "audio_done":
                    if len(session.audio_buffer) > 800:
                        asyncio.create_task(process_audio_complete(session, ws))
                    else:
                        await ws.send(json.dumps({"type": "info", "msg": "Speak a bit longer please"}))

                elif typ == "text":
                    text = data.get("text", "").strip()
                    if text:
                        asyncio.create_task(process_text(session, text, ws))

                elif typ == "interrupt":
                    logger.info(f"🛑 User interrupted in session {session.id}")
                    session.is_processing = False
                    await ws.send(json.dumps({"type": "status", "stage": "interrupted"}))

                elif typ == "ping":
                    await ws.send(json.dumps({"type": "pong"}))

            except json.JSONDecodeError:
                await ws.send(json.dumps({"type": "error", "msg": "Bad format"}))
            except Exception as e:
                logger.error(f"Message handler error: {e}")
                await ws.send(json.dumps({"type": "error", "msg": "Internal error"}))

    except websockets.exceptions.ConnectionClosed:
        pass
    except Exception as e:
        logger.error(f"WS error: {e}")
    finally:
        if session:
            manager.remove(session.id)


# ─── Server startup ────────────────────────────────────────────

async def run_server(host="0.0.0.0", port=8765):
    logger.info(f"Starting voice WebSocket server → ws://{host}:{port}")
    async with websockets.serve(handle_ws, host, port, ping_interval=20, ping_timeout=60):
        await asyncio.Future()  # run forever


if __name__ == "__main__":
    asyncio.run(run_server(port=5002))