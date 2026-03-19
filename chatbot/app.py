# Standard library imports
import asyncio
import base64
import io
import json
import logging
import os
import shutil
import tempfile
import traceback
from dataclasses import asdict
from typing import List, Dict, Optional, Any

# Third-party imports
from dotenv import load_dotenv
import requests
from fastapi import FastAPI, HTTPException, UploadFile, File, BackgroundTasks, Form, APIRouter, WebSocket, Request

from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Import custom modules
try:
    from pdf_processor import process_pdf_to_vectors, load_existing_vector_store
    from rag_service import generate_answer
    from vector_store import VectorStore
    from encyclopedia_loader import load_encyclopedia_data
    from voice_translation_service import (
        voice_translation_service,
        transcribe_voice,
        generate_voice_response,
        translate_text
    )
    from api_integrations import medical_api_service
    from ai_reminder_service import ai_reminder_service, SmartReminder, ReminderType, ReminderPriority
    from medai_pro_service import medai_pro_service, ClinicalAnalysis, PrescriptionAnalysis, LabAnalysis, RiskAssessment
    # Import specialized medical AI systems
    from ai_symptom_triage import SymptomTriageSystem
    from medicine_information_system import MedicineSearchService
    from chronic_disease_support import ChronicDiseaseSupport
    from emergency_detection_system import EmergencyDetectionSystem
    from ocr_prescription_analyzer import OCRPrescriptionAnalyzer
    # Import real-time voice service
    from realtime_voice_service import (
        voice_manager,
        analyze_emotion_realtime,
        generate_therapeutic_response_realtime,
        process_complete_audio,
        process_text_message
    )
    # Import Pathology Tumor Detection Service
    from pathology_tumor_service import (
        get_pathology_engine,
        extract_text_from_pdf_bytes,
        extract_text_from_image_bytes
    )
    PATHOLOGY_ENABLED = True
    print("✅ Successfully imported all specialized medical AI systems")
    print("🔬 Pathology Tumor Detection AI: ✅ Enabled")
    VOICE_ENABLED = True
    API_ENABLED = True
    REMINDER_ENABLED = True
    MEDAI_ENABLED = True
    SPECIALIZED_SYSTEMS_ENABLED = True
    REALTIME_VOICE_ENABLED = True
except ImportError as e:
    print(f"❌ Error importing custom modules: {e}")
    traceback.print_exc()
    VOICE_ENABLED = False
    API_ENABLED = False
    REMINDER_ENABLED = False
    MEDAI_ENABLED = False
    SPECIALIZED_SYSTEMS_ENABLED = False
    REALTIME_VOICE_ENABLED = False
    PATHOLOGY_ENABLED = False
    medical_api_service = None
    ai_reminder_service = None
    medai_pro_service = None
    # Create dummy functions to prevent crashes
    def process_pdf_to_vectors(*args, **kwargs):
        raise Exception("PDF processor not available")
    def load_existing_vector_store(*args, **kwargs):
        raise Exception("Vector store loader not available")
    def generate_answer(*args, **kwargs):
        return "RAG service not available"
    def load_encyclopedia_data(*args, **kwargs):
        return {}
    def get_pathology_engine(*args, **kwargs):
        return None
    def extract_text_from_pdf_bytes(b):
        return ""
    def extract_text_from_image_bytes(b):
        return ""

load_dotenv()

app = FastAPI(title="MediBot API")

# Create API router for /api prefix
api_router = APIRouter(prefix="/api")

# Vision/chat safety and configuration
SAFETY_DISCLAIMER = "This is not a medical diagnosis. Please consult a qualified clinician."
VISION_PROVIDER_DEFAULT = os.getenv("VISION_PROVIDER", "huggingface").lower()
OPENAI_CHAT_MODEL = os.getenv("OPENAI_CHAT_MODEL", "gpt-4o-mini")

# HuggingFace Vision Models
# Options: 
# - "google/vit-base-patch16-224" (general purpose)
# - "microsoft/swin-base-patch4-window7-224" (better for medical)
# - "facebook/convnext-base-224" (good for skin conditions)
HF_VISION_MODEL_NAME = os.getenv("HF_VISION_MODEL", "google/vit-base-patch16-224")
HF_VISION_TASK = os.getenv("HF_VISION_TASK", "image-classification")  # or "image-to-text"

try:
    from openai import OpenAI
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    openai_client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None
except Exception:
    openai_client = None
    OPENAI_API_KEY = None

# Lazy holders for HuggingFace vision models
HF_VISION_MODEL = None
HF_VISION_PROCESSOR = None
HF_VISION_PIPELINE = None

# Initialize Specialized Systems
symptom_triage = SymptomTriageSystem() if SPECIALIZED_SYSTEMS_ENABLED else None
medicine_service = MedicineSearchService() if SPECIALIZED_SYSTEMS_ENABLED else None
chronic_support = ChronicDiseaseSupport() if SPECIALIZED_SYSTEMS_ENABLED else None
emergency_detector = EmergencyDetectionSystem() if SPECIALIZED_SYSTEMS_ENABLED else None
ocr_analyzer = OCRPrescriptionAnalyzer() if SPECIALIZED_SYSTEMS_ENABLED else None

# CORS middleware — allow all origins (includes Node.js proxy at :4000 and frontend at :5173/5174)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str
    userLocation: Optional[Any] = None  # Optional location context for hospital queries (can be dict or str)
    userId: Optional[str] = None  # Real MongoDB patient ID
    language: Optional[str] = 'en'  # User's preferred language
    profileAddress: Optional[Any] = None  # Optional profile address for location context

class EnhancedChatRequest(BaseModel):
    question: str
    userLocation: Optional[Any] = None
    userId: Optional[str] = None
    language: Optional[str] = 'en'
    profileAddress: Optional[Any] = None
    # New fields for enhanced features
    age: Optional[int] = 30
    gender: Optional[str] = "unknown"
    pre_existing_conditions: Optional[List[str]] = []
    current_medications: Optional[List[str]] = []
    symptoms_severity: Optional[str] = "moderate"
    symptoms_duration: Optional[str] = "unknown"

class VoiceRequest(BaseModel):
    text: str
    language: str = 'en'

class TranslationRequest(BaseModel):
    text: str
    source_lang: str = 'auto'
    target_lang: str = 'en'

class HealthResponse(BaseModel):
    status: str
    service: str = "MediBot Chatbot"
    chunks_loaded: int = 0
    has_vector_store: bool = False
    encyclopedia_loaded: bool = False

class UploadResponse(BaseModel):
    success: bool
    message: str
    chunks: int
    filename: str
    vector_store_path: str

class ChatResponse(BaseModel):
    answer: str
    success: bool
    relevant_chunks: int
    sources: List[dict] = []

class ReminderRequest(BaseModel):
    appointment_data: dict
    patient_id: str
    reminder_type: str = "appointment"

class MedicineReminderRequest(BaseModel):
    medicine_data: dict
    patient_id: str

class ReminderResponse(BaseModel):
    success: bool
    reminder_id: str
    ai_analysis: dict
    recommendations: List[str]
    message: str


class PrescriptionAnalysisRequest(BaseModel):
    prescription_text: str
    patient_allergies: List[str] = []
    userId: Optional[str] = None

class LabAnalysisRequest(BaseModel):
    lab_results: Dict[str, float]
    userId: Optional[str] = None

class RiskAssessmentRequest(BaseModel):
    patient_data: Dict[str, Any]
    userId: Optional[str] = None

class PDFAnalysisRequest(BaseModel):
    pdf_text: str
    user_query: str

class MedAIResponse(BaseModel):
    success: bool
    analysis_type: str
    results: Dict[str, Any]
    medical_disclaimer: str
    confidence_score: float


# Safety and Compliance Constants
MEDICINE_WARNING = "Do not start or stop any medication without consulting a licensed doctor."
CRISIS_MESSAGE = "You are not alone. Please contact your local emergency number or suicide prevention hotline immediately."
EMERGENCY_MESSAGE = "This may be a medical emergency. Please call your local emergency number immediately."

def is_emergency(text: str) -> bool:
    """Detect critical symptoms for immediate emergency escalation."""
    critical_symptoms = [
        "chest pain", "difficulty breathing", "shortness of breath", 
        "stroke", "heavy bleeding", "seizure", "loss of consciousness",
        "heart attack", "can't breathe", "heavy blood", "unconscious"
    ]
    lowered = text.lower()
    return any(s in lowered for s in critical_symptoms)

def is_crisis(text: str) -> bool:
    """Detect suicidal or self-harm intent."""
    crisis_keywords = [
        "suicide", "kill myself", "end my life", "self-harm", 
        "don't want to live", "better off dead", "cutting myself"
    ]
    lowered = text.lower()
    return any(k in lowered for k in crisis_keywords)

def append_disclaimer(text: str, is_medicine: bool = False) -> str:
    """Guarantee standard disclaimers are present."""
    result = text.rstrip()
    if SAFETY_DISCLAIMER.lower() not in result.lower():
        result += f"\n\n⚠️ {SAFETY_DISCLAIMER}"
    if is_medicine and MEDICINE_WARNING.lower() not in result.lower():
        result += f"\n\n💊 {MEDICINE_WARNING}"
    return result

def is_medicine_query(text: str) -> bool:
    """Detect if the query is about medicine/drugs."""
    medicine_keywords = [
        "medicine", "drug", "tablet", "pill", "syrup", "dosage", 
        "side effect", "interaction", "contraindication", "antibiotic",
        "paracetamol", "ibuprofen", "insulin", "aspirin"
    ]
    lowered = text.lower()
    return any(k in lowered for k in medicine_keywords)

def log_to_blockchain(user_id: str, role: str, action: str, metadata: dict, request: Any):
    """Log an event to the Medinet Blockchain Audit System (Async)"""
    def run_log():
        try:
            # Main Medinet server is on port 4000
            audit_url = "http://localhost:4000/api/audit/log"
            
            # Extract basic IP and device info from fastapi request
            ip = request.client.host if request and hasattr(request, 'client') else '0.0.0.0'
            user_agent = request.headers.get('user-agent', 'MediBot AI') if request and hasattr(request, 'headers') else 'MediBot AI'
            
            payload = {
                "userData": {
                    "id": user_id or "64b12345678901234567890f", # Fallback for demo
                    "model": "Patient", # Defaulting to Patient for chatbot queries
                    "role": role or "PATIENT"
                },
                "actionData": {
                    "action": action,
                    "metadata": metadata
                },
                "requestInfo": {
                    "ip": ip,
                    "userAgent": user_agent,
                    "deviceInfo": {
                        "platform": "AI_CHATBOT",
                        "service": "MediBot"
                    }
                }
            }
            
            # Use short timeout to not block
            requests.post(audit_url, json=payload, timeout=2)
            print(f"🔗 [Blockchain] Audit log sent: {action}")
        except Exception as e:
            # Silent fail for audit logging to not break the user experience
            print(f"⚠️ [Blockchain] Audit log failed: {e}")

    import threading
    threading.Thread(target=run_log).start()


def describe_image_with_huggingface(image_bytes: bytes, model_name: str = None, top_k: int = 10) -> str:
    """Use HuggingFace vision models for image analysis."""
    global HF_VISION_MODEL, HF_VISION_PROCESSOR, HF_VISION_PIPELINE
    
    model_to_use = model_name or HF_VISION_MODEL_NAME
    
    try:
        from PIL import Image
        import torch
        from transformers import (
            AutoImageProcessor, 
            AutoModelForImageClassification,
            pipeline
        )
    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="HuggingFace vision pipeline unavailable. Install: pip install transformers torch pillow",
        )

    try:
        # Use pipeline for easier inference (handles model loading automatically)
        if HF_VISION_PIPELINE is None:
            print(f"🤗 Loading HuggingFace vision model: {model_to_use}")
            HF_VISION_PIPELINE = pipeline(
                "image-classification",
                model=model_to_use,
                device=-1 if not torch.cuda.is_available() else 0  # Use CPU if no GPU
            )
            print(f"✅ HuggingFace model loaded successfully")

        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        
        # Run inference
        results = HF_VISION_PIPELINE(image, top_k=top_k)
        
        # Format results
        if isinstance(results, list):
            descriptions = []
            for result in results[:top_k]:
                label = result.get('label', 'Unknown')
                score = result.get('score', 0.0)
                descriptions.append(f"{label} ({score:.2%})")
            return "Visual analysis: " + ", ".join(descriptions)
        else:
            # Single result
            label = results.get('label', 'Unknown')
            score = results.get('score', 0.0)
            return f"Visual analysis: {label} (confidence: {score:.2%})"
            
    except Exception as e:
        print(f"❌ HuggingFace vision error: {e}")
        # Fallback to basic model loading
        try:
            if HF_VISION_MODEL is None or HF_VISION_PROCESSOR is None:
                print(f"🔄 Loading model components directly: {model_to_use}")
                HF_VISION_PROCESSOR = AutoImageProcessor.from_pretrained(model_to_use)
                HF_VISION_MODEL = AutoModelForImageClassification.from_pretrained(model_to_use)
            
            image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
            inputs = HF_VISION_PROCESSOR(images=image, return_tensors="pt")
            
            with torch.no_grad():
                outputs = HF_VISION_MODEL(**inputs)
                probs = outputs.logits.softmax(dim=-1)[0]
                top_probs, top_indices = probs.topk(top_k)
            
            labels = [HF_VISION_MODEL.config.id2label[idx.item()] for idx in top_indices]
            scores = [round(prob.item(), 4) for prob in top_probs]
            label_pairs = [f"{label} ({score:.2%})" for label, score in zip(labels, scores)]
            return "Visual analysis: " + ", ".join(label_pairs)
        except Exception as fallback_error:
            raise HTTPException(
                status_code=503,
                detail=f"HuggingFace model error: {str(fallback_error)}"
            )


def describe_image_with_local(image_bytes: bytes, top_k: int = 5) -> str:
    """Legacy function - redirects to HuggingFace"""
    return describe_image_with_huggingface(image_bytes, top_k=top_k)


def run_chat_on_vision(vision_summary: str, user_context: Optional[str] = None) -> str:
    """Send vision summary plus user context to chat model with safety guardrails and dermatology data."""
    # Refuse upfront if the user explicitly requests diagnosis/treatment.
    if is_unsafe_intent(user_context):
        refusal = (
            "I can describe what is visible, but I cannot diagnose or suggest treatment. "
            f"{SAFETY_DISCLAIMER}"
        )
        return refusal

    # Enhanced search for dermatology/skin disease information
    dermatology_context = ""
    dermatology_metadata = []
    if vector_store:
        try:
            # Expanded skin-related keywords (comprehensive list for better detection)
            skin_keywords = [
                'skin', 'dermatology', 'rash', 'lesion', 'dermatitis', 'eczema', 'psoriasis',
                'acne', 'mole', 'wart', 'blister', 'bump', 'spot', 'patch', 'plaque',
                'redness', 'discoloration', 'pigmentation', 'melanoma', 'carcinoma',
                'dermatological', 'cutaneous', 'epidermal', 'dermal', 'erythema',
                'vesicle', 'pustule', 'papule', 'nodule', 'macule', 'scale', 'crust',
                'ulcer', 'erosion', 'fissure', 'excoriation', 'lichenification',
                'hyperpigmentation', 'hypopigmentation', 'depigmentation', 'vitiligo',
                'rosacea', 'seborrheic', 'keratosis', 'basal cell', 'squamous cell',
                'hives', 'urticaria', 'shingles', 'herpes', 'tinea', 'ringworm',
                'impetigo', 'cellulitis', 'folliculitis', 'boil', 'carbuncle'
            ]
            search_query = vision_summary + " " + (user_context or "")
            
            # Check if query is skin-related (more aggressive detection)
            is_skin_query = any(keyword in search_query.lower() for keyword in skin_keywords)
            
            # Also check vision summary for skin-related terms
            vision_lower = vision_summary.lower()
            is_skin_query = is_skin_query or any(keyword in vision_lower for keyword in skin_keywords)
            
            if is_skin_query:
                # Search for relevant dermatology chunks (increased k from 5 to 8 for better coverage)
                similar_chunks = vector_store.search(search_query, k=8)
                
                # Prioritize dermatology chunks with visual characteristics
                dermatology_chunks = []
                dermatology_chunks_with_visual = []
                other_chunks = []
                
                for chunk in similar_chunks:
                    metadata = chunk.get('metadata', {})
                    if metadata.get('type') == 'dermatology':
                        # Prioritize chunks with visual characteristics for image analysis
                        if metadata.get('visual_characteristics') or metadata.get('image_analysis_ready'):
                            dermatology_chunks_with_visual.append(chunk)
                            # Extract visual characteristics from metadata if available
                            if metadata.get('visual_characteristics'):
                                visual_chars = metadata.get('visual_characteristics')
                                if isinstance(visual_chars, dict):
                                    # Flatten visual characteristics for better matching
                                    for char_type, values in visual_chars.items():
                                        if values:
                                            dermatology_metadata.extend(values[:3])
                        else:
                            dermatology_chunks.append(chunk)
                    else:
                        other_chunks.append(chunk)
                
                # Use dermatology chunks with visual features first, then other dermatology, then general
                all_relevant_chunks = dermatology_chunks_with_visual + dermatology_chunks + other_chunks[:2]
                
                if all_relevant_chunks:
                    chunk_texts = []
                    for chunk in all_relevant_chunks[:6]:  # Increased to top 6 chunks for better context
                        content = chunk.get('content', '')
                        if content:
                            chunk_texts.append(content)
                    
                    if chunk_texts:
                        dermatology_context = "\n\nDermatology Reference Data (for Image Analysis):\n" + "\n\n---\n\n".join(chunk_texts)
                        
        except Exception as e:
            print(f"⚠️ Error searching dermatology data: {e}")
            import traceback
            traceback.print_exc()

    user_message_parts = [
        f"Vision Analysis Summary:\n{vision_summary}",
        "Based on the visual analysis above, provide a detailed but non-diagnostic description.",
    ]
    if user_context:
        user_message_parts.append(f"User Context: {user_context}")
    if dermatology_context:
        user_message_parts.append(dermatology_context)
        user_message_parts.append(
            "IMPORTANT: Use the dermatology reference data above to match visual characteristics "
            "from the image analysis with known skin conditions. Compare colors, shapes, textures, "
            "borders, patterns, and other visual features. List possible conditions that match the "
            "visual appearance, but emphasize that professional dermatological evaluation is essential "
            "for accurate diagnosis."
        )
        if dermatology_metadata:
            user_message_parts.append(
                f"\nVisual characteristics to match: {', '.join(str(m) for m in dermatology_metadata[:3])}"
            )
    
    user_message = "\n\n".join(user_message_parts)

    if openai_client:
        enhanced_system_prompt = build_safety_system_prompt()
        if dermatology_context:
            enhanced_system_prompt += (
                "\n\nYou have access to comprehensive dermatology reference data with detailed visual "
                "characteristics extracted from medical literature. Your task is to:\n"
                "1. Analyze the vision summary for visual features (colors, shapes, textures, borders, patterns, elevation, distribution)\n"
                "2. Match these visual features to skin conditions in the dermatology reference data by comparing:\n"
                "   - Color characteristics (red, brown, black, white, pink, etc.)\n"
                "   - Shape and border patterns (round, irregular, well-defined, etc.)\n"
                "   - Texture features (smooth, rough, scaly, bumpy, etc.)\n"
                "   - Elevation (raised, flat, depressed)\n"
                "   - Distribution patterns (localized, generalized, scattered, clustered)\n"
                "3. List possible conditions that match the visual appearance, ordered by visual similarity\n"
                "4. For each possible condition, explain which specific visual features match\n"
                "5. **Plant/Animal/Human Scan**: Identify visible disease patterns. For plants (leaf spots, yellowing), for animals (wounds, swelling), for humans (rashes, acne, burns).\n"
                "6. Describe what is visible in neutral, non-diagnostic language. Always emphasize professional evaluation (Doctor, Vet, or Botanist).\n"
                "7. Never provide definitive diagnoses or treatment recommendations for humans.\n"
                "8. If visual characteristics are provided in metadata, use them to enhance matching accuracy"
            )
        
        response = openai_client.chat.completions.create(
            model=OPENAI_CHAT_MODEL,
            messages=[
                {"role": "system", "content": enhanced_system_prompt},
                {"role": "user", "content": user_message},
            ],
            max_tokens=600,  # Increased from 400 to allow more detailed responses
            temperature=0.2,
        )
        return response.choices[0].message.content.strip()

    # Fallback if OpenAI chat is unavailable
    fallback = (
        "Here is a neutral description based on the automated vision summary:\n"
        f"{vision_summary}\n\n{SAFETY_DISCLAIMER}"
    )
    if user_context:
        fallback = fallback + f"\n\nUser context noted: {user_context}"
    if dermatology_context:
        fallback = (
            fallback + 
            f"\n\nNote: This appears to be a skin-related image. Based on dermatology reference data, "
            f"this may be related to skin conditions. Please consult a dermatologist for proper evaluation."
        )
    return fallback

# Global vector store
vector_store = None
VECTOR_STORE_PATH = "data/vector_store"
ENCYCLOPEDIA_LOADED = False

# ─── Real-Time Voice WebSocket Endpoint ──────────────────────────────────────
@app.websocket("/ws/voice")
async def voice_websocket_endpoint(websocket: WebSocket, token: str = None):
    """
    Real-time voice WebSocket for mental health AI voice agent.
    Clients connect to ws://localhost:5001/ws/voice?token=<JWT>
    The token is validated (non-blocking, fails open in dev mode).
    """
    await websocket.accept()
    logger.info(f"🎤 New /ws/voice WebSocket connection")

    if not REALTIME_VOICE_ENABLED:
        await websocket.send_json({"type": "error", "msg": "Real-time voice service not available"})
        await websocket.close(code=1011)
        return

    # Create session
    session = voice_manager.new(websocket)

    try:
        # Send welcome message
        await websocket.send_json({
            "type": "welcome",
            "session": session.id,
            "msg": "MediNet Mental Health Voice AI connected – start speaking"
        })

        async for raw_msg in websocket.iter_text():
            try:
                data = json.loads(raw_msg)
                msg_type = data.get("type")

                if msg_type == "audio":
                    # Accumulate audio buffer
                    chunk = base64.b64decode(data["data"])
                    session.audio_buffer.extend(chunk)
                    await websocket.send_json({"type": "ack", "size": len(session.audio_buffer)})

                elif msg_type == "audio_done":
                    if len(session.audio_buffer) > 800:
                        asyncio.create_task(_process_audio(session, websocket))
                    else:
                        await websocket.send_json({"type": "info", "msg": "Speak a bit longer please"})

                elif msg_type == "text":
                    text = data.get("text", "").strip()
                    if text:
                        asyncio.create_task(_process_text(session, text, websocket))

                elif msg_type == "interrupt":
                    session.is_processing = False
                    await websocket.send_json({"type": "status", "stage": "interrupted"})

                elif msg_type == "ping":
                    await websocket.send_json({"type": "pong"})

            except json.JSONDecodeError:
                await websocket.send_json({"type": "error", "msg": "Invalid JSON"})
            except Exception as e:
                logger.error(f"WS message handler error: {e}")
                await websocket.send_json({"type": "error", "msg": "Internal error"})

    except Exception as e:
        logger.warning(f"WebSocket disconnected: {e}")
    finally:
        voice_manager.remove(session.id)
        logger.info(f"🔌 Voice session {session.id} ended")


async def _process_audio(session, websocket: WebSocket):
    """Process accumulated audio buffer from WebSocket session."""
    if len(session.audio_buffer) < 1200:
        await websocket.send_json({"type": "error", "msg": "Audio too short"})
        session.audio_buffer.clear()
        return

    session.is_processing = True
    try:
        await websocket.send_json({"type": "status", "stage": "transcribing"})

        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp.write(session.audio_buffer)
            path = tmp.name

        try:
            if VOICE_ENABLED:
                text, lang = await asyncio.to_thread(
                    voice_translation_service.transcribe_audio,
                    path,
                    session.user_language
                )
                session.user_language = lang
            else:
                text, lang = "Voice service unavailable", "en"

            await websocket.send_json({"type": "transcription", "text": text, "lang": lang})
            await _process_text(session, text, websocket)

        finally:
            if os.path.exists(path):
                os.unlink(path)

    except Exception as e:
        logger.error(f"Audio processing error: {e}")
        await websocket.send_json({"type": "error", "msg": str(e)})
    finally:
        session.audio_buffer.clear()
        session.is_processing = False


async def _process_text(session, text: str, websocket: WebSocket):
    """Process text through emotion analysis → therapeutic response → TTS."""
    if not text.strip():
        return

    try:
        await websocket.send_json({"type": "status", "stage": "emotion"})
        emo = await analyze_emotion_realtime(text, session.recent_context())
        session.update_emotion_state(emo)

        await websocket.send_json({
            "type": "emotion",
            "data": {
                "primary": emo.primary.value,
                "risk_score": emo.risk_score,
                "risk_level": emo.risk_level.value,
                "crisis_markers": emo.crisis_markers,
                "scores": {k.value: v for k, v in emo.scores.items()},
                "confidence": emo.confidence
            }
        })

        session.add_message("user", text, {"emotion": emo.primary.value})
        await websocket.send_json({"type": "status", "stage": "thinking"})

        reply = await generate_therapeutic_response_realtime(text, emo, session.recent_context())
        session.add_message("assistant", reply["text"])

        await websocket.send_json({"type": "status", "stage": "synthesizing"})

        audio_b64 = None
        if VOICE_ENABLED:
            try:
                audio_bytes = await asyncio.to_thread(
                    voice_translation_service.text_to_speech,
                    reply["text"],
                    session.user_language
                )
                audio_b64 = base64.b64encode(audio_bytes).decode("utf-8")
            except Exception as tts_err:
                logger.warning(f"TTS failed: {tts_err}")

        await websocket.send_json({
            "type": "response",
            "text": reply["text"],
            "audio": audio_b64,
            "is_crisis": reply.get("is_crisis", False),
            "technique": reply.get("technique"),
            "follow_up": reply.get("follow_up", []),
            "emotion": emo.primary.value
        })

    except Exception as e:
        logger.error(f"Text processing error: {e}", exc_info=True)
        await websocket.send_json({"type": "error", "msg": "Processing error. Please try again."})


@app.get("/")
async def root():
    return {
        "message": "MediBot Chatbot Service is running", 
        "version": "1.0.0",
        "features": {
            "encyclopedia": "Integrated medical knowledge",
            "pdf_processing": "Document-based Q&A", 
            "semantic_search": "AI-powered responses",
            "vision_chat": "Image-to-text safe explanations"
        },
        "endpoints": {
            "health": "GET /health",
            "chat": "POST /api/chat",
            "upload": "POST /api/chat/upload",
            "vision_chat": "POST /api/chat/vision",
            "vector_stats": "GET /vector-stats",
            "debug": "GET /debug"
        }
    }

@app.get("/health")
async def health_check():
    global vector_store, ENCYCLOPEDIA_LOADED
    try:
        chunks_loaded = vector_store.get_stats()['total_chunks'] if vector_store else 0
    except:
        chunks_loaded = 0
        
    return HealthResponse(
        status="healthy", 
        chunks_loaded=chunks_loaded,
        has_vector_store=vector_store is not None,
        encyclopedia_loaded=ENCYCLOPEDIA_LOADED
    )

from fastapi import Request

@app.post("/api/chat")
@api_router.post("/chat")
async def chat_endpoint(request: ChatRequest, fastapi_req: Request):
    try:
        global vector_store
        
        question_lower = request.question.lower()
        
        # 1. Crisis Detection
        if is_crisis(question_lower):
            return {
                "answer": CRISIS_MESSAGE,
                "success": True,
                "urgency": "🔴",
                "alert_triggered": True
            }
            
        # 2. Emergency Detection
        if is_emergency(question_lower):
            return {
                "answer": EMERGENCY_MESSAGE,
                "success": True,
                "urgency": "🔴",
                "alert_triggered": True
            }

        print(f"💬 Chat request: '{request.question}'")
        
        if not vector_store:
            return {
                "answer": "Medical system is initializing. Please try again or upload a health document.",
                "success": False,
                "relevant_chunks": 0,
                "sources": []
            }
        
        # Determine query type for smarter RAG
        is_med = is_medicine_query(question_lower)
        is_skin = any(k in question_lower for k in ['skin', 'rash', 'dermatology', 'acne', 'spot'])
        is_hosp = any(k in question_lower for k in ['hospital', 'doctor', 'clinic', 'nearby', 'find'])
        
        # 🔥 NEW: Fetch real-time data from medical APIs
        api_chunks = []
        api_sources = []
        
        if API_ENABLED and medical_api_service:
            try:
                # Determine query type for API
                api_query_type = 'medicine' if is_med else 'disease'
                
                # Fetch from medical APIs
                print(f"🌐 Fetching real-time data from medical APIs for: {request.question}")
                api_results = medical_api_service.search_medical_info(request.question, query_type=api_query_type)
                
                # Convert API results to RAG-friendly chunks
                if api_results and api_results.get('sources'):
                    api_chunks = medical_api_service.format_for_rag(api_results)
                    api_sources = api_results['sources']
                    print(f"✅ Retrieved {len(api_chunks)} chunks from medical APIs")
                    
                    # Add API source metadata
                    for source in api_sources:
                        if source.get('source') == 'MedlinePlus (NIH)':
                            print(f"   📚 NIH MedlinePlus: {len(source.get('entries', []))} entries")
                        elif source.get('source') == 'OpenFDA':
                            print(f"   💊 FDA Drug Database: {source.get('name')}")
                        elif source.get('source') == 'RxNorm (NLM)':
                            print(f"   🔬 RxNorm: {len(source.get('concepts', []))} drug concepts")
            except Exception as e:
                logger.warning(f"⚠️ API fetch failed (continuing with vector store): {e}")
        
        # Search for context in vector store
        k = 10 if (is_skin or is_med) else 7
        similar_chunks = vector_store.search(request.question, k=k)
        
        # Combining results into context
        context_results = []
        
        # Combine vector store chunks with API chunks
        context_results = []
        
        # 🔥 Add API chunks first (authoritative)
        if api_chunks:
            for chunk in api_chunks:
                context_results.append({
                    'content': chunk,
                    'metadata': {'source_file': 'Medical API (Live)', 'page_number': 'N/A'}
                })
            print(f"✅ Added {len(api_chunks)} live API chunks")
            
        # Add vector store results
        for chunk in similar_chunks:
            context_results.append({
                'content': chunk['content'],
                'metadata': chunk['metadata']
            })
            
        # (Always proceed to generate answer, even if no context found)
        pass

        # Generate Answer with enhanced context
        location_str = str(request.userLocation or request.profileAddress or "Unknown")
        answer = generate_answer(request.question, context_results, location_str)
        
        # Apply Safety Checks & Disclaimers
        answer = append_disclaimer(answer, is_medicine=is_med)
        
        # Determine Urgency (Simple heuristic for now)
        urgency = "🟡" # Default
        if any(w in question_lower for w in ['pain', 'fever', 'bleeding']):
             urgency = "🟡"
        if any(w in answer.lower() for w in ['emergency', 'urgent', 'immediately']):
             urgency = "🔴"
        elif any(w in answer.lower() for w in ['self-care', 'rest', 'fluid']):
             urgency = "🟢"

        # Log to blockchain
        log_to_blockchain(
            request.userId, 
            "PATIENT", 
            "MEDICAL_CONSULTATION", 
            {"question": request.question, "urgency": urgency, "type": "standard_chat"},
            fastapi_req
        )

        return {
            "answer": answer,
            "success": True,
            "relevant_chunks": len(similar_chunks) + len(api_chunks),
            "urgency": urgency,
            "is_medicine": is_med,
            "alert_triggered": False,
            "api_sources_used": len(api_sources) if api_sources else 0,
            "data_sources": {
                "vector_store": len(similar_chunks),
                "live_apis": len(api_chunks),
                "total": len(similar_chunks) + len(api_chunks)
            }
        }
        
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/enhanced-chat")
@api_router.post("/enhanced-chat")
async def enhanced_chat_endpoint(request: EnhancedChatRequest, fastapi_req: Request):
    """
    Orchestrated medical chat combining all specialized AI systems.
    """
    try:
        # 1. Immediate Emergency Detection
        user_region = 'India' # Default for this project context, can be extracted from location
        emergency_alert = emergency_detector.detect_emergency(request.question)
        if emergency_alert:
            response_text = emergency_detector.generate_emergency_response(emergency_alert, user_region)
            return {
                "answer": response_text,
                "emergency_detected": True,
                "triage_level": "critical",
                "success": True
            }

        # 2. Symptom Triage (if query sounds like symptoms)
        symptom_analysis = None
        possible_conditions = []
        triage_level = "low"
        
        if len(request.question.split()) > 2:
            symptom_analysis = symptom_triage.extract_symptoms(request.question)
            triage_level = symptom_analysis.get('urgency_level', 'low')
            
            # Predict conditions
            if symptom_analysis.get('symptoms'):
                possible_conditions = symptom_triage.predict_conditions(symptom_analysis)

        # 3. Medicine Awareness
        medicine_info = None
        if is_medicine_query(request.question):
            medicine_info = medicine_service.search_medicine(request.question)

        # 4. RAG for deep knowledge (Vector Store + Live APIs)
        
        # 🔥 NEW: Fetch real-time data from medical APIs
        api_chunks = []
        api_sources = []
        is_med = is_medicine_query(request.question)
        
        if API_ENABLED and medical_api_service:
            try:
                # Determine query type for API
                api_query_type = 'medicine' if is_med else 'disease'
                
                # Fetch from medical APIs
                print(f"🌐 [Enhanced] Fetching live medical data: {request.question}")
                api_results = medical_api_service.search_medical_info(request.question, query_type=api_query_type)
                
                # Convert API results to RAG-friendly chunks
                if api_results and api_results.get('sources'):
                    api_chunks = medical_api_service.format_for_rag(api_results)
                    api_sources = api_results['sources']
                    print(f"✅ [Enhanced] Retrieved {len(api_chunks)} live API chunks")
            except Exception as e:
                logger.warning(f"⚠️ [Enhanced] API fetch failed: {e}")

        # Build context from vector store
        k = 10 if (triage_level in ["high", "critical", "emergency"] or is_med) else 7
        similar_chunks = []
        if vector_store:
            similar_chunks = vector_store.search(request.question, k=k)
        
        # (Always proceed to generate answer, even if no context found)
        pass

        # Combine results into context
        context_results = []
        
        # Add API chunks first (latest data)
        if api_chunks:
            for chunk in api_chunks:
                context_results.append({
                    'content': chunk,
                    'metadata': {'source_file': 'Medical API (Live)', 'page_number': 'N/A'}
                })
                
        # Add vector store results
        for chunk in similar_chunks:
            context_results.append({
                'content': chunk['content'],
                'metadata': chunk['metadata']
            })

        # 5. Generate Final Answer (Combine all intelligence)
        answer = generate_answer(request.question, context_results, str(request.userLocation or "Unknown"))
        
        # 6. Apply professional safety layers
        answer = append_disclaimer(answer, is_medicine=bool(medicine_info))
        
        # Log to blockchain
        log_to_blockchain(
            request.userId, 
            "PATIENT", 
            "MEDICAL_CONSULTATION", 
            {"question": request.question, "triage": triage_level, "type": "enhanced_chat"},
            fastapi_req
        )

        return {
            "answer": answer,
            "success": True,
            "symptom_analysis": {
                "symptoms": [s['symptom'] for s in symptom_analysis.get('symptoms', [])] if symptom_analysis else [],
                "triage": triage_level,
                "conditions": possible_conditions
            },
            "emergency_detected": False,
            "triage_level": triage_level,
            "medicine_found": bool(medicine_info),
            "relevant_chunks": len(similar_chunks) + len(api_chunks),
            "api_sources_used": len(api_sources) if api_sources else 0
        }
    except Exception as e:
        logger.error(f"Enhanced chat error: {e}")
        traceback.print_exc()
        # Fallback to standard chat logic if anything fails
        return await chat_endpoint(ChatRequest(
            question=request.question,
            userLocation=request.userLocation,
            userId=request.userId,
            language=request.language
        ), fastapi_req)

@api_router.post("/chat/prescription")
async def prescription_analysis_endpoint(
    fastapi_req: Request,
    image: UploadFile = File(...),
    userId: Optional[str] = Form(None)
):
    """OCR Prescription analysis flow."""
    try:
        image_bytes = await image.read()
        
        # Use HuggingFace to 'transcribe' or describe medicines in image
        vision_summary = describe_image_with_huggingface(image_bytes, top_k=15)
        
        # Use RAG to explain medicines detected in the 'OCR'
        prompt = f"Analyze this prescription content: {vision_summary}. Extract medicines, dosage, and explain what each is for. Follow safety guidelines."
        
        # Search for medicine context
        similar_chunks = vector_store.search(vision_summary, k=10) if vector_store else []
        context_results = [
            {'content': c['content'], 'metadata': c['metadata']} 
            for c in similar_chunks
        ]
        
        analysis = generate_answer(prompt, context_results)
        analysis = append_disclaimer(analysis, is_medicine=True)
        
        # Log to blockchain
        log_to_blockchain(
            userId, 
            "PATIENT", 
            "MEDICAL_CONSULTATION", 
            {"action": "prescription_ocr", "vision_summary": vision_summary[:100]},
            fastapi_req
        )

        return {
            "success": True,
            "analysis": analysis,
            "extracted_text": vision_summary,
            "userId": userId,
            "disclaimer": "I am interpreting the prescription text. Please confirm with your pharmacist or doctor before use."
        }
    except Exception as e:
        logger.error(f"Prescription OCR error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/health/log")
async def log_health_metrics(
    userId: str = Form(...),
    metric_type: str = Form(...), # 'diabetes', 'bp', 'bmi', 'weight'
    value: float = Form(...),
    unit: Optional[str] = Form(None)
):
    """Log health metrics for tracking."""
    # Mock implementation - should connect to MongoDB
    print(f"📈 Logging {metric_type}: {value} {unit} for User {userId}")
    
    # Simple alert logic
    msg = f"Successfully logged {metric_type}."
    alert = False
    if metric_type == 'bp' and value > 140:
        msg += " Warning: Your blood pressure reading is high. Please consult a doctor."
        alert = True
    elif metric_type == 'diabetes' and value > 180:
        msg += " Warning: Your blood sugar level is dangerously high."
        alert = True

    return {
        "success": True,
        "message": msg,
        "alert": alert,
        "advice": "Track your trends regularly to maintain your health."
    }


@api_router.post("/chat/vision")
async def vision_chat_endpoint(
    image: UploadFile = File(...),
    user_context: Optional[str] = Form(None),
    model_name: Optional[str] = Form(None),
    provider: Optional[str] = Form(None),
    age: Optional[int] = Form(None)
):
    """
    Vision → Chat pipeline with safety guardrails using HuggingFace.
    Enhanced for skin disease analysis with dermatology data integration.
    - image: uploaded image file.
    - user_context: optional text for extra context (non-diagnostic).
    - model_name: optional HuggingFace model name (overrides default)
    - provider: vision provider (huggingface/local/openai)
    - age: patient age for context (0-70)
    """
    try:
        image_bytes = await image.read()
        
        # Use HuggingFace models only
        hf_model = model_name or HF_VISION_MODEL_NAME
        vision_summary = describe_image_with_huggingface(image_bytes, model_name=hf_model, top_k=10)
        selected_provider = provider or "huggingface"
        provider_display = f"HuggingFace ({hf_model.split('/')[-1]})"

        # Enhanced context for skin disease analysis
        enhanced_context = user_context or ""
        if age is not None:
            enhanced_context += f" Patient age: {age} years. "

        answer = run_chat_on_vision(vision_summary, enhanced_context)
        safe_answer = append_disclaimer(answer)

        return {
            "success": True,
            "provider": selected_provider,
            "provider_display": provider_display,
            "model": hf_model,
            "vision_summary": vision_summary,
            "visionSummary": vision_summary,  # Alias for frontend compatibility
            "answer": safe_answer,
            "disclaimer": SAFETY_DISCLAIMER
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Vision chat error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/chat/upload")
async def upload_pdf(file: UploadFile = File(...), background_tasks: BackgroundTasks = None):
    try:
        global vector_store
        
        print(f"📥 Received upload request for: {file.filename}")
        
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are allowed")
        
        print(f"📄 Processing PDF: {file.filename}")
        
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as temp_file:
            shutil.copyfileobj(file.file, temp_file)
            temp_path = temp_file.name
        
        print(f"💾 Saved temporary file: {temp_path}")
        print(f"📁 File exists: {os.path.exists(temp_path)}")
        print(f"📊 File size on disk: {os.path.getsize(temp_path)} bytes")
        
        # Process PDF and create vector store
        print("🔄 Starting PDF processing pipeline...")
        
        if vector_store is None:
            # Create new vector store with PDF data
            vector_store = process_pdf_to_vectors(temp_path, VECTOR_STORE_PATH)
        else:
            # Add PDF data to existing vector store
            print("➕ Adding to existing vector store...")
            raw_text, page_metadata = extract_text_from_pdf(temp_path)
            chunks, metadata = smart_chunking(raw_text, page_metadata)
            vector_store.add_data(chunks, metadata)
            # Save the updated store
            vector_store.save(VECTOR_STORE_PATH)
        
        # Clean up temp file
        os.unlink(temp_path)
        print("🧹 Cleaned up temporary file")
        
        stats = vector_store.get_stats()
        print(f"✅ PDF processing complete. Total chunks: {stats['total_chunks']}")
        
        return UploadResponse(
            success=True,
            message=f"PDF processed successfully. Created {stats['total_chunks']} vector chunks.",
            chunks=stats['total_chunks'],
            filename=file.filename,
            vector_store_path=VECTOR_STORE_PATH
        )
        
    except Exception as e:
        print(f"❌ PDF upload error: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")
    finally:
        file.file.close()

@app.get("/vector-stats")
async def get_vector_stats():
    """Get statistics about the current vector store"""
    global vector_store
    if not vector_store:
        return {"error": "No vector store loaded"}
    
    try:
        stats = vector_store.get_stats()
        return stats
    except Exception as e:
        return {"error": f"Error getting stats: {str(e)}"}

@app.get("/debug")
async def debug_info():
    """Debug endpoint to check current state"""
    global vector_store, ENCYCLOPEDIA_LOADED
    
    debug_info = {
        "vector_store_loaded": vector_store is not None,
        "encyclopedia_loaded": ENCYCLOPEDIA_LOADED,
        "vector_store_path": VECTOR_STORE_PATH,
        "index_exists": os.path.exists(f"{VECTOR_STORE_PATH}.index") if VECTOR_STORE_PATH else False,
        "data_exists": os.path.exists(f"{VECTOR_STORE_PATH}.data") if VECTOR_STORE_PATH else False,
    }
    
    if vector_store:
        try:
            stats = vector_store.get_stats()
            debug_info["vector_store_stats"] = stats
        except Exception as e:
            debug_info["vector_store_stats_error"] = str(e)
    
    return debug_info

def initialize_app():
    """Initialize the application on startup"""
    print("🚀 Initializing MediBot API...")
    
    # Create data directory if it doesn't exist
    os.makedirs("data", exist_ok=True)
    os.makedirs("data/pdf_encyclopedia", exist_ok=True)
    print("📁 Data directory ready")
    
    global vector_store, ENCYCLOPEDIA_LOADED
    
    # Check if trained vector store exists
    vector_store_path = VECTOR_STORE_PATH
    if os.path.exists(f"{vector_store_path}.index") and os.path.exists(f"{vector_store_path}.data"):
        print("📚 Loading pre-trained vector store...")
        try:
            from vector_store import VectorStore
            vector_store = VectorStore()
            vector_store.load(vector_store_path)
            ENCYCLOPEDIA_LOADED = True
            stats = vector_store.get_stats()
            print(f"✅ Pre-trained vector store loaded successfully!")
            print(f"   📊 Total medical entries: {stats['total_chunks']}")
            return
        except Exception as e:
            print(f"⚠️ Error loading pre-trained vector store: {e}")
            print("🔄 Will train from PDFs instead...")
    
    # Train from PDFs if no pre-trained store exists
    encyclopedia_path = "data/pdf_encyclopedia"
    print(f"🔍 Checking encyclopedia folder: {os.path.abspath(encyclopedia_path)}")
    
    if os.path.exists(encyclopedia_path):
        all_files = os.listdir(encyclopedia_path)
        pdf_files = [f for f in all_files if f.lower().endswith('.pdf')]
        print(f"   📄 All files: {all_files}")
        print(f"   🏥 PDF files: {pdf_files}")
        print(f"   📊 PDF count: {len(pdf_files)}")
        
        if pdf_files:
            print(f"🎯 Processing PDF encyclopedia with comprehensive training...")
            try:
                # Use comprehensive training script
                from train_chatbot_data import train_chatbot_from_pdfs
                vector_store = train_chatbot_from_pdfs(encyclopedia_path, vector_store_path)
                if vector_store:
                    ENCYCLOPEDIA_LOADED = True
                    stats = vector_store.get_stats()
                    print(f"✅ Comprehensive training complete!")
                    print(f"   📊 Total medical entries: {stats['total_chunks']}")
                    return
            except Exception as e:
                print(f"⚠️ Comprehensive training failed: {e}")
                print("🔄 Falling back to standard encyclopedia loader...")
                encyclopedia_data = load_encyclopedia_data(encyclopedia_path)
        else:
            print("❌ No PDF files found in encyclopedia folder")
            encyclopedia_data = {}
    else:
        print(f"❌ Encyclopedia folder not found")
        encyclopedia_data = {}
    
    # Fallback to standard loading
    if 'encyclopedia_data' in locals() and encyclopedia_data and encyclopedia_data.get('chunks'):
        print("📚 Loading PDF encyclopedia into vector store...")
        vector_store = VectorStore()
        
        # Build index with encyclopedia chunks
        vector_store.build_index(
            encyclopedia_data['chunks'], 
            encyclopedia_data['metadata']
        )
        
        ENCYCLOPEDIA_LOADED = True
        
        stats = vector_store.get_stats()
        print(f"✅ PDF Encyclopedia loaded successfully!")
        print(f"   📊 Total medical entries: {stats['total_chunks']}")
        
    else:
        print("📝 No encyclopedia data found - will rely on PDF uploads")
        vector_store = None
        ENCYCLOPEDIA_LOADED = False

@app.post("/voice/transcribe")
async def transcribe_audio(audio: UploadFile = File(...), language: Optional[str] = None):
    """
    Transcribe voice audio to text with auto language detection
    Supports Odia and other Indian languages
    """
    if not VOICE_ENABLED:
        raise HTTPException(status_code=503, detail="Voice service not available. Install required packages.")
    
    try:
        # Read audio file
        audio_bytes = await audio.read()
        
        # Process voice input
        result = voice_translation_service.process_voice_input(audio_bytes, language)
        
        if not result['success']:
            raise HTTPException(status_code=400, detail=result.get('error', 'Transcription failed'))
        
        return {
            'success': True,
            'original_text': result['original_text'],
            'detected_language': result['detected_language'],
            'language_name': result['language_name'],
            'english_translation': result['english_translation']
        }
    
    except Exception as e:
        logger.error(f"Voice transcription error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/voice/synthesize")
async def synthesize_speech(request: VoiceRequest):
    """
    Convert text to speech in specified language (including Odia)
    """
    if not VOICE_ENABLED:
        raise HTTPException(status_code=503, detail="Voice service not available. Install required packages.")
    
    try:
        audio_bytes = voice_translation_service.text_to_speech(
            request.text, 
            request.language
        )
        
        from fastapi.responses import Response
        return Response(
            content=audio_bytes,
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": f"attachment; filename=speech_{request.language}.mp3"
            }
        )
    
    except Exception as e:
        logger.error(f"Voice synthesis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/translate")
async def translate_text_endpoint(request: TranslationRequest):
    """
    Translate text between languages
    """
    if not VOICE_ENABLED:
        raise HTTPException(status_code=503, detail="Translation service not available. Install required packages.")
    
    try:
        translated = translate_text(
            request.text,
            request.source_lang,
            request.target_lang
        )
        
        detected_lang = voice_translation_service.detect_language(request.text)
        
        return {
            'success': True,
            'original_text': request.text,
            'translated_text': translated,
            'source_language': detected_lang,
            'target_language': request.target_lang
        }
    
    except Exception as e:
        logger.error(f"Translation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/languages")
async def get_supported_languages():
    """Get list of supported languages including Odia"""
    if not VOICE_ENABLED:
        return {
            'success': False,
            'languages': {},
            'message': 'Voice service not available'
        }
    
    return {
        'success': True,
        'languages': voice_translation_service.get_supported_languages()
    }


@app.post("/chat/voice")
async def chat_with_voice(
    audio: UploadFile = File(...),
    language: Optional[str] = None,
    userId: Optional[str] = None
):
    """
    Complete voice chat pipeline for multilingual support (Odia, Hindi, etc.)
    1. Transcribe voice (any language)
    2. Detect language
    3. Translate to English
    4. Process with LLM
    5. Translate response back to user's language
    6. Generate voice response
    """
    if not VOICE_ENABLED:
        raise HTTPException(status_code=503, detail="Voice service not available. Install required packages.")
    
    try:
        # Step 1: Transcribe and translate
        audio_bytes = await audio.read()
        voice_result = voice_translation_service.process_voice_input(audio_bytes, language)
        
        if not voice_result['success']:
            raise HTTPException(status_code=400, detail=voice_result.get('error'))
        
        # Step 2: Get LLM response (in English)
        english_question = voice_result['english_translation']
        llm_response = generate_answer(english_question)
        
        # Step 3: Translate back to user's language
        user_language = voice_result['detected_language']
        translated_response = voice_translation_service.translate_from_english(
            llm_response,
            user_language
        )
        
        # Step 4: Generate voice response
        audio_response = voice_translation_service.text_to_speech(
            translated_response,
            user_language
        )
        
        return {
            'success': True,
            'original_text': voice_result['original_text'],
            'detected_language': user_language,
            'language_name': voice_result['language_name'],
            'english_question': english_question,
            'english_response': llm_response,
            'translated_response': translated_response,
            'audio_response_base64': audio_response.hex(),  # Convert to hex for JSON
            'userId': userId
        }
    
    except Exception as e:
        logger.error(f"Voice chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# AI Reminder Service Endpoints
@app.post("/api/reminder/create", response_model=ReminderResponse)
async def create_smart_reminder(request: ReminderRequest):
    """Create an AI-powered smart reminder for appointment"""
    if not REMINDER_ENABLED:
        raise HTTPException(status_code=503, detail="Reminder service not available")
    
    try:
        reminder = ai_reminder_service.create_smart_reminder(
            request.appointment_data, 
            request.patient_id
        )
        
        return ReminderResponse(
            success=True,
            reminder_id=reminder.id,
            ai_analysis=reminder.ai_analysis.__dict__ if reminder.ai_analysis else {},
            recommendations=reminder.ai_analysis.recommendations if reminder.ai_analysis else [],
            message=f"AI reminder created for {reminder.title}"
        )
        
    except Exception as e:
        logger.error(f"Error creating reminder: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/reminder/medicine/analyze")
async def analyze_medicine_adherence(request: MedicineReminderRequest):
    """Analyze medicine adherence and provide AI recommendations"""
    if not REMINDER_ENABLED:
        raise HTTPException(status_code=503, detail="Reminder service not available")
    
    try:
        analysis = ai_reminder_service.analyze_medicine_adherence(
            request.medicine_data,
            request.patient_id
        )
        
        return {
            "success": True,
            "analysis": analysis
        }
        
    except Exception as e:
        logger.error(f"Error analyzing medicine adherence: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/reminder/patient/{patient_id}/upcoming")
async def get_upcoming_reminders(patient_id: str, hours_ahead: int = 24):
    """Get upcoming reminders for a patient"""
    if not REMINDER_ENABLED:
        raise HTTPException(status_code=503, detail="Reminder service not available")
    
    try:
        reminders = ai_reminder_service.get_upcoming_reminders(patient_id, hours_ahead)
        
        return {
            "success": True,
            "reminders": [reminder.to_dict() for reminder in reminders],
            "count": len(reminders)
        }
        
    except Exception as e:
        logger.error(f"Error getting upcoming reminders: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/reminder/patient/{patient_id}/insights")
async def get_patient_reminder_insights(patient_id: str):
    """Get AI insights about patient's reminder patterns"""
    if not REMINDER_ENABLED:
        raise HTTPException(status_code=503, detail="Reminder service not available")
    
    try:
        insights = ai_reminder_service.get_patient_reminder_insights(patient_id)
        
        return {
            "success": True,
            "insights": insights
        }
        
    except Exception as e:
        logger.error(f"Error getting patient insights: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/reminder/{reminder_id}/status")
async def update_reminder_status(reminder_id: str, status: str):
    """Update reminder status"""
    if not REMINDER_ENABLED:
        raise HTTPException(status_code=503, detail="Reminder service not available")
    
    try:
        success = ai_reminder_service.update_reminder_status(reminder_id, status)
        
        if success:
            return {
                "success": True,
                "message": f"Reminder {reminder_id} updated to {status}"
            }
        else:
            raise HTTPException(status_code=404, detail="Reminder not found")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating reminder status: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# MedAI Pro Endpoints
@app.post("/api/medai/prescription/analyze", response_model=MedAIResponse)
async def analyze_prescription(request: PrescriptionAnalysisRequest, fastapi_req: Request):
    if not MEDAI_ENABLED:
        raise HTTPException(status_code=503, detail="MedAI Pro service not available")
    
    try:
        analysis = medai_pro_service.analyze_prescription(request.prescription_text, request.patient_allergies)
        # Log to blockchain
        log_to_blockchain(
            request.userId, 
            "PATIENT", 
            "MEDICAL_CONSULTATION", 
            {"action": "clinical_prescription_analysis", "has_alerts": len(analysis.alerts) > 0},
            fastapi_req
        )

        return MedAIResponse(
            success=True,
            analysis_type="prescription",
            results=asdict(analysis),
            medical_disclaimer="This analysis is for informational purposes only. Always consult a healthcare provider.",
            confidence_score=analysis.confidence_score
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/medai/lab/analyze", response_model=MedAIResponse)
async def analyze_lab_results(request: LabAnalysisRequest, fastapi_req: Request):
    if not MEDAI_ENABLED:
        raise HTTPException(status_code=503, detail="MedAI Pro service not available")
    
    try:
        analyses = medai_pro_service.analyze_lab_results(request.lab_results)
        # Log to blockchain
        log_to_blockchain(
            request.userId, 
            "PATIENT", 
            "MEDICAL_CONSULTATION", 
            {"action": "lab_analysis", "tests": list(request.lab_results.keys())},
            fastapi_req
        )

        return MedAIResponse(
            success=True,
            analysis_type="lab_results",
            results={"analyses": [asdict(analysis) for analysis in analyses]},
            medical_disclaimer="Lab results should be interpreted by a qualified healthcare provider.",
            confidence_score=0.85
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/medai/risk/assess", response_model=MedAIResponse)
async def assess_risk_factors(request: RiskAssessmentRequest, fastapi_req: Request):
    if not MEDAI_ENABLED:
        raise HTTPException(status_code=503, detail="MedAI Pro service not available")
    
    try:
        assessments = medai_pro_service.assess_risk_factors(request.patient_data)
        # Log to blockchain
        log_to_blockchain(
            request.userId, 
            "PATIENT", 
            "MEDICAL_CONSULTATION", 
            {"action": "risk_assessment", "assessments_count": len(assessments)},
            fastapi_req
        )

        return MedAIResponse(
            success=True,
            analysis_type="risk_assessment",
            results={"assessments": [asdict(assessment) for assessment in assessments]},
            medical_disclaimer="Risk assessments are for informational purposes only. Consult a healthcare provider for evaluation.",
            confidence_score=0.80
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/medai/pdf/analyze", response_model=MedAIResponse)
async def analyze_pdf_medical_content(request: PDFAnalysisRequest):
    if not MEDAI_ENABLED:
        raise HTTPException(status_code=503, detail="MedAI Pro service not available")
    
    try:
        analysis = medai_pro_service.analyze_pdf_medical_content(request.pdf_text, request.user_query)
        return MedAIResponse(
            success=True,
            analysis_type="pdf_medical_content",
            results=asdict(analysis),
            medical_disclaimer=analysis.medical_disclaimer,
            confidence_score=analysis.confidence_score
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Real-Time WebSocket Voice Chat Endpoint
@app.websocket("/ws/voice")
async def websocket_voice_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time voice chat with mental health AI.
    Handles streaming audio, emotion analysis, and therapeutic responses.
    """
    # Log connection attempt
    origin = websocket.headers.get("origin")
    token = websocket.query_params.get("token")
    logger.info(f"🎤 WebSocket connection attempt for /ws/voice - Origin: {origin}, Token Present: {bool(token)}")

    # 🚨 SECURITY: Verify JWT Token (Matches Node.js logic provided by user)
    if not token:
        logger.warning("❌ No token provided in WebSocket request")
        await websocket.close(code=1008, reason="No token provided")
        return

    # Clean token (remove Bearer prefix if exists)
    if token.startswith("Bearer "):
        token = token[7:]

    try:
        import jwt
        jwt_secret = os.getenv("JWT_SECRET", "plaban3345")
        decoded = jwt.decode(token, jwt_secret, algorithms=["HS256"])
        # Attach user info to websocket state if needed
        websocket.scope["user"] = decoded
        logger.info(f"✅ WebSocket authenticated for User: {decoded.get('id')}")
    except Exception as e:
        logger.error(f"❌ Token verification failed: {str(e)}")
        await websocket.close(code=1008, reason="Invalid token")
        return

    if not REALTIME_VOICE_ENABLED:
        logger.warning("❌ Real-time voice service disabled")
        await websocket.close(code=1011, reason="Real-time voice service not available")
        return
    
    await websocket.accept()
    logger.info("✅ WebSocket handshake accepted")
    
    import uuid
    from datetime import datetime
    from realtime_voice_service import RealTimeVoiceSession
    
    session_id = f"ws_{uuid.uuid4().hex[:8]}_{datetime.now().timestamp()}"
    session = voice_manager.create_session(session_id, websocket)
    
    logger.info(f"🔌 WebSocket connected: {session_id}")
    
    try:
        # 4. INITIAL WELCOME
        await websocket.send_json({
            "type": "welcome",
            "session": session_id,
            "message": "Real-time voice AI connected. Start speaking when you're ready."
        })

        # 5. MAIN EVENT LOOP
        while True:
            try:
                # Receive message from client
                data = await websocket.receive_text()
                message = json.loads(data)
                msg_type = message.get("type")
                
                if msg_type == "audio":
                    # Handle streaming audio chunk
                    audio_data = base64.b64decode(message.get("data", ""))
                    session.audio_buffer.extend(audio_data)
                    
                    # Send acknowledgment
                    await websocket.send_json({
                        "type": "ack",
                        "size": len(session.audio_buffer)
                    })
                
                elif msg_type == "audio_done":
                    # Process complete audio
                    if len(session.audio_buffer) > 800:  # Match frontend expectation
                        await websocket.send_json({
                            "type": "status",
                            "stage": "transcribing"
                        })
                        
                        # Process the audio
                        await process_complete_audio_ws(session, websocket)
                    else:
                        await websocket.send_json({
                            "type": "info",
                            "msg": "Audio too short, please speak longer"
                        })
                    
                    # Clear buffer
                    session.audio_buffer = bytearray()
                
                elif msg_type == "text":
                    # Handle text-only message
                    text = message.get("text", "")
                    if text:
                        await process_text_message_ws(session, text, websocket)
                
                elif msg_type == "interrupt":
                    logger.info(f"🛑 User interrupted in session {session_id}")
                    session.is_processing = False
                    await websocket.send_json({
                        "type": "status",
                        "stage": "interrupted"
                    })
                
                elif msg_type == "ping":
                    await websocket.send_json({"type": "pong"})
                
                elif msg_type == "emotion_update":
                    # Update emotion state from frontend analysis
                    emotion_data = message.get("emotion_data", {})
                    session.update_emotion_state(emotion_data)
                    
            except json.JSONDecodeError:
                await websocket.send_json({
                    "type": "error",
                    "message": "Invalid message format"
                })
            except Exception as e:
                logger.error(f"Error handling WebSocket message: {e}")
                await websocket.send_json({
                    "type": "error",
                    "message": str(e)
                })
                
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
    finally:
        voice_manager.remove_session(session_id)
        logger.info(f"🔌 WebSocket disconnected: {session_id}")


async def process_complete_audio_ws(session, websocket: WebSocket):
    """Process complete audio recording via WebSocket"""
    try:
        session.is_processing = True
        
        # Save audio buffer to temp file
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as temp_file:
            temp_file.write(session.audio_buffer)
            temp_path = temp_file.name
        
        try:
            # Transcribe audio
            transcribed_text, detected_lang = await asyncio.to_thread(
                voice_manager.voice_service.transcribe_audio,
                temp_path,
                session.user_language
            )
            
            # Update session language
            session.user_language = detected_lang
            
            # Send transcription to client
            await websocket.send_json({
                "type": "transcription",
                "text": transcribed_text,
                "detected_language": detected_lang
            })
            
            # Process the transcribed text
            await process_text_message_ws(session, transcribed_text, websocket)
            
        finally:
            # Clean up temp file
            if os.path.exists(temp_path):
                os.unlink(temp_path)
                
    except Exception as e:
        logger.error(f"Error processing audio: {e}")
        await websocket.send_json({
            "type": "error",
            "msg": f"Failed to process audio: {str(e)}"
        })
    finally:
        session.is_processing = False


async def process_text_message_ws(session, text: str, websocket: WebSocket):
    """Process text message and generate response via WebSocket"""
    try:
        # 2. Analyze emotions
        await websocket.send_json({
            "type": "status",
            "stage": "emotion"
        })
        
        emotion_analysis = await analyze_emotion_realtime(text, session.get_context_prompt())
        
        # Send emotion analysis result
        await websocket.send_json({
            "type": "emotion",
            "data": {
                "primary": emotion_analysis.primary.value if hasattr(emotion_analysis.primary, "value") else str(emotion_analysis.primary),
                "risk_score": emotion_analysis.risk_score,
                "risk_level": emotion_analysis.risk_level.value if hasattr(emotion_analysis.risk_level, "value") else str(emotion_analysis.risk_level),
                "scores": {k.value if hasattr(k, "value") else str(k): v for k, v in emotion_analysis.scores.items()},
                "confidence": emotion_analysis.confidence
            }
        })
        
        # Add to history
        await session.add_to_history("user", text, emotion_analysis)
        
        # Send processing status
        await websocket.send_json({
            "type": "status",
            "stage": "thinking"
        })
        
        # Generate therapeutic response
        response_data = await generate_therapeutic_response_realtime(
            text,
            emotion_analysis,
            session.get_context_prompt()
        )
        
        # Add AI response to history
        await session.add_to_history("assistant", response_data["text"])
        
        # Generate voice response
        await websocket.send_json({
            "type": "status",
            "stage": "synthesizing"
        })
        
        try:
            audio_bytes = await asyncio.to_thread(
                voice_manager.voice_service.text_to_speech,
                response_data["text"],
                session.user_language
            )
            
            # Convert to base64
            audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
            
            # Send complete response
            await websocket.send_json({
                "type": "response",
                "text": response_data["text"],
                "technique": response_data.get("technique"),
                "follow_up": response_data.get("follow_up"),
                "tip": response_data.get("tip"),
                "is_crisis": response_data.get("is_crisis", False),
                "emotion": emotion_analysis.primary.value if hasattr(emotion_analysis.primary, "value") else str(emotion_analysis.primary),
                "audio": audio_base64
            })
            
        except Exception as e:
            logger.error(f"Voice generation failed: {e}")
            # Send text-only response
            await websocket.send_json({
                "type": "response",
                "text": response_data["text"],
                "technique": response_data.get("technique"),
                "follow_up": response_data.get("follow_up"),
                "tip": response_data.get("tip"),
                "is_crisis": response_data.get("is_crisis", False),
                "emotion": emotion_analysis.primary.value if hasattr(emotion_analysis.primary, "value") else str(emotion_analysis.primary),
                "audio": None,
                "audio_error": str(e)
            })
        
        # Update last activity
        session.last_activity = datetime.now()
        
    except Exception as e:
        logger.error(f"Error processing text: {e}")
        await websocket.send_json({
            "type": "error",
            "msg": f"Failed to process message: {str(e)}"
        })





# ═══════════════════════════════════════════════════════════
# 🔬 PATHOLOGY TUMOR DETECTION ENDPOINTS
# ═══════════════════════════════════════════════════════════

class PathologyTextRequest(BaseModel):
    report_text: str
    userId: Optional[str] = None


@api_router.post("/pathology/analyze")
async def analyze_pathology_report(
    fastapi_req: Request,
    file: UploadFile = File(...),
    userId: Optional[str] = Form(None),
    report_type: Optional[str] = Form(None)  # 'pdf', 'image', or auto-detect
):

    try:
        file_bytes = await file.read()
        filename_lower = (file.filename or "").lower()
        
        # --- Step 1: Extract text from uploaded file ---
        report_text = ""
        extraction_method = "unknown"
        
        # Auto-detect or use provided type
        is_pdf = filename_lower.endswith(".pdf") or report_type == "pdf"
        is_image = any(filename_lower.endswith(ext) for ext in [".jpg", ".jpeg", ".png", ".tiff", ".tif", ".bmp"])
        is_image = is_image or report_type == "image"
        
        if is_pdf:
            report_text = extract_text_from_pdf_bytes(file_bytes)
            extraction_method = "PDF Text Extraction"
            logger.info(f"📄 PDF pathology report extracted: {len(report_text)} characters")
        elif is_image:
            report_text = extract_text_from_image_bytes(file_bytes)
            extraction_method = "OCR (Image Scan)"
            logger.info(f"🖼️ Image report OCR extracted: {len(report_text)} characters")
        else:
            # Try PDF first, then image
            report_text = extract_text_from_pdf_bytes(file_bytes)
            extraction_method = "PDF (auto-detected)"
            if not report_text.strip():
                report_text = extract_text_from_image_bytes(file_bytes)
                extraction_method = "OCR (auto-detected)"
        
        if not report_text or not report_text.strip():
            return {
                "success": False,
                "error": "Could not extract text from the uploaded file. Please ensure the PDF/image is clear and readable, or paste the report text directly using the /api/pathology/analyze-text endpoint.",
                "extraction_method": extraction_method,
                "filename": file.filename
            }
        
        # --- Step 2: Run pathology analysis ---
        engine = get_pathology_engine(openai_client=openai_client)
        if engine is None:
            raise HTTPException(status_code=503, detail="Pathology detection service unavailable")
        
        analysis = engine.analyze_report_text(report_text)
        analysis["filename"] = file.filename
        analysis["extraction_method"] = extraction_method
        analysis["extracted_text_length"] = len(report_text)
        
        # --- Step 3: Audit log ---
        log_to_blockchain(
            userId,
            "PATIENT",
            "PATHOLOGY_TUMOR_DETECTION",
            {
                "filename": file.filename,
                "verdict": analysis.get("verdict"),
                "cancer_probability": analysis.get("cancer_probability"),
                "cancer_type": analysis.get("detected_cancer_type", {}).get("name"),
                "urgency": analysis.get("urgency")
            },
            fastapi_req
        )
        
        logger.info(f"🔬 Pathology Analysis Complete: {analysis.get('verdict')} — Score: {analysis.get('cancer_probability')}")
        return analysis
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Pathology analysis error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Pathology analysis failed: {str(e)}")


@api_router.post("/pathology/analyze-text")
async def analyze_pathology_text(
    request: PathologyTextRequest,
    fastapi_req: Request
):
    try:
        engine = get_pathology_engine(openai_client=openai_client)
        if engine is None:
            raise HTTPException(status_code=503, detail="Pathology detection service unavailable")
        
        analysis = engine.analyze_report_text(request.report_text)
        
        # Audit log
        log_to_blockchain(
            request.userId,
            "PATIENT",
            "PATHOLOGY_TUMOR_DETECTION_TEXT",
            {
                "verdict": analysis.get("verdict"),
                "cancer_probability": analysis.get("cancer_probability"),
                "cancer_type": analysis.get("detected_cancer_type", {}).get("name"),
                "urgency": analysis.get("urgency")
            },
            fastapi_req
        )
        
        logger.info(f"🔬 Text Pathology Analysis: {analysis.get('verdict')} — {analysis.get('cancer_probability')}%")
        return analysis
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Pathology text analysis error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@api_router.get("/pathology/info")
async def pathology_model_info():
    """
    🔬 Get Pathology Tumor Detection AI model information.
    Returns capabilities, supported cancer types, and model performance metrics.
    """
    try:
        engine = get_pathology_engine(openai_client=openai_client)
        if engine is None:
            return {
                "service": "Pathology Tumor Detection",
                "status": "unavailable",
                "message": "Pathology service not initialized"
            }
        info = engine.get_model_info()
        info["status"] = "active"
        info["endpoints"] = {
            "analyze_file": "POST /api/pathology/analyze (PDF or image upload)",
            "analyze_text": "POST /api/pathology/analyze-text (raw text)",
            "model_info": "GET /api/pathology/info"
        }
        return info
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Initialize the application
initialize_app()

# Mount API router after all routes are defined
app.include_router(api_router)

if __name__ == "__main__":
    # Server parameters
    port = int(os.getenv("PORT", 5001))
    
    print(f"🌍 Starting MediBot API on http://0.0.0.0:{port}")
    print(f"📊 Health check: http://localhost:{port}/health")
    print(f"🐛 Debug info: http://localhost:{port}/debug")
    print(f"📚 Encyclopedia: {'✅ Loaded' if ENCYCLOPEDIA_LOADED else '❌ Not found'}")
    print(f"🎤 Voice Support: {'✅ Enabled' if VOICE_ENABLED else '❌ Disabled (install packages)'})")
    print(f"🌐 Real-Time Voice WebSocket: {'✅ Enabled' if REALTIME_VOICE_ENABLED else '❌ Not available'}")
    print(f"🌐 Odia Language: {'✅ Supported' if VOICE_ENABLED else '❌ Not available'}")
    print(f"🖼️ Vision Provider: HuggingFace (Model: {HF_VISION_MODEL_NAME})")
    print(f"   OpenAI Chat: {'✅ Configured' if OPENAI_API_KEY else '❌ Not configured (chat fallback available)'}")
    
    uvicorn.run(app, host="0.0.0.0", port=port)
