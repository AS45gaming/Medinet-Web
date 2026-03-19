"""
Voice Input/Output and Translation Service with Odia Support
"""
import os
import io
import speech_recognition as sr
from langdetect import detect, DetectorFactory
from deep_translator import GoogleTranslator
from gtts import gTTS
import pyttsx3
import tempfile
import logging
from typing import Tuple, Optional
import wave
import google.generativeai as genai
import ffmpeg

# Set seed for consistent language detection
DetectorFactory.seed = 0

# Try to import pydub for audio conversion
try:
    from pydub import AudioSegment
    PYDUB_AVAILABLE = True
except ImportError:
    PYDUB_AVAILABLE = False

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

if not PYDUB_AVAILABLE:
    logger.warning("pydub not available - audio conversion may be limited")

class VoiceTranslationService:
    """Handles voice recognition, language detection, and translation"""
    
    # Supported languages with their codes
    SUPPORTED_LANGUAGES = {
        'en': 'English',
        'hi': 'Hindi',
        'or': 'Odia (ଓଡ଼ିଆ)',
        'bn': 'Bengali',
        'te': 'Telugu',
        'ta': 'Tamil',
        'mr': 'Marathi',
        'gu': 'Gujarati',
        'kn': 'Kannada',
        'ml': 'Malayalam',
        'pa': 'Punjabi',
        'ur': 'Urdu'
    }
    
    def __init__(self):
        """Initialize voice recognition and TTS engines"""
        self.recognizer = sr.Recognizer()
        
        # Initialize pyttsx3 for offline TTS (fallback)
        try:
            self.tts_engine = pyttsx3.init()
            self.tts_engine.setProperty('rate', 150)  # Speed
            self.tts_engine.setProperty('volume', 0.9)  # Volume
        except Exception as e:
            logger.warning(f"Failed to initialize pyttsx3: {e}")
            self.tts_engine = None
    
    def convert_to_wav(self, audio_file_path: str) -> str:
        """
        Convert audio file to WAV format for SpeechRecognition
        Handles WebM, Ogg, MP3, etc. from browser MediaRecorder
        Using ffmpeg-python for robust production-level conversion.
        """
        wav_path = audio_file_path.rsplit('.', 1)[0] + '_converted.wav'
        
        try:
            logger.info(f"🔄 Converting {audio_file_path} to WAV using ffmpeg-python")
            
            # Use ffmpeg-python for high-quality mono 16k conversion
            stream = ffmpeg.input(audio_file_path)
            stream = ffmpeg.output(stream, wav_path, acodec='pcm_s16le', ac=1, ar='16k')
            ffmpeg.run(stream, overwrite_output=True, capture_stdout=True, capture_stderr=True)
            
            if os.path.exists(wav_path):
                logger.info(f"✅ Audio converted successfully: {wav_path}")
                return wav_path
            else:
                raise Exception("FFmpeg ran but output file was not created.")
                
        except Exception as e:
            logger.error(f"FFmpeg conversion failed: {e}")
            
            # Fallback to pydub if ffmpeg-python failed
            if PYDUB_AVAILABLE:
                try:
                    logger.info("🔄 Falling back to pydub for conversion...")
                    audio = AudioSegment.from_file(audio_file_path)
                    audio.export(wav_path, format='wav', parameters=["-ar", "16000", "-ac", "1"])
                    return wav_path
                except Exception as pydub_err:
                    logger.error(f"Pydub fallback also failed: {pydub_err}")
            
            # Last resort manual repair
            return self._manual_wav_repair(audio_file_path)
            
        except Exception as e:
            logger.error(f"Audio conversion failed: {e}")
            # Final attempt: manual PCM wrapping for RAW streams
            return self._manual_wav_repair(audio_file_path)

    def _manual_wav_repair(self, file_path: str) -> str:
        """Fallback to wrap raw data in a WAV container if headers are missing."""
        try:
            with open(file_path, 'rb') as f:
                data = f.read()
            
            if len(data) < 44: return file_path
            
            repair_path = file_path.rsplit('.', 1)[0] + '_repaired.wav'
            with wave.open(repair_path, 'wb') as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(16000)
                wf.writeframes(data)
            return repair_path
        except:
            return file_path

    def transcribe_audio(self, audio_file_path: str, language: str = None) -> Tuple[str, str]:
        """
        Transcribe audio file using the best available engine:
        1. OpenAI/OpenRouter Cloud (Most Robust - No FFmpeg needed)
        2. Local Whisper (High Privacy)
        3. Google STT (Legacy Fallback - Requires WAV + FFmpeg)
        """
        # Step 1: Try Gemini Cloud Transcription (Primary - as requested by user)
        gemini_api_key = os.getenv("GEMINI_API_KEY")
        if gemini_api_key:
            try:
                logger.info("✨ Using Gemini 1.5 Flash for Google Cloud STT")
                genai.configure(api_key=gemini_api_key)
                model = genai.GenerativeModel('gemini-1.5-flash')
                
                # Gemini can process audio files directly
                with open(audio_file_path, "rb") as f:
                    audio_data = f.read()
                
                audio_part = {
                    "mime_type": "audio/wav" if audio_file_path.endswith(".wav") else "audio/webm",
                    "data": audio_data
                }
                
                prompt = "Transcribe this audio accurately. If you detect multiple languages, transcribe them as they are spoken. Return only the transcription text."
                if language:
                    prompt = f"Transcribe this audio accurately in {language}. Return only the transcription text."
                
                response = model.generate_content([prompt, audio_part])
                
                if response and response.text:
                    logger.info(f"✅ Gemini Transcription: {response.text[:50]}...")
                    return response.text.strip(), language if language else "en"
            except Exception as e:
                logger.warning(f"Gemini transcription failed: {e}")

        # Step 2: Try OpenAI/OpenRouter Cloud (Secondary Fallback)
        try:
            from openai import OpenAI
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                # Detect if it's an OpenRouter key
                is_openrouter = str(api_key).startswith("sk-or-")
                base_url = "https://openrouter.ai/api/v1" if is_openrouter else None
                
                logger.info(f"☁️ Using {'OpenRouter' if is_openrouter else 'OpenAI'} Cloud for STT")
                client = OpenAI(api_key=api_key, base_url=base_url)
                
                with open(audio_file_path, "rb") as audio_file:
                    # Use 'whisper-1' which OpenRouter usually relays to OpenAI/Groq
                    transcript = client.audio.transcriptions.create(
                        model="whisper-1", 
                        file=audio_file,
                        language=language if language else None
                    )
                
                if transcript and hasattr(transcript, 'text'):
                    logger.info(f"✅ Cloud Transcription: {transcript.text[:50]}...")
                    return transcript.text, language if language else "en"
        except Exception as e:
            logger.warning(f"Cloud transcription fallback: {e}")
            if "401" in str(e):
                logger.error("❌ Auth Error: Your API key is rejected. Check .env if using OpenRouter.")

        # Step 2: Try Local Whisper (If installed)
        try:
            import whisper
            logger.info("🎙️ Using local high-accuracy Whisper model")
            model = whisper.load_model("base")
            result = model.transcribe(audio_file_path, language=language)
            return result["text"], result.get("language", "en")
        except (ImportError, Exception):
            pass

        # Step 2: Fallback to Google STT (Standard Logic)
        converted_path = None
        try:
            converted_path = self.convert_to_wav(audio_file_path)
            
            with sr.AudioFile(converted_path) as source:
                audio_data = self.recognizer.record(source)
            
            # Multi-language recognition (Standard Logic)
            langs_to_try = [language] if language else ['en-IN', 'hi-IN', 'or-IN']
            for lang in langs_to_try:
                try:
                    text = self.recognizer.recognize_google(audio_data, language=lang)
                    d_lang = lang.split('-')[0]
                    return text, d_lang
                except sr.UnknownValueError:
                    continue
            
            # Last resort: English
            text = self.recognizer.recognize_google(audio_data)
            return text, 'en'
            
        except Exception as e:
            # If everything fails, raise a helpful error
            if "ffmpeg" in str(e).lower():
                raise Exception("CRITICAL: FFmpeg is missing. Cannot process non-WAV audio.")
            raise Exception(f"Transcription failed: {str(e)}")
        finally:
            # Clean up converted file if it was created
            if converted_path and converted_path != audio_file_path and os.path.exists(converted_path):
                try:
                    os.unlink(converted_path)
                except:
                    pass
    
    def transcribe_from_bytes(self, audio_bytes: bytes, language: str = None) -> Tuple[str, str]:
        """
        Transcribe audio from raw bytes.
        Automatically detects if it's OGG/WEBM from browser or WAV.
        """
        # Detect format based on magic bytes
        suffix = '.wav'
        if audio_bytes.startswith(b'\x1a\x45\xdf\xa3'): suffix = '.webm'
        elif audio_bytes.startswith(b'OggS'): suffix = '.ogg'
        elif audio_bytes.startswith(b'ID3') or audio_bytes.startswith(b'\xff\xfb'): suffix = '.mp3'
        
        # Save bytes to temporary file with correct extension
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as temp_audio:
            temp_audio.write(audio_bytes)
            temp_path = temp_audio.name
        
        try:
            return self.transcribe_audio(temp_path, language)
        finally:
            # Clean up temp file
            if os.path.exists(temp_path):
                try: os.unlink(temp_path)
                except: pass
    
    def detect_language(self, text: str) -> str:
        """
        Detect language of text
        
        Args:
            text: Text to detect language from
        
        Returns:
            Language code (e.g., 'or', 'hi', 'en')
        """
        try:
            detected = detect(text)
            logger.info(f"🔍 Detected language: {detected} for text: {text[:50]}...")
            return detected
        except Exception as e:
            logger.warning(f"Language detection failed: {e}, defaulting to English")
            return 'en'
    
    def translate_to_english(self, text: str, source_lang: str = 'auto') -> str:
        """
        Translate text to English
        
        Args:
            text: Text to translate
            source_lang: Source language code ('auto' for auto-detection)
        
        Returns:
            Translated English text
        """
        if not text or not text.strip():
            return text
        
        try:
            # If already English, return as is
            detected_lang = self.detect_language(text)
            if detected_lang == 'en':
                return text
            
            translator = GoogleTranslator(source=source_lang, target='en')
            translated = translator.translate(text)
            logger.info(f"🌐 Translated to English: {translated}")
            return translated
        except Exception as e:
            logger.error(f"Translation to English failed: {e}")
            return text  # Return original text if translation fails
    
    def translate_from_english(self, text: str, target_lang: str) -> str:
        """
        Translate text from English to target language
        
        Args:
            text: English text to translate
            target_lang: Target language code (e.g., 'or' for Odia)
        
        Returns:
            Translated text
        """
        if not text or not text.strip():
            return text
        
        try:
            # If target is English, return as is
            if target_lang == 'en':
                return text
            
            translator = GoogleTranslator(source='en', target=target_lang)
            translated = translator.translate(text)
            logger.info(f"🌐 Translated to {target_lang}: {translated}")
            return translated
        except Exception as e:
            logger.error(f"Translation from English failed: {e}")
            return text  # Return original text if translation fails
    
    def text_to_speech(self, text: str, language: str = 'en', slow: bool = False) -> bytes:
        """
        Convert text to speech audio
        
        Args:
            text: Text to convert to speech
            language: Language code (e.g., 'or' for Odia, 'hi' for Hindi)
            slow: Speak slowly
        
        Returns:
            Audio data as bytes
        """
        try:
            # Use gTTS for better language support (especially Odia)
            tts = gTTS(text=text, lang=language, slow=slow)
            
            # Save to bytes
            audio_fp = io.BytesIO()
            tts.write_to_fp(audio_fp)
            audio_fp.seek(0)
            audio_bytes = audio_fp.read()
            
            logger.info(f"🔊 Generated speech for language '{language}': {text[:50]}...")
            return audio_bytes
        
        except Exception as e:
            logger.error(f"TTS generation failed: {e}")
            
            # Fallback to pyttsx3 for English only
            if self.tts_engine and language == 'en':
                try:
                    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as temp_audio:
                        self.tts_engine.save_to_file(text, temp_audio.name)
                        self.tts_engine.runAndWait()
                        
                        with open(temp_audio.name, 'rb') as f:
                            audio_bytes = f.read()
                        
                        os.unlink(temp_audio.name)
                        return audio_bytes
                except Exception as fallback_error:
                    logger.error(f"Fallback TTS also failed: {fallback_error}")
            
            raise Exception(f"Text-to-speech generation failed: {e}")
    
    def get_supported_languages(self) -> dict:
        """Get dictionary of supported languages"""
        return self.SUPPORTED_LANGUAGES
    
    def process_voice_input(self, audio_bytes: bytes, user_language: str = None) -> dict:
        """
        Complete voice input processing pipeline
        
        Args:
            audio_bytes: Audio data
            user_language: User's preferred language code
        
        Returns:
            Dictionary with transcribed text, detected language, and English translation
        """
        try:
            # Step 1: Transcribe audio
            transcribed_text, detected_lang = self.transcribe_from_bytes(
                audio_bytes, 
                language=user_language
            )
            
            # Step 2: Detect language if not already detected
            if not detected_lang or detected_lang == 'en':
                detected_lang = self.detect_language(transcribed_text)
            
            # Step 3: Translate to English for LLM processing
            english_text = self.translate_to_english(transcribed_text, detected_lang)
            
            return {
                'success': True,
                'original_text': transcribed_text,
                'detected_language': detected_lang,
                'language_name': self.SUPPORTED_LANGUAGES.get(detected_lang, 'Unknown'),
                'english_translation': english_text
            }
        
        except Exception as e:
            logger.error(f"Voice input processing failed: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def process_voice_output(self, english_text: str, target_language: str) -> bytes:
        """
        Complete voice output processing pipeline
        
        Args:
            english_text: English text from LLM
            target_language: User's language code
        
        Returns:
            Audio bytes in target language
        """
        try:
            # Step 1: Translate to user's language
            translated_text = self.translate_from_english(english_text, target_language)
            
            # Step 2: Generate speech
            audio_bytes = self.text_to_speech(translated_text, target_language)
            
            return audio_bytes
        
        except Exception as e:
            logger.error(f"Voice output processing failed: {e}")
            raise


# Initialize singleton instance
voice_translation_service = VoiceTranslationService()


# Convenience functions
def transcribe_voice(audio_bytes: bytes, language: str = None) -> dict:
    """Transcribe voice to text"""
    return voice_translation_service.process_voice_input(audio_bytes, language)


def generate_voice_response(text: str, language: str = 'en') -> bytes:
    """Generate voice response"""
    return voice_translation_service.process_voice_output(text, language)


def translate_text(text: str, source_lang: str = 'auto', target_lang: str = 'en') -> str:
    """Translate text between languages"""
    if target_lang == 'en':
        return voice_translation_service.translate_to_english(text, source_lang)
    else:
        english_text = voice_translation_service.translate_to_english(text, source_lang)
        return voice_translation_service.translate_from_english(english_text, target_lang)

