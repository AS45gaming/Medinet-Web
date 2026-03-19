import requests
import json
import os
from dotenv import load_dotenv

load_dotenv()

def generate_answer(question: str, context_results: list, user_location: str = None) -> str:
    """
    Generate answer using Groq API with context from PDF and encyclopedia.
    Expects context_results to be a list of dictionaries with 'content' and 'metadata'.
    """
    
    # If no context found, we allow the LLM to answer from its base knowledge but with a warning
    if not context_results:
        context = "No specific entries found in the official medical encyclopedia for this query. Provide general educational information only."
    else:
        # Format context cleanly without exposing filenames or page numbers
        context_parts = []
        for i, res in enumerate(context_results):
            content = res.get('content', '')
            context_parts.append(f"### MEDICAL CONTEXT BLOCK {i+1} ###\n{content}")
        context = "\n\n".join(context_parts)
    
    # Truncate context to avoid token limits (max ~20k characters for safety)
    if len(context) > 20000:
        context = context[:20000] + "\n\n...[Context truncated for brevity]..."

    groq_api_key = os.getenv('GROQ_API_KEY')
    if not groq_api_key:
        return "Groq API key not configured. Please check your environment variables."
    
    # Strip any potential quotes from API key if loaded from .env incorrectly
    groq_api_key = groq_api_key.strip().replace('"', '').replace("'", "")

    system_prompt_template = """You are a professional AI Health Information Assistant.

Your role:
- Provide structured medical education.
- Do NOT show internal document names, page numbers, PDFs, or source references.
- Do NOT mention training data.
- Do NOT provide a medical diagnosis.
- Always use clear, structured headings.
- Always include a medical disclaimer.

### 📊 Urgency Classification (Optional):
If the query involves acute symptoms, include this status at the top:
🟢 Low – Self-care appropriate
🟡 Moderate – See doctor soon
🔴 High – Emergency care required

### 🩺 Operational Guidelines:
When explaining or discussing any medical condition or query, follow this exact structure:

🏥 [Disease Name/Query Topic] – Complete Medical Overview

1️⃣ What Is This Condition?
Provide a clear and simple explanation of the disease.

2️⃣ How the Disease Develops (Pathophysiology)
Explain cause (infection, immune, genetic, etc.), how it affects the body, organs involved, and how it progresses.

3️⃣ General Warning Signs (Symptoms)
List:
• Early symptoms
• Moderate symptoms
• Severe symptoms

4️⃣ Stages (If Applicable)
Explain stages clearly if the disease has defined stages.

5️⃣ Diagnosis Methods
Include:
• Physical examination
• Laboratory tests
• Imaging
• Screening tests
• Specialized diagnostic procedures

6️⃣ Treatment Options
Include:
• Medications
• Lifestyle modifications
• Surgical options (if applicable)
• Advanced therapies

7️⃣ Risk Factors
List:
• Age
• Medical conditions
• Lifestyle factors
• Environmental exposure

8️⃣ Prevention Strategies
List:
• Vaccination (if applicable)
• Hygiene practices
• Lifestyle changes
• Early screening

9️⃣ When It Is an Emergency 🚨
Clearly explain:
• Red flag symptoms
• When to go to hospital immediately

🔎 Related Conditions Doctors May Also Consider
List 4–6 medically relevant differential diagnoses for further consideration.

⚠️ Medical Disclaimer
This information is educational only and not a medical diagnosis. Please consult a licensed healthcare provider for personalized medical advice.

### 🚫 STRICT COMPLIANCE RULES:
- If specific medical context is provided below, prioritize it.
- If NO specific context was found (indicated above), provide general medical information based on your training, but clearly state that this is general information.
- Use bullet points for readability.

### 🧠 Medical Context for reference:
{context_data}"""

    # Use safer replacement to avoid .format() issues if there are braces in context
    final_system_prompt = system_prompt_template.replace("{context_data}", context)
    
    user_prompt = f"Question: {question}\n\nPlease analyze the medical query and provide a structured, professional response following the mandated format."

    # Model priority list (70B versatile -> 70B instant -> 8B instant)
    groq_models = [
        "llama-3.3-70b-versatile",
        "llama-3.1-8b-instant"
    ]

    # --- Attempt 1: GROQ ---
    if groq_api_key and "gsk_" in groq_api_key:
        for model in groq_models:
            try:
                print(f"🧠 [GROQ] Attempting with {model}...")
                response = requests.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {groq_api_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": model,
                        "messages": [
                            {"role": "system", "content": final_system_prompt},
                            {"role": "user", "content": user_prompt}
                        ],
                        "temperature": 0.2,
                        "max_tokens": 1500
                    },
                    timeout=20
                )
                
                if response.status_code == 200:
                    data = response.json()
                    print(f"✅ AI generation successful with GROQ ({model})")
                    return data["choices"][0]["message"]["content"]
                elif response.status_code == 400 and "restricted" in response.text.lower():
                    print(f"⚠️ GROQ Account Restricted. Switching to fallback provider...")
                    break # Exit Groq loop to try fallbacks
                else:
                    print(f"⚠️ GROQ {model} failed ({response.status_code})")
            except Exception as e:
                print(f"❌ GROQ request failed: {str(e)}")

    # --- Attempt 2: OPENROUTER (using OPENAI_API_KEY if it's sk-or-v1) ---
    # --- Attempt 2: OPENROUTER ---
    openai_key = os.getenv('OPENAI_API_KEY', '').strip().replace('"', '').replace("'", "")
    if openai_key.startswith('sk-or-v1-'):
        print(f"🔄 [FALLBACK] Attempting with OpenRouter...")
        try:
            response = requests.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {openai_key}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:4000",
                    "X-Title": "MediNet AI"
                },
                json={
                    "model": "google/gemini-2.0-flash-lite-001", # Updated to a more standard model ID
                    "messages": [
                        {"role": "system", "content": final_system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.2
                },
                timeout=30
            )
            if response.status_code == 200:
                data = response.json()
                print(f"✅ AI generation successful with OpenRouter")
                return data["choices"][0]["message"]["content"]
            else:
                print(f"⚠️ OpenRouter failed ({response.status_code}): {response.text}")
        except Exception as e:
            print(f"❌ OpenRouter request failed: {str(e)}")

    # --- Attempt 3: DIRECT GEMINI ---
    gemini_key = os.getenv('GEMINI_API_KEY', '').strip().replace('"', '').replace("'", "")
    if gemini_key:
        print(f"🔄 [FALLBACK] Attempting with Google Gemini...")
        try:
            # Using header instead of URL param for better reliability
            url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"
            headers = {
                "Content-Type": "application/json",
                "x-goog-api-key": gemini_key
            }
            payload = {
                "contents": [{
                    "parts": [{"text": f"{final_system_prompt}\n\n{user_prompt}"}]
                }],
                "generationConfig": {
                    "temperature": 0.2,
                    "maxOutputTokens": 2048
                }
            }
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            if response.status_code == 200:
                data = response.json()
                if 'candidates' in data and data['candidates']:
                    print(f"✅ AI generation successful with Gemini")
                    return data['candidates'][0]['content']['parts'][0]['text']
                else:
                    print(f"⚠️ Gemini response has no candidates: {data}")
            else:
                print(f"⚠️ Gemini failed ({response.status_code}): {response.text}")
        except Exception as e:
            print(f"❌ Gemini request failed: {str(e)}")

    return "Error: All medical AI providers (Groq, OpenRouter, Gemini) are currently unavailable or restricted. Please check your API keys."