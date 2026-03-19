# Medical Chatbot API Integration Guide

## 🌐 Live Medical Data Sources

Your chatbot now integrates with **4 trusted, free medical APIs** to provide real-time, evidence-based information:

### 1️⃣ **MedlinePlus Connect API (NIH)** ✅ BEST FOR DISEASES
- **Source**: National Institutes of Health
- **URL**: https://connect.medlineplus.gov/service
- **What it provides**:
  - Comprehensive disease descriptions
  - Symptoms and causes
  - Treatment information
  - Prevention strategies
- **API Key**: ❌ Not required
- **Rate Limit**: No strict limit
- **Quality**: ⭐⭐⭐⭐⭐ (Highest quality, peer-reviewed)

### 2️⃣ **OpenFDA Drug Label API** ✅ BEST FOR MEDICINES
- **Source**: U.S. Food and Drug Administration
- **URL**: https://api.fda.gov/drug/label.json
- **What it provides**:
  - Brand and generic names
  - Indications and usage
  - Dosage information (general)
  - Warnings and contraindications
  - Side effects (adverse reactions)
  - Drug interactions
  - Pregnancy/pediatric safety
  - Storage instructions
- **API Key**: ❌ Not required (optional for higher limits)
- **Rate Limit**: 240 requests/minute (1000/hour without key)
- **Quality**: ⭐⭐⭐⭐⭐ (Official FDA data)

### 3️⃣ **RxNorm API (NLM)** ✅ BEST FOR DRUG STANDARDIZATION
- **Source**: U.S. National Library of Medicine
- **URL**: https://rxnav.nlm.nih.gov/REST
- **What it provides**:
  - Generic to brand name mapping
  - Drug classification
  - Related medications
  - Standardized drug identifiers (RxCUI)
- **API Key**: ❌ Not required
- **Rate Limit**: 20 requests/second
- **Quality**: ⭐⭐⭐⭐⭐ (Medical standard)

### 4️⃣ **WHO Global Health Observatory** ✅ FOR STATISTICS
- **Source**: World Health Organization
- **URL**: https://ghoapi.azureedge.net/api
- **What it provides**:
  - Global disease prevalence
  - Health statistics by country
  - Outbreak data
- **API Key**: ❌ Not required
- **Rate Limit**: Generous
- **Quality**: ⭐⭐⭐⭐ (Global authority)

---

## 🔥 How It Works

### Query Flow:
```
User Query → Emergency/Crisis Check → API Detection → Live API Fetch → Vector Store Search → Combine Results → RAG Generation → Safety Checks → Response
```

### Example: Medicine Query
**User asks**: "What is aspirin used for?"

1. **API Detection**: Identifies as medicine query
2. **OpenFDA Call**: Fetches official FDA drug label for aspirin
3. **RxNorm Call**: Gets generic/brand mapping
4. **Vector Store**: Searches local encyclopedia
5. **Combine**: Merges API data (prioritized) + vector store
6. **RAG**: Generates comprehensive answer with all sources
7. **Safety**: Adds disclaimer: "Do not start or stop medication without consulting a doctor"

### Example: Disease Query
**User asks**: "What are the symptoms of diabetes?"

1. **API Detection**: Identifies as disease query
2. **MedlinePlus Call**: Fetches NIH disease information
3. **Vector Store**: Searches local medical encyclopedia
4. **Combine**: Merges NIH data + local knowledge
5. **RAG**: Generates evidence-based answer
6. **Safety**: Adds disclaimer + urgency classification

---

## 📊 Response Enhancement

### Before (Vector Store Only):
```json
{
  "answer": "Based on medical encyclopedia...",
  "relevant_chunks": 5,
  "sources": ["Local PDF"]
}
```

### After (API + Vector Store):
```json
{
  "answer": "According to NIH MedlinePlus and FDA...",
  "relevant_chunks": 8,
  "api_sources_used": 2,
  "data_sources": {
    "vector_store": 5,
    "live_apis": 3,
    "total": 8
  },
  "sources": ["NIH MedlinePlus", "FDA Drug Database", "Local Encyclopedia"]
}
```

---

## 🚀 Benefits

### ✅ Real-Time Accuracy
- Always up-to-date information from official sources
- No need to manually update PDFs for drug approvals/recalls

### ✅ Authoritative Sources
- NIH, FDA, NLM are the gold standard in medical information
- Increases user trust and safety

### ✅ Comprehensive Coverage
- Combines official API data with your custom medical encyclopedia
- Fills gaps in local knowledge base

### ✅ Intelligent Caching
- API responses are cached in memory
- Reduces redundant API calls
- Faster response times for repeated queries

---

## 🔧 Configuration

### Optional: Get FDA API Key (for higher limits)
1. Visit: https://open.fda.gov/apis/authentication/
2. Register for free
3. Add to `.env`:
   ```
   FDA_API_KEY=your_key_here
   ```

### Rate Limits (without API keys):
- **OpenFDA**: 240 requests/minute, 1000/hour
- **MedlinePlus**: No strict limit
- **RxNorm**: 20 requests/second
- **WHO**: Generous limits

For a production chatbot with high traffic, consider:
- Implementing Redis cache (persistent)
- Rate limiting on your end
- Registering for FDA API key

---

## 🧪 Testing

### Test Disease Query:
```bash
curl -X POST http://localhost:5001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What is diabetes?"}'
```

### Test Medicine Query:
```bash
curl -X POST http://localhost:5001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What is metformin used for?"}'
```

### Check API Integration:
Look for these logs:
```
🌐 Fetching real-time data from medical APIs for: diabetes
✅ Retrieved 2 chunks from medical APIs
   📚 NIH MedlinePlus: 3 entries
📊 Combined 2 API chunks + 5 vector chunks
```

---

## 📈 Future Enhancements

### Potential Additions:
1. **DrugBank API** (requires license for full data)
2. **PubMed API** (research papers)
3. **ICD-10 Code Lookup** (disease classification)
4. **Clinical Trials API** (ongoing research)
5. **Persistent Redis Cache** (for production)

---

## ⚠️ Important Notes

### API Limitations:
- APIs may have downtime (fallback to vector store)
- Some queries may not return results (use local data)
- Rate limits apply (caching helps)

### Safety:
- All API data still goes through safety disclaimers
- Emergency/crisis detection happens BEFORE API calls
- Medicine queries always include "Do not start/stop medication" warning

### Privacy:
- No user data is sent to APIs
- Only the search query is transmitted
- All APIs are public, no authentication required

---

## 🎯 Summary

Your chatbot now has **hybrid intelligence**:
- **Local Knowledge**: Your custom medical encyclopedia (vector store)
- **Live Data**: Real-time information from NIH, FDA, NLM, WHO
- **Smart Routing**: Automatically selects best sources for each query
- **Safety First**: All responses include appropriate disclaimers

This makes your chatbot significantly more accurate, trustworthy, and comprehensive than relying on PDFs alone! 🚀
