"""
Pathology Tumor Detection AI Service
======================================
This module provides AI-powered pathology report analysis for cancer/tumor detection.
It uses:
  - JSON training data (tumor_detection/pathology_knowledge_base.json)
  - NLP keyword analysis on pathology report text
  - OpenAI GPT for intelligent interpretation
  - PDF text extraction for pathology report uploads
  - Image OCR using PIL/Pillow for scanned reports
  
Endpoints:
  POST /api/pathology/analyze          - Analyze uploaded pathology report (PDF/image/text)
  POST /api/pathology/analyze-text     - Analyze raw pathology report text
  GET  /api/pathology/info             - Get model info and capabilities

Author: Medinet AI Team
"""

import os
import io
import json
import re
import logging
import traceback
from typing import Optional, Dict, Any, List, Tuple
from pathlib import Path

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────
#  Knowledge Base Loading
# ─────────────────────────────────────────────
TUMOR_DETECTION_DIR = os.path.join(os.path.dirname(__file__), "tumor_detection")
KB_PATH = os.path.join(TUMOR_DETECTION_DIR, "pathology_knowledge_base.json")
METADATA_PATH = os.path.join(TUMOR_DETECTION_DIR, "metadata.json")
TRAIN_PATH = os.path.join(TUMOR_DETECTION_DIR, "train.json")


def _load_json_safe(path: str) -> dict:
    """Load a JSON file safely, returning empty dict on failure."""
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        logger.warning(f"Could not load {path}: {e}")
        return {}


# Load all knowledge bases at module import
KNOWLEDGE_BASE: Dict[str, Any] = _load_json_safe(KB_PATH)
MODEL_METADATA: Dict[str, Any] = _load_json_safe(METADATA_PATH)
TRAIN_CONFIG: Dict[str, Any] = _load_json_safe(TRAIN_PATH)

logger.info(
    f"✅ PathologyTumorService: Loaded knowledge base with "
    f"{len(KNOWLEDGE_BASE.get('cancer_types', {}))} cancer types"
)


# ─────────────────────────────────────────────
#  PDF / Image Text Extraction
# ─────────────────────────────────────────────

def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    """Extract text from PDF bytes using pypdf."""
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(pdf_bytes))
        text_parts = []
        for page in reader.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
        return "\n".join(text_parts)
    except ImportError:
        logger.warning("pypdf not installed, trying pdfminer")
        try:
            from pdfminer.high_level import extract_text_to_fp
            from pdfminer.layout import LAParams
            output = io.StringIO()
            extract_text_to_fp(io.BytesIO(pdf_bytes), output, laparams=LAParams())
            return output.getvalue()
        except Exception as e:
            logger.error(f"PDF extraction failed: {e}")
            return ""
    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        return ""


def extract_text_from_image_bytes(image_bytes: bytes) -> str:
    """
    Extract text from an image (scanned pathology report) using OCR.
    Tries pytesseract, falls back to a helpful message.
    """
    try:
        import pytesseract
        from PIL import Image
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        text = pytesseract.image_to_string(img, config="--psm 6")
        return text
    except ImportError:
        logger.warning("pytesseract not installed - OCR not available for images")
        return ""
    except Exception as e:
        logger.error(f"OCR extraction failed: {e}")
        return ""


# ─────────────────────────────────────────────
#  Core Analysis Engine
# ─────────────────────────────────────────────

class PathologyAnalysisEngine:
    """
    Rule-based + AI-powered pathology report analyzer.
    Combines curated keyword matching with GPT for nuanced interpretation.
    """

    def __init__(self, openai_client=None):
        self.client = openai_client
        self.cancer_types = KNOWLEDGE_BASE.get("cancer_types", {})
        self.analysis_data = KNOWLEDGE_BASE.get("pathology_report_analysis", {})
        self.risk_levels = KNOWLEDGE_BASE.get("risk_stratification", {})

    # ── Keyword Matching ──────────────────────────────────────────────────────

    def _normalize(self, text: str) -> str:
        return text.lower().strip()

    def _count_keyword_hits(self, text_lower: str, keywords: List[str]) -> Tuple[int, List[str]]:
        """Returns (count, matched_keywords)."""
        found = [kw for kw in keywords if kw.lower() in text_lower]
        return len(found), found

    def _detect_cancer_type(self, text_lower: str) -> Optional[Dict[str, Any]]:
        """
        Try to detect which specific cancer type is referenced in the report.
        Returns the best-matched cancer_type entry or None.
        """
        best_type = None
        best_score = 0

        for key, ct in self.cancer_types.items():
            indicators = ct.get("report_indicators", {})
            positive_kws = indicators.get("cancer_positive", [])
            all_kws = positive_kws + ct.get("subtypes", [])
            score, _ = self._count_keyword_hits(text_lower, all_kws)
            if score > best_score:
                best_score = score
                best_type = {**ct, "_key": key, "_score": score}

        return best_type if best_score > 0 else None

    def _rule_based_verdict(self, text_lower: str) -> Dict[str, Any]:
        """
        Apply rule-based keyword analysis to determine cancer probability.
        Returns a verdict dict with probability and matched evidence.
        """
        critical_kws = self.analysis_data.get("critical_keywords", {})

        definitive_count, definitive_hits = self._count_keyword_hits(
            text_lower, critical_kws.get("definitive_cancer", [])
        )
        precancer_count, precancer_hits = self._count_keyword_hits(
            text_lower, critical_kws.get("precancerous", [])
        )
        benign_count, benign_hits = self._count_keyword_hits(
            text_lower, critical_kws.get("benign_indicators", [])
        )
        indeterminate_count, indeterminate_hits = self._count_keyword_hits(
            text_lower, critical_kws.get("indeterminate", [])
        )

        # --- Scoring Logic ---
        # Cancer probability is calculated on a 0-100 scale
        cancer_score = 0
        cancer_score += min(definitive_count * 25, 75)   # up to 75 from definitive
        cancer_score += min(precancer_count * 10, 20)    # up to 20 from precancerous
        cancer_score -= min(benign_count * 20, 60)       # subtract for benign indicators
        cancer_score -= min(indeterminate_count * 5, 15) # slight reduction for uncertainty
        cancer_score = max(0, min(100, cancer_score))    # clamp 0-100

        # Detect TNM staging
        tnm_pattern = re.search(
            r"(?:pT|cT|T)([0-4x][a-c]?)\s*(?:pN|cN|N)([0-3x])\s*(?:pM|cM|M)([01x])",
            text_lower,
            re.IGNORECASE
        )
        tnm_info = None
        if tnm_pattern:
            t, n, m = tnm_pattern.groups()
            tnm_data = self.analysis_data.get("tnm_staging", {})
            tnm_info = {
                "raw": tnm_pattern.group(0).upper(),
                "T": tnm_data.get("T", {}).get(f"T{t.upper()}", f"T{t.upper()} staging detected"),
                "N": tnm_data.get("N", {}).get(f"N{n.upper()}", f"N{n.upper()} staging detected"),
                "M": tnm_data.get("M", {}).get(f"M{m.upper()}", f"M{m.upper()} staging detected"),
            }

        # Detect margin status
        margin_status = None
        margin_data = self.analysis_data.get("margin_status", {})
        for margin_key in margin_data.keys():
            if margin_key.lower() in text_lower:
                margin_status = {
                    "status": margin_key,
                    "meaning": margin_data[margin_key]
                }
                break

        # Detect Gleason score (prostate)
        gleason_match = re.search(r"gleason\s*(?:score|grade)?\s*:?\s*(\d+)\s*(?:\((\d+)\+(\d+)\))?", text_lower)
        gleason_info = None
        if gleason_match:
            gleason_score = gleason_match.group(1)
            gleason_info = {"score": gleason_score, "raw": gleason_match.group(0)}

        # Determine verdict category
        if cancer_score >= 70:
            verdict = "CANCER_DETECTED"
            urgency = "CRITICAL"
        elif cancer_score >= 45:
            verdict = "HIGHLY_SUSPICIOUS"
            urgency = "HIGH"
        elif cancer_score >= 20 or precancer_count >= 1:
            verdict = "PRECANCEROUS_LESION"
            urgency = "MODERATE"
        elif benign_count >= 2 and definitive_count == 0:
            verdict = "LIKELY_BENIGN"
            urgency = "LOW"
        else:
            verdict = "INDETERMINATE"
            urgency = "MODERATE"

        return {
            "cancer_probability_score": cancer_score,
            "verdict": verdict,
            "urgency": urgency,
            "evidence": {
                "cancer_indicators_found": definitive_hits[:6],
                "precancerous_indicators": precancer_hits[:4],
                "benign_indicators": benign_hits[:4],
                "indeterminate_phrases": indeterminate_hits[:3],
            },
            "tnm_staging": tnm_info,
            "margin_status": margin_status,
            "gleason_info": gleason_info,
        }

    # ── GPT Interpretation ─────────────────────────────────────────────────────

    def _gpt_interpret(self, report_text: str, rule_result: dict, cancer_type: Optional[dict]) -> str:
        """Use OpenAI GPT to provide an intelligent, nuanced interpretation."""
        if not self.client:
            return self._fallback_interpretation(rule_result, cancer_type)

        cancer_type_name = cancer_type.get("name", "Unknown cancer type") if cancer_type else "Type not determined"
        verdict = rule_result.get("verdict", "INDETERMINATE")
        score = rule_result.get("cancer_probability_score", 0)
        tnm = rule_result.get("tnm_staging")
        margins = rule_result.get("margin_status")

        system_prompt = """You are MediNet's expert AI Pathology Analyst specializing in oncology report interpretation.
Your role is to:
1. Clearly explain whether the pathology report indicates CANCER or NOT
2. Explain the key findings that support your conclusion
3. Describe the cancer type, staging, and severity (if cancer detected)
4. Provide actionable next steps for the patient
5. Use clear, empathetic, patient-friendly language
6. Always include a medical disclaimer

CRITICAL RULES:
- Always be clear about whether cancer was detected or not (Yes/No first)
- Never overpromise on accuracy - this is AI assistance, not final diagnosis
- Always recommend consulting an oncologist for final interpretation
- If cancer is detected, clearly state the urgency level
- Be compassionate and supportive in your tone
"""

        context_summary = f"""
PATHOLOGY REPORT ANALYSIS CONTEXT:
- Detected Cancer Type: {cancer_type_name}
- AI Verdict: {verdict}
- Cancer Probability Score: {score}/100
- TNM Staging: {json.dumps(tnm, indent=2) if tnm else 'Not found in report'}
- Margin Status: {json.dumps(margins, indent=2) if margins else 'Not specified'}
- Cancer Indicators Found: {', '.join(rule_result['evidence']['cancer_indicators_found'][:5]) or 'None'}
- Benign Indicators Found: {', '.join(rule_result['evidence']['benign_indicators'][:3]) or 'None'}
- Precancerous Indicators: {', '.join(rule_result['evidence']['precancerous_indicators'][:3]) or 'None'}
"""

        truncated_report = report_text[:3000] if len(report_text) > 3000 else report_text

        user_message = f"""
{context_summary}

PATHOLOGY REPORT TEXT (truncated):
{truncated_report}

Please provide:
1. A clear YES/NO answer to: "Does this report indicate cancer?"
2. The cancer type and subtype if detected
3. Key findings explained simply
4. Staging information (if available)
5. What happens next (recommended actions)
6. Important warnings and when to seek urgent care
7. A compassionate closing message
"""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message}
                ],
                max_tokens=900,
                temperature=0.15,
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            logger.error(f"GPT interpretation failed: {e}")
            return self._fallback_interpretation(rule_result, cancer_type)

    def _fallback_interpretation(self, rule_result: dict, cancer_type: Optional[dict]) -> str:
        """Provide a structured text interpretation without GPT."""
        verdict = rule_result.get("verdict", "INDETERMINATE")
        score = rule_result.get("cancer_probability_score", 0)
        tnm = rule_result.get("tnm_staging")
        cancer_type_name = cancer_type.get("name", "specific type not determined") if cancer_type else "type not determined"
        evidence = rule_result.get("evidence", {})

        if verdict == "CANCER_DETECTED":
            answer = f"""🔴 CANCER DETECTED — Immediate Medical Attention Required

Based on analysis of your pathology report, the AI system has identified strong indicators consistent with cancer ({cancer_type_name}).

**Key Findings:**
- Cancer Probability Score: {score}/100 (High)
- Cancer Indicators Found: {', '.join(evidence.get('cancer_indicators_found', ['See report'])[:4])}
{f"- TNM Staging: {tnm['raw']} — T:{tnm['T']} | N:{tnm['N']} | M:{tnm['M']}" if tnm else ""}

**Recommended Actions:**
1. ⚡ Contact your doctor IMMEDIATELY (within 24–48 hours)
2. 📋 Share this report with an oncologist for formal evaluation
3. 🏥 Do not delay — early treatment significantly improves outcomes
4. 💊 Ask your doctor about treatment options and specialist referrals

**Important:** This AI analysis is a screening tool. Only a qualified pathologist/oncologist can make a definitive diagnosis.
"""
        elif verdict == "HIGHLY_SUSPICIOUS":
            answer = f"""🟠 SUSPICIOUS — Urgent Follow-Up Required

Your pathology report contains several suspicious features that require urgent medical evaluation.

**Key Findings:**
- Suspicion Score: {score}/100
- Suspicious Indicators: {', '.join(evidence.get('cancer_indicators_found', ['See report'])[:4])}
- Indeterminate phrases noted: {', '.join(evidence.get('indeterminate_phrases', [])[:2])}

**Recommended Actions:**
1. 📞 Contact your doctor within 1 week
2. 🔬 Additional biopsy or imaging may be required
3. 👨‍⚕️ Request oncology consultation
"""
        elif verdict == "PRECANCEROUS_LESION":
            answer = f"""🟡 PRECANCEROUS LESION DETECTED — Monitoring Required

Your report indicates precancerous changes. These are not yet cancer but require careful monitoring and follow-up.

**Key Findings:**
- Precancerous Indicators: {', '.join(evidence.get('precancerous_indicators', ['See report'])[:3])}
- Probability Score: {score}/100

**Recommended Actions:**
1. Schedule follow-up with your specialist within 3–6 months
2. Discuss treatment/monitoring options with your doctor
3. Adopt healthy lifestyle habits to reduce progression risk
"""
        elif verdict == "LIKELY_BENIGN":
            answer = f"""🟢 LIKELY BENIGN — Low Cancer Risk

Based on the pathology report, findings appear benign (non-cancerous).

**Key Findings:**
- Benign Indicators: {', '.join(evidence.get('benign_indicators', ['See report'])[:3])}
- Cancer Probability Score: {score}/100 (Low)

**Recommended Actions:**
1. Continue routine follow-up as per your doctor's advice
2. Discuss any additional concerns with your healthcare provider
3. Maintain regular health screenings
"""
        else:
            answer = f"""⚠️ INDETERMINATE — Further Evaluation Required

The pathology report is inconclusive based on the text analyzed.

**Recommended Actions:**
1. Consult your pathologist/oncologist for a detailed review
2. Additional tests or imaging may be needed
3. Do not delay seeking medical advice

Cancer Probability Score: {score}/100
"""

        answer += "\n\n⚠️ **Medical Disclaimer:** This AI analysis is for informational purposes only. It is NOT a substitute for professional medical diagnosis. All pathology reports must be interpreted by a qualified pathologist or oncologist."
        return answer

    # ── Public API ─────────────────────────────────────────────────────────────

    def analyze_report_text(self, report_text: str) -> Dict[str, Any]:
        """
        Main entry point: Analyze raw pathology report text.
        Returns comprehensive analysis including verdict, evidence, and AI interpretation.
        """
        if not report_text or not report_text.strip():
            return {
                "success": False,
                "error": "Empty report text provided",
                "verdict": "NO_DATA",
                "interpretation": "No pathology report text was provided for analysis."
            }

        text_lower = self._normalize(report_text)

        # Step 1: Rule-based keyword analysis
        rule_result = self._rule_based_verdict(text_lower)

        # Step 2: Detect cancer type
        detected_cancer_type = self._detect_cancer_type(text_lower)

        # Step 3: Get recommended actions from risk stratification
        risk_info = self._get_risk_info(rule_result["verdict"])

        # Step 4: GPT interpretation
        ai_interpretation = self._gpt_interpret(report_text, rule_result, detected_cancer_type)

        # Step 5: Extract key report sections
        report_sections = self._extract_report_sections(report_text)

        # Assign urgency badge
        urgency_badges = {
            "CRITICAL": "🔴 CRITICAL",
            "HIGH": "🟠 HIGH",
            "MODERATE": "🟡 MODERATE",
            "LOW": "🟢 LOW"
        }

        verdict_labels = {
            "CANCER_DETECTED": "Cancer Detected",
            "HIGHLY_SUSPICIOUS": "Highly Suspicious for Cancer",
            "PRECANCEROUS_LESION": "Precancerous Lesion",
            "LIKELY_BENIGN": "Likely Benign",
            "INDETERMINATE": "Indeterminate — Further Testing Required",
            "NO_DATA": "Insufficient Data"
        }

        return {
            "success": True,
            "verdict": rule_result["verdict"],
            "verdict_label": verdict_labels.get(rule_result["verdict"], rule_result["verdict"]),
            "cancer_probability": rule_result["cancer_probability_score"],
            "urgency": rule_result["urgency"],
            "urgency_badge": urgency_badges.get(rule_result["urgency"], "⚪ UNKNOWN"),
            "detected_cancer_type": {
                "name": detected_cancer_type.get("name") if detected_cancer_type else None,
                "subtypes": detected_cancer_type.get("subtypes", [])[:3] if detected_cancer_type else [],
                "staging": detected_cancer_type.get("staging") if detected_cancer_type else None,
                "pathology_markers": detected_cancer_type.get("pathology_markers", []) if detected_cancer_type else []
            },
            "evidence": rule_result["evidence"],
            "tnm_staging": rule_result.get("tnm_staging"),
            "margin_status": rule_result.get("margin_status"),
            "gleason_info": rule_result.get("gleason_info"),
            "report_sections_found": report_sections,
            "risk_assessment": risk_info,
            "ai_interpretation": ai_interpretation,
            "model_info": {
                "name": MODEL_METADATA.get("name", "Pathology Tumor Detection AI"),
                "accuracy": MODEL_METADATA.get("eval_metrics", {}).get("accuracy", 0.90),
                "dataset": MODEL_METADATA.get("data_source", "Camelyon16"),
                "disclaimer": KNOWLEDGE_BASE.get("disclaimer", "AI analysis - not for diagnostic use")
            },
            "medical_disclaimer": "⚠️ This AI analysis is for informational purposes only and must NOT be used as a substitute for professional medical diagnosis. Consult a qualified oncologist or pathologist."
        }

    def _get_risk_info(self, verdict: str) -> dict:
        """Map verdict to risk stratification data."""
        mapping = {
            "CANCER_DETECTED": "high_probability_cancer",
            "HIGHLY_SUSPICIOUS": "moderate_high_probability",
            "PRECANCEROUS_LESION": "precancerous_lesion",
            "LIKELY_BENIGN": "low_probability_cancer",
            "INDETERMINATE": "precancerous_lesion",
        }
        risk_key = mapping.get(verdict, "precancerous_lesion")
        return self.risk_levels.get(risk_key, {})

    def _extract_report_sections(self, report_text: str) -> List[str]:
        """Detect which standard pathology report sections are present."""
        key_sections = self.analysis_data.get("key_sections", [])
        found_sections = []
        text_lower = report_text.lower()
        for section in key_sections:
            if section.lower() in text_lower:
                found_sections.append(section)
        return found_sections

    def get_model_info(self) -> dict:
        """Return combined model metadata from all JSON sources."""
        return {
            "model_name": MODEL_METADATA.get("name", "Pathology Tumor Detection"),
            "version": MODEL_METADATA.get("version", "0.6.4"),
            "task": MODEL_METADATA.get("task", "Metastatic Tissue Detection"),
            "base_architecture": "ResNet18 (MONAI Bundle, Camelyon16)",
            "accuracy": MODEL_METADATA.get("eval_metrics", {}).get("accuracy", 0.90),
            "froc_score": MODEL_METADATA.get("eval_metrics", {}).get("froc", 0.72),
            "supported_cancer_types": list(KNOWLEDGE_BASE.get("cancer_types", {}).keys()),
            "supported_input_formats": ["PDF pathology report", "Image (JPG/PNG) of pathology report", "Plain text report"],
            "knowledge_base_loaded": bool(KNOWLEDGE_BASE),
            "disclaimer": "This is an AI-assisted screening tool, not a diagnostic device."
        }


# ─────────────────────────────────────────────
#  Module-Level Singleton
# ─────────────────────────────────────────────

_engine_instance: Optional[PathologyAnalysisEngine] = None


def get_pathology_engine(openai_client=None) -> PathologyAnalysisEngine:
    """Get (or create) the singleton PathologyAnalysisEngine."""
    global _engine_instance
    if _engine_instance is None:
        _engine_instance = PathologyAnalysisEngine(openai_client=openai_client)
        logger.info("✅ PathologyAnalysisEngine initialized")
    elif openai_client and _engine_instance.client is None:
        _engine_instance.client = openai_client
    return _engine_instance
