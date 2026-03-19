
🏥 MediBot - Advanced Medical AI Assistant



## 🌟 Overview

MediBot is a **production-ready, safety-first medical AI assistant** featuring 13 integrated healthcare modules. It combines real-time medical APIs (NIH, FDA, WHO) with advanced AI capabilities including computer vision, OCR prescription analysis, and intelligent symptom triage.

### 🎯 Core Capabilities

- **AI-Powered Symptom Triage** with urgency classification
- **Real-time Medical Data** from NIH MedlinePlus, OpenFDA, RxNorm
- **Multi-modal Analysis** (Text, Voice, Vision, OCR)
- **Emergency Detection** with crisis intervention
- **Chronic Disease Management** with trend analysis
- **Drug Interaction Checking** with safety warnings

---

## 🚀 Key Features

### ✅ 13 Integrated Medical Systems

| System | Status | Description |
|--------|--------|-------------|
| 1. AI Symptom Triage | ✅ Complete | Structured symptom analysis with urgency classification |
| 2. Disease Information | ✅ Complete | Evidence-based info from NIH MedlinePlus API |
| 3. Medicine Search | ✅ Complete | OpenFDA + RxNorm integration with interaction checking |
| 4. Chronic Disease Support | ✅ Complete | Health metrics tracking with alerts |
| 5. Preventive Healthcare | ✅ Complete | Vaccination & screening reminders |
| 6. Mental Health Support | ✅ Complete | Crisis detection with hotline guidance |
| 7. First Aid Guidance | ✅ Complete | Step-by-step emergency instructions |
| 8. Emergency Detection | ✅ Complete | Life-threatening symptom recognition |
| 9. OCR Prescription Analysis | ✅ Complete | Vision-based prescription parsing |
| 10. Symptom → Disease Prediction | ✅ Complete | Confidence-scored condition matching |
| 11. Doctor/Hospital Search | ✅ Complete | Location-based provider finder |
| 12. Computer Vision Module | ✅ Complete | Skin/plant/animal disease detection |
| 13. Specialist Recommendation | ✅ Complete | Automatic doctor specialty matching |

### 🌐 Live API Integrations

- **NIH MedlinePlus** - Comprehensive disease information
- **OpenFDA** - Official drug labels and safety data
- **RxNorm** - Drug standardization and interactions
- **WHO** - Global health statistics and guidelines

### 🛡️ Safety-First Design

- ✅ **Probability Language** - Uses "Likely", "Possible", "Less likely"
- ✅ **Mandatory Disclaimers** - Every medical response includes safety warnings
- ✅ **Emergency Escalation** - Immediate detection of life-threatening symptoms
- ✅ **Crisis Intervention** - Automatic suicide/self-harm detection
- ✅ **No Prescription Authority** - Cannot recommend dosages or prescribe

---

## 🏗️ Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        User Interface                        │
│              (Web, Mobile, Voice, Vision)                    │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    FastAPI Application                       │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ │
│  │   Emergency  │ │    Crisis    │ │   Query Classifier   │ │
│  │  Detection   │ │  Detection   │ │                      │ │
│  └──────────────┘ └──────────────┘ └──────────────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         ▼             ▼             ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐
│  Live APIs   │ │  Vector  │ │   RAG LLM    │
│  (NIH/FDA)   │ │  Store   │ │   (Groq)     │
└──────┬───────┘ └────┬─────┘ └──────┬───────┘
       │              │              │
       └──────────────┼──────────────┘
                      ▼
┌────────────────────────────────────────┐
│         Response Generator             │
│  ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │  Safety  │ │ Urgency  │ │ Source │ │
│  │  Checks  │ │   Class  │ │  Attrib│ │
│  └──────────┘ └──────────┘ └────────┘ │
└────────────────────────────────────────┘
```

### Data Flow

```
User Query
    ↓
[PRIORITY 1] Emergency/Crisis Detection
    ↓
Query Classification (disease/medicine/symptom/hospital)
    ↓
Parallel Fetch: Live APIs + Vector Store
    ↓
Hybrid Result Combination (API prioritized)
    ↓
RAG Generation (Groq LLM with medical prompts)
    ↓
Safety Validation & Disclaimer Injection
    ↓
Urgency Classification (🟢 🟡 🔴)
    ↓
Structured JSON Response
```

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Backend** | FastAPI | High-performance API framework |
| **LLM** | Groq (Llama 3) | Medical reasoning and generation |
| **Vector DB** | FAISS | Semantic search over medical data |
| **Embeddings** | HuggingFace | Text vectorization |
| **OCR** | Tesseract + Vision Models | Prescription text extraction |
| **Vision** | HuggingFace Transformers | Image analysis (skin/plants/animals) |
| **APIs** | NIH, FDA, RxNorm, WHO | Real-time medical data |
| **Voice** | Whisper, gTTS | Speech recognition and synthesis |

---

## 📦 Installation

### Prerequisites

- Python 3.8+
- 4GB RAM minimum (8GB recommended)
- Tesseract OCR installed (for prescription analysis)

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/medibot.git
cd medibot/Chatbot
```

### Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 3: Install Tesseract OCR

**Windows:**
```bash
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
# Add to PATH during installation
```

**macOS:**
```bash
brew install tesseract
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install tesseract-ocr
```

### Step 4: Environment Configuration

Create `.env` file:

```env
# Required API Keys
GROQ_API_KEY=your_groq_api_key_here

# Optional: OpenAI (for fallback)
OPENAI_API_KEY=your_openai_key_here

# Application Settings
PORT=5001
HOST=0.0.0.0
DEBUG=false

# OCR Settings
OCR_CONFIDENCE_THRESHOLD=0.7
TESSERACT_CMD=/usr/bin/tesseract

# Emergency Settings
EMERGENCY_REGION=US
CHRONIC_DISEASE_ALERTS=true

# Rate Limiting (optional)
RATE_LIMIT_PER_MINUTE=60
```

### Step 5: Verify API Integrations

```bash
python test_api_integrations.py
```

Expected output:
```
✅ SUCCESS: Retrieved info for aspirin (OpenFDA)
✅ SUCCESS: Retrieved disease info (MedlinePlus)
✅ SUCCESS: Retrieved RxNorm data
✅ SUCCESS: Unified search returned 2 sources
```

---

## 🚀 Quick Start

### Start the Server

```bash
# Standard startup
python app.py

# Or with uvicorn (recommended for production)
uvicorn app:app --host 0.0.0.0 --port 5001 --reload
```

### Test Basic Functionality

**Health Check:**
```bash
curl http://localhost:5001/api/health
```

**Emergency Detection:**
```bash
curl -X POST http://localhost:5001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "I have severe chest pain and can\\'t breathe"}'
```

**Medicine Query:**
```bash
curl -X POST http://localhost:5001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What is metformin used for?"}'
```

**Symptom Triage:**
```bash
curl -X POST http://localhost:5001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "I have headache and fever for 2 days"}'
```

---

## 📚 API Documentation

### Core Endpoints

#### 1. Main Chat Interface

```http
POST /api/chat
Content-Type: application/json

{
  "question": "string",
  "user_id": "string (optional)",
  "language": "en (optional)"
}
```

**Response:**
```json
{
  "answer": "According to NIH MedlinePlus...",
  "success": true,
  "relevant_chunks": 8,
  "urgency": "🟡",
  "is_medicine": true,
  "alert_triggered": false,
  "api_sources_used": 2,
  "data_sources": {
    "vector_store": 5,
    "live_apis": 3,
    "total": 8
  },
  "disclaimer": "This is not a medical diagnosis..."
}
```

#### 2. Emergency Detection

```http
POST /api/emergency-check
Content-Type: application/json

{
  "text": "I have severe chest pain"
}
```

**Response:**
```json
{
  "is_emergency": true,
  "emergency_type": "cardiac",
  "confidence": 0.95,
  "message": "This may be a medical emergency. Please call your local emergency number immediately.",
  "recommended_action": "Call 911 (US) or your local emergency number"
}
```

#### 3. Prescription OCR Analysis

```http
POST /api/chat/prescription
Content-Type: multipart/form-data

image: <file>
user_id: "optional_user_id"
```

**Response:**
```json
{
  "success": true,
  "extracted_text": "Dr. Smith\\nParacetamol 500mg...",
  "medicines": [
    {
      "name": "Paracetamol",
      "dosage": "500mg",
      "frequency": "3 times daily",
      "purpose": "Pain reliever and fever reducer",
      "warnings": ["Do not exceed 4g per day"]
    }
  ],
  "doctor_name": "Dr. Smith",
  "hospital": "City Medical Center",
  "disclaimer": "Please confirm with your pharmacist or doctor before use."
}
```

#### 4. Vision Analysis (Skin/Plant/Animal)

```http
POST /api/chat/vision
Content-Type: multipart/form-data

image: <file>
user_context: "rash on arm"
```

**Response:**
```json
{
  "success": true,
  "analysis": "Visual analysis suggests contact dermatitis...",
  "possible_conditions": [
    {"condition": "Contact Dermatitis", "confidence": 0.75},
    {"condition": "Eczema", "confidence": 0.60}
  ],
  "recommended_specialist": "Dermatologist",
  "urgency": "🟡",
  "disclaimer": "This is not a diagnosis. Please consult a healthcare professional."
}
```

#### 5. Health Metrics Logging

```http
POST /api/health/log
Content-Type: application/json

{
  "user_id": "user123",
  "metric_type": "blood_pressure",
  "value": {"systolic": 140, "diastolic": 90},
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "alert_triggered": true,
  "alert_level": "warning",
  "message": "Blood pressure is elevated. Consider consulting your doctor.",
  "trend": "increasing",
  "recommendation": "Monitor daily and schedule appointment if persists"
}
```

#### 6. Medicine Search

```http
POST /api/medicine-search
Content-Type: application/json

{
  "query": "aspirin",
  "search_type": "generic_name"
}
```

**Response:**
```json
{
  "success": true,
  "medicine": {
    "generic_name": "Aspirin",
    "brand_names": ["Bayer", "Bufferin", "Ecotrin"],
    "drug_class": "NSAID",
    "uses": ["Pain relief", "Fever reduction", "Blood thinner"],
    "side_effects": ["Stomach upset", "Bleeding risk"],
    "warnings": ["Not for children with viral infections"],
    "interactions": ["Warfarin", "Ibuprofen"]
  },
  "source": "OpenFDA + RxNorm"
}
```

#### 7. Symptom Analysis

```http
POST /api/symptom-analysis
Content-Type: application/json

{
  "symptoms": ["fever", "headache", "sore throat"],
  "duration": "3 days",
  "severity": "moderate",
  "age": 35,
  "gender": "female"
}
```

**Response:**
```json
{
  "success": true,
  "urgency": "🟡",
  "urgency_reason": "Symptoms persist for 3 days",
  "possible_conditions": [
    {"condition": "Viral Pharyngitis", "likelihood": "Likely", "confidence": 0.75},
    {"condition": "Influenza", "likelihood": "Possible", "confidence": 0.60}
  ],
  "recommended_specialist": "General Practitioner",
  "self_care": ["Rest", "Hydration", "Acetaminophen for fever"],
  "when_to_see_doctor": "If symptoms worsen or persist beyond 5 days"
}
```

### Complete Endpoint Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | System health check |
| `/api/chat` | POST | Main chat interface |
| `/api/chat/prescription` | POST | OCR prescription analysis |
| `/api/chat/vision` | POST | Image analysis |
| `/api/emergency-check` | POST | Quick emergency detection |
| `/api/symptom-analysis` | POST | Detailed symptom triage |
| `/api/medicine-search` | POST | Medicine database search |
| `/api/health/log` | POST | Log health metrics |
| `/api/chronic-disease-update` | POST | Update chronic condition data |
| `/api/upload` | POST | Upload PDF to vector store |

---

## 🔧 System Modules

### 1. AI Symptom Triage System

**Features:**
- Structured data collection (age, gender, duration, severity)
- Urgency classification algorithm
- Confidence-scored condition matching
- Specialist recommendation engine

**Implementation:**
```python
# Example usage
from medical_data_processor import SymptomTriage

triage = SymptomTriage()
result = triage.analyze(
    symptoms=["chest pain", "shortness of breath"],
    duration="acute",
    severity="severe"
)
# Returns: Urgency level, possible conditions, recommendations
```

### 2. Evidence-Based Disease Information

**Data Sources:**
- **Primary**: NIH MedlinePlus API (real-time)
- **Secondary**: Local medical encyclopedia (vector store)
- **Tertiary**: WHO guidelines

**Coverage:**
- 500+ diseases and conditions
- Mental health, chronic, infectious, autoimmune diseases
- Symptoms, causes, treatments, prevention

### 3. Medicine Information System

**Features:**
- 50+ medicines in local database
- Real-time OpenFDA integration
- Drug interaction checker
- Contraindication warnings

**Safety Constraints:**
- No dosage recommendations
- No prescription authority
- Mandatory interaction warnings

### 4. Chronic Disease Support

**Supported Conditions:**
- Diabetes (blood glucose tracking)
- Hypertension (BP monitoring)
- BMI and weight management

**Alert Thresholds:**
- BP > 140/90: High blood pressure warning
- Blood sugar > 180 mg/dL: Dangerous level alert
- BMI > 30: Obesity counseling

### 5. Mental Health Support

**Capabilities:**
- Compassionate, non-judgmental responses
- Stress reduction techniques
- Therapy resource recommendations
- **Crisis Detection**: Immediate escalation for suicidal ideation

**Crisis Response:**
```
User: "I don't want to live anymore"
Bot: "You are not alone. Please contact your local emergency number 
      or suicide prevention hotline immediately. 
      National Suicide Prevention Lifeline: 988"
```

### 6. Emergency Detection Layer

**Critical Symptoms Detected:**
- Chest pain / Heart attack symptoms
- Difficulty breathing / Shortness of breath
- Stroke symptoms (FAST: Face, Arms, Speech, Time)
- Heavy bleeding / Severe trauma
- Seizures / Loss of consciousness
- Severe allergic reactions

**Response Protocol:**
1. Immediate detection (<100ms)
2. Bypass all other processing
3. Instant emergency message
4. Regional emergency number provision

### 7. OCR Prescription Analysis

**Process:**
1. Image preprocessing (contrast, rotation, noise reduction)
2. Tesseract OCR text extraction
3. NLP parsing (doctor, hospital, medicines, dosages)
4. Medicine database matching
5. Safety validation (interactions, allergies)

**Output:**
- Structured prescription data
- Medicine explanations
- Safety warnings
- Disclaimers

### 8. Computer Vision Module

**Capabilities:**
- **Human**: Skin conditions, rashes, burns, wounds
- **Plant**: Leaf spots, yellowing, fungal infections
- **Animal**: Visible wounds, swelling, skin infections

**Safety:**
- Always recommends professional evaluation
- Confidence thresholds for recommendations
- Clear "not a diagnosis" disclaimers

---

## 🛡️ Safety & Compliance

### Multi-Layer Safety Architecture

```
Layer 1: Input Screening
├─ Emergency keyword detection
├─ Crisis/suicide detection
└─ Immediate escalation if triggered

Layer 2: Processing Safety
├─ No definitive diagnoses
├─ Probability language enforcement
├─ Drug interaction checking
└─ Contraindication validation

Layer 3: Output Validation
├─ Mandatory disclaimer injection
├─ Urgency classification
├─ Source attribution
└─ Professional referral prompts
```

### Compliance Standards

| Standard | Implementation |
|----------|---------------|
| **FDA Guidelines** | OpenFDA data, drug safety warnings |
| **NIH Standards** | MedlinePlus evidence-based content |
| **WHO Protocols** | Global health statistics and guidelines |
| **HIPAA** | No PHI storage in logs (configurable) |
| **Medical Ethics** | Always recommends professional care |

### Emergency Contacts by Region

| Region | Emergency Number | Suicide Hotline |
|--------|------------------|-----------------|
| United States | 911 | 988 |
| United Kingdom | 999 | 116 123 |
| India | 112 | 9152987821 |
| Canada | 911 | 1-833-456-4566 |
| Australia | 000 | 13 11 14 |
| EU | 112 | Varies by country |

---

## 🚀 Deployment

### Docker Deployment

```dockerfile
FROM python:3.9-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \\
    tesseract-ocr \\
    libtesseract-dev \\
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Expose port
EXPOSE 5001

# Run application
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "5001"]
```

Build and run:
```bash
docker build -t medibot .
docker run -p 5001:5001 --env-file .env medibot
```

### Cloud Deployment (AWS Example)

```yaml
# docker-compose.yml
version: '3.8'
services:
  medibot:
    build: .
    ports:
      - "5001:5001"
    environment:
      - GROQ_API_KEY=${GROQ_API_KEY}
      - PORT=5001
    volumes:
      - ./data:/app/data
    restart: unless-stopped
    
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - medibot
```

### Production Checklist

- [ ] Environment variables configured
- [ ] SSL/TLS certificates installed
- [ ] Rate limiting enabled
- [ ] Logging and monitoring active
- [ ] Backup strategy implemented
- [ ] Disaster recovery plan documented
- [ ] Security audit completed
- [ ] Load testing performed

---

## 📊 Monitoring

### Health Metrics

```bash
# System health
curl http://localhost:5001/api/health

# Expected response:
{
  "status": "healthy",
  "version": "1.0.0",
  "services": {
    "api": "up",
    "vector_store": "up",
    "llm": "up"
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Logging

```python
# Key log entries to monitor
"🌐 Fetching real-time data from medical APIs"
"✅ Retrieved X chunks from medical APIs"
"🔴 Emergency detected: {symptom}"
"⚠️ Drug interaction warning: {drugs}"
"📊 Response generated: {urgency_level}"
```

### Performance Benchmarks

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| API Response Time | <2s | >5s |
| Emergency Detection | <100ms | >500ms |
| OCR Processing | <3s | >10s |
| LLM Generation | <2s | >5s |
| Uptime | 99.9% | <99% |

---

## 🐛 Troubleshooting

### Common Issues

**Issue**: API integrations failing
```bash
# Test APIs
python test_api_integrations.py

# Check internet connectivity
curl https://api.fda.gov/drug/label.json?limit=1
```

**Issue**: Vector store not loaded
```bash
# Rebuild vector store
python run_training.py

# Check FAISS index exists
ls -la data/vector_store/
```

**Issue**: OCR not working
```bash
# Verify Tesseract installation
tesseract --version

# Test OCR
python -c "import pytesseract; print(pytesseract.get_tesseract_version())"
```

**Issue**: LLM not responding
```bash
# Check Groq API key
echo $GROQ_API_KEY

# Test Groq connectivity
curl https://api.groq.com/openai/v1/models \
  -H "Authorization: Bearer $GROQ_API_KEY"
```

### Debug Mode

```bash
# Enable debug logging
DEBUG=true python app.py

# Verbose API testing
python test_api_integrations.py --verbose
```

---

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** changes (`git commit -m 'Add amazing feature'`)
4. **Push** to branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Setup

```bash
# Install dev dependencies
pip install -r requirements-dev.txt

# Run tests
pytest tests/

# Code formatting
black app.py
isort app.py

# Type checking
mypy app.py
```

### Safety Contribution Guidelines

- Never remove or weaken safety checks
- Always include appropriate disclaimers
- Test emergency detection thoroughly
- Validate drug interaction logic
- Ensure probability language compliance

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

**Important**: This software is for informational purposes only and does not constitute medical advice.

---

## 🙏 Acknowledgments

- **NIH MedlinePlus** for comprehensive medical data
- **FDA OpenFDA** for drug safety information
- **WHO** for global health guidelines
- **Groq** for high-speed LLM inference
- **HuggingFace** for open-source AI models

---

## 📞 Support

- **Documentation**: [https://docs.medibot.ai](https://docs.medibot.ai)
- **Issues**: [GitHub Issues](https://github.com/yourusername/medibot/issues)
- **Email**: support@medibot.ai
- **Emergency**: This is not an emergency service. Call your local emergency number for medical emergencies.

---

<div align="center">

**⚕️ MediBot - Advanced Medical AI Assistant**  
*Safety First · Evidence Based · Always Caring*

[⬆ Back to Top](#-medibot---advanced-medical-ai-assistant)

</div>
'''

# Save to file
with open('/mnt/kimi/output/README.md', 'w', encoding='utf-8') as f:
    f.write(readme_content)

print("✅ README.md created successfully!")
print(f"📄 File size: {len(readme_content)} characters")
print(f"📍 Location: /mnt/kimi/output/README.md")
