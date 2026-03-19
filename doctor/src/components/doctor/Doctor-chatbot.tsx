
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, Variants } from "framer-motion";
import * as tf from "@tensorflow/tfjs";
import * as use from "@tensorflow-models/universal-sentence-encoder";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { Resizable } from "react-resizable";
import {
  Heart, Send, X, Upload, User, Loader2, Mic, MicOff, Sparkles, Copy, RotateCcw,
  Stethoscope, AlertTriangle, ClipboardList, Pill, Calendar, Brain, Activity, Shield, Trash2, Info, Moon, Sun,
  MessageCircle
} from "lucide-react";

// API Configuration
const MAIN_SERVER_URL = "http://localhost:8000";
const PYTHON_API_URL = "http://localhost:5000";
const CANCER_API_URL = "http://localhost:5003";

// Service status check
const checkServiceStatus = async () => {
  const services = [
    { name: "Main Server", url: MAIN_SERVER_URL },
    { name: "Python AI", url: PYTHON_API_URL },
    { name: "Cancer Detection", url: CANCER_API_URL }
  ];

  const status = await Promise.allSettled(
    services.map(async service => {
      try {
        const response = await fetch(`${service.url}/health`, { 
          method: 'GET',
          signal: AbortSignal.timeout(3000)
        });
        return { ...service, status: response.ok ? 'online' : 'error' };
      } catch {
        return { ...service, status: 'offline' };
      }
    })
  );

  return status;
};

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || "";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent";
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const CLINICAL_TABLES_URL = "https://clinicaltables.nlm.nih.gov/api/conditions/v3/search";
const OPENFDA_DRUG_LABEL_URL = "https://api.fda.gov/drug/label.json";
const OPENFDA_DRUG_EVENT_URL = "https://api.fda.gov/drug/event.json";
const MYHEALTHFINDER_URL = "https://odphp.health.gov/myhealthfinder/api/v4/myhealthfindersearch.json";
const PUBMED_API_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi";
const WHO_HEALTH_TOPICS_URL = "https://www.who.int/data/gho/data/themes/topics";

// Types
type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
  status?: "sending" | "success" | "error";
  options?: {
    text: string;
    action: () => void;
    icon?: React.ReactNode;
  }[];
};

type ButtonProps = {
  variant?: "default" | "medical" | "ghost" | "outline" | "pill";
  size?: "default" | "sm" | "icon";
  className?: string;
  onClick?: () => void;
  children?: React.ReactNode;
  disabled?: boolean;
  icon?: React.ReactNode;
  "aria-label"?: string;
};

type TooltipProps = {
  content: string;
  children: React.ReactNode;
};

type AvatarProps = {
  variant?: "user" | "medical";
  className?: string;
  children: React.ReactNode;
  status?: "online" | "offline";
};

// Medical Intents
const MEDICAL_INTENTS = {
  SYMPTOM_ANALYSIS: "symptom_analysis",
  PRESCRIPTION_SUGGESTION: "prescription_suggestion",
  LAB_REPORT_ANALYSIS: "lab_report_analysis",
  DISEASE_INFO: "disease_info",
  RESEARCH_UPDATE: "research_update",
  DRUG_INFO: "drug_info",
  CLINICAL_GUIDELINES: "clinical_guidelines",
  GENERAL_MEDICAL: "general_medical",
  UNRELATED: "unrelated",
};

// Symptom Keywords
const SYMPTOM_KEYWORDS = {
  fever: ["fever", "temperature", "hot", "warm", "feever", "feverish"],
  pain: ["pain", "hurt", "ache", "sore", "tender", "pane"],
  cough: ["cough", "coughing", "hack", "coff", "couph"],
  headache: ["headache", "migraine", "head pain", "headake", "hedache"],
  nausea: ["nausea", "sick", "queasy", "vomit", "throw up"],
  dizziness: ["dizzy", "lightheaded", "vertigo", "dizzyness", "diziness"],
  fatigue: ["fatigue", "tired", "weak", "exhausted"],
  breath: ["short of breath", "difficulty breathing", "dyspnea", "breathless", "brething"],
  diarrhea: ["diarrhea", "loose motion", "runs", "diarrea", "diarea"],
  vomiting: ["vomiting", "puking", "throwing up", "vommiting", "vometing"],
  rash: ["rash", "red spots", "itching skin"],
  swelling: ["swelling", "puffy", "edema", "sweling", "swellling"],
  chest_pain: ["chest pain", "heart pain", "chest tightness"],
  abdominal_pain: ["stomach pain", "belly ache", "abdominal pain"],
  back_pain: ["back pain", "backache"],
  joint_pain: ["joint pain", "arthritis pain"],
};

// System Prompt
const SYSTEM_PROMPT = `
You are DoctorAI, an advanced AI assistant designed for physicians in their dashboard.
You provide evidence-based support for symptom analysis, diagnostic suggestions, treatment recommendations including medication prescriptions, lab/test report analysis, disease information, latest research updates, medical innovations, clinical guidelines, drug details (usage, interactions, side effects), and quick references for clinical decisions.
Always base responses on current medical knowledge and APIs provided. Remind users that AI suggestions are for reference only and not a substitute for professional medical judgment or patient examination.
Integrate data from APIs where relevant: Use Clinical Tables for conditions, OpenFDA for drugs, PubMed for research, WHO for global health topics.
Be tolerant of spelling and grammar mistakes in queries. Focus on medical intent.
For prescriptions, suggest options with dosages, but emphasize verification and patient-specific factors.
For lab analysis, highlight abnormal values and possible implications.
`;

// Constants
const medicalQuickSuggestions = [
  "Analyze symptoms: headache, fever",
  "Suggest treatment for hypertension",
  "Analyze blood test report",
  "Latest research on COVID-19",
  "Drug info: ibuprofen",
  "Clinical guidelines for diabetes",
  "Prescribe for common cold",
  "Info on Alzheimer's disease",
];

// Utility Functions
function cleanResponse(text: string): string {
  return text.replace(/\n{3,}/g, "\n\n").trim();
}

function isMedicalQuery(query: string): boolean {
  const medicalKeywords = [
    "cancer", "disease", "symptom", "diagnosis", "treatment", "prescription", "medication",
    "lab", "test", "report", "research", "guideline", "innovation", "drug", "interaction",
    "side effect", "fever", "pain", "diabetes", "hypertension", "asthma", "arthritis",
    "migraine", "depression", "allergies", "flu", "cardiology", "dermatology", "neurology",
    "pediatrics", "orthopedics", "gynecology", "dentistry", "ophthalmology", "chest",
    "cough", "infection", "injury", "surgery", "blood", "heart", "lung", "skin", "bone",
    "muscle", "headache", "vaccine", "therapy", "mental health", "nutrition", "diet",
    "exercise", "checkup", "screening",
  ];
  const lowerQuery = query.toLowerCase();
  return (
    medicalKeywords.some((keyword) => lowerQuery.includes(keyword)) ||
    Boolean(lowerQuery.match(/(health|medical|diagnosis|treatment|research|guideline)/i))
  );
}

function correctMedicalTypos(text: string): string {
  const commonTypos: { [key: string]: string } = {
    hedake: "headache", headake: "headache", hedache: "headache",
    fver: "fever", feever: "fever", pian: "pain", pane: "pain",
    cof: "cough", coff: "cough", couph: "cough", medcin: "medicine",
    medicin: "medicine", medecine: "medicine", diagnos: "diagnosis",
    diag: "diagnosis", treatmnt: "treatment", prescribe: "prescribe",
    labratory: "laboratory", reserch: "research", guidline: "guideline",
    "sid effect": "side effect", interacton: "interaction", doctr: "doctor",
    docter: "doctor", dctor: "doctor", emergancy: "emergency",
    emergeny: "emergency", emrgency: "emergency", brething: "breathing",
    breathng: "breathing", alergy: "allergy", alergie: "allergy",
    alergies: "allergies", diarhea: "diarrhea", diarrea: "diarrhea",
    diarea: "diarrhea", vomting: "vomiting", vommiting: "vomiting",
    vometing: "vomiting", dizines: "dizziness", dizzyness: "dizziness",
    diziness: "dizziness", rash: "rash", sweling: "swelling",
    swellling: "swelling", opthalmology: "ophthalmology",
    opthomology: "ophthalmology", occurence: "occurrence",
    pruitus: "pruritus", saggital: "sagittal", resistence: "resistance",
    absces: "abscess", adolecence: "adolescence", alimentaton: "alimentation",
    alopecea: "alopecia", alzheimers: "alzheimer", annalyze: "analyze",
    aneurism: "aneurysm", anorxia: "anorexia", arhythmia: "arrhythmia",
    ascitis: "ascites", diabetis: "diabetes", diabeties: "diabetes",
    hypertention: "hypertension", hipertension: "hypertension",
    astma: "asthma", ashtma: "asthma", arthritus: "arthritis",
    migrane: "migraine", depresion: "depression", flue: "flu",
    pnuemonia: "pneumonia", neumonia: "pneumonia",
    apendicitis: "appendicitis", appendecitis: "appendicitis",
  };

  let correctedText = text.toLowerCase();
  Object.keys(commonTypos).forEach((typo) => {
    const regex = new RegExp(`\\b${typo}\\b`, "gi");
    correctedText = correctedText.replace(regex, commonTypos[typo]);
  });
  return correctedText;
}

async function isMedicalQueryWithTF(text: string): Promise<boolean> {
  const isMedicalByKeywords = isMedicalQuery(text);
  try {
    await tf.ready();
    const model = await use.load();
    const medicalReferences = [
      "Analyze symptoms: headache and fever",
      "Suggest prescription for hypertension",
      "Analyze lab report: high glucose",
      "Latest research on Alzheimer's",
      "Drug interactions for ibuprofen",
      "Clinical guidelines for asthma",
      "Treatment protocol for diabetes",
      "Side effects of metformin",
      "Diagnostic suggestions for chest pain",
      "New innovations in cardiology",
    ];
    const nonMedicalReferences = [
      "What is the weather today",
      "How to cook pasta",
      "Best movies to watch",
      "Sports news update",
      "How to learn programming",
    ];
    const embeddings = await model.embed([
      text,
      ...medicalReferences,
      ...nonMedicalReferences,
    ]);
    const inputEmbedding = embeddings.slice([0, 0], [1, -1]);
    const referenceEmbeddings = embeddings.slice(
      [1, 0],
      [medicalReferences.length + nonMedicalReferences.length, -1]
    );
    const similarity = tf.matMul(inputEmbedding, referenceEmbeddings, false, true).dataSync();
    let medicalSimilarity = 0;
    let nonMedicalSimilarity = 0;
    for (let i = 0; i < medicalReferences.length; i++) {
      medicalSimilarity += similarity[i];
    }
    for (let i = medicalReferences.length; i < similarity.length; i++) {
      nonMedicalSimilarity += similarity[i];
    }
    medicalSimilarity /= medicalReferences.length;
    nonMedicalSimilarity /= nonMedicalReferences.length;
    return medicalSimilarity > nonMedicalSimilarity || isMedicalByKeywords;
  } catch (error) {
    console.error("TensorFlow model error:", error);
    return isMedicalByKeywords;
  }
}

async function fetchClinicalConditions(query: string): Promise<string> {
  try {
    const response = await fetch(`${CLINICAL_TABLES_URL}?terms=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error("Clinical Tables API error");
    const data = await response.json();
    return data[3].map((condition: any) => condition[0]).join("\n• ") || "No conditions found.";
  } catch (error) {
    console.error("Clinical Tables fetch error:", error);
    return "";
  }
}

async function fetchDrugInfo(drug: string): Promise<string> {
  try {
    const response = await fetch(
      `${OPENFDA_DRUG_LABEL_URL}?search=openfda.brand_name.exact:"${encodeURIComponent(drug)}"&limit=1`
    );
    if (!response.ok) throw new Error("OpenFDA API error");
    const data = await response.json();
    if (data.results && data.results[0]) {
      const info = data.results[0];
      return `Drug Info from FDA:\nDescription: ${info.description || "N/A"}\nIndications: ${info.indications_and_usage || "N/A"}\nWarnings: ${info.warnings || "N/A"}\nDosage: ${info.dosage_and_administration || "N/A"}\nInteractions: ${info.drug_interactions || "N/A"}\nSide Effects: ${info.adverse_reactions || "N/A"}\n\n`;
    }
    return "";
  } catch (error) {
    console.error("OpenFDA fetch error:", error);
    return "";
  }
}

async function fetchDrugEvents(drug: string): Promise<string> {
  try {
    const response = await fetch(
      `${OPENFDA_DRUG_EVENT_URL}?search=patient.drug.medicinalproduct:${encodeURIComponent(drug)}&limit=5`
    );
    if (!response.ok) throw new Error("OpenFDA Event API error");
    const data = await response.json();
    return data.results
      ? data.results
          .map(
            (event: any) =>
              `Event: ${event.primarysource.reportercountry || "N/A"} - Reaction: ${event.patient.reaction[0].reactionmeddrapt || "N/A"}`
          )
          .join("\n")
      : "";
  } catch (error) {
    console.error("OpenFDA Event fetch error:", error);
    return "";
  }
}

async function fetchHealthTopic(topic: string): Promise<string> {
  try {
    const response = await fetch(`${MYHEALTHFINDER_URL}?keyword=${encodeURIComponent(topic)}`);
    if (!response.ok) throw new Error("MyHealthfinder API error");
    const data = await response.json();
    return data.Result
      ? data.Result.Items.map((item: any) => `• ${item.Title}: ${item.Description}`).join("\n")
      : "";
  } catch (error) {
    console.error("MyHealthfinder fetch error:", error);
    return "";
  }
}

async function fetchPubMed(query: string): Promise<string> {
  try {
    const response = await fetch(
      `${PUBMED_API_URL}?db=pubmed&term=${encodeURIComponent(query)}&retmax=3&retmode=json`
    );
    if (!response.ok) throw new Error("PubMed API error");
    const data = await response.json();
    return data.esearchresult
      ? `PubMed IDs: ${data.esearchresult.idlist.join(", ")}`
      : "No results.";
  } catch (error) {
    console.error("PubMed fetch error:", error);
    return "";
  }
}

async function fetchWHO(topic: string): Promise<string> {
  try {
    const response = await fetch(`${WHO_HEALTH_TOPICS_URL}`);
    if (!response.ok) throw new Error("WHO API error");
    const data = await response.json();
    return data.topics
      ? data.topics
          .filter((t: any) => t.name.toLowerCase().includes(topic.toLowerCase()))
          .map((t: any) => `• ${t.name}: ${t.description}`)
          .join("\n")
      : "";
  } catch (error) {
    console.error("WHO fetch error:", error);
    return "";
  }
}

// Python API Integration Functions
async function analyzePatientWithPython(patientData: any): Promise<any> {
  try {
    const response = await fetch(`${PYTHON_API_URL}/analyze_patient`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(patientData),
    });
    if (!response.ok) throw new Error("Python API error");
    return await response.json();
  } catch (error) {
    console.error("Python API error:", error);
    return null;
  }
}

async function detectCancerFromImage(imageFile: File): Promise<any> {
  try {
    const formData = new FormData();
    formData.append("image", imageFile);
    
    const response = await fetch(`${CANCER_API_URL}/detect_cancer_image`, {
      method: "POST",
      body: formData,
    });
    if (!response.ok) throw new Error("Cancer detection API error");
    return await response.json();
  } catch (error) {
    console.error("Cancer detection API error:", error);
    return null;
  }
}

async function predictDiseaseWithPython(patientData: any): Promise<any> {
  try {
    const response = await fetch(`${PYTHON_API_URL}/predict_disease`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(patientData),
    });
    if (!response.ok) throw new Error("Disease prediction API error");
    return await response.json();
  } catch (error) {
    console.error("Disease prediction API error:", error);
    return null;
  }
}

async function getTreatmentRecommendations(patientData: any): Promise<any> {
  try {
    const response = await fetch(`${PYTHON_API_URL}/treatment_recommendations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(patientData),
    });
    if (!response.ok) throw new Error("Treatment recommendations API error");
    return await response.json();
  } catch (error) {
    console.error("Treatment recommendations API error:", error);
    return null;
  }
}

async function getAIMedicalAnalysis(query: string, context: string = ""): Promise<any> {
  try {
    // Try main server first
    const response = await fetch(`${MAIN_SERVER_URL}/api/doctor-panel/ai-analysis`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: query,
        context: context
      }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("AI medical analysis API error");
    return await response.json();
  } catch (error) {
    console.error("Main server AI analysis error:", error);
    
    // Fallback to direct Python API
    try {
      console.log("Trying fallback to direct Python API...");
      const pythonResponse = await fetch(`${PYTHON_API_URL}/ai_medical_analysis`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: query,
          context: context
        }),
        signal: AbortSignal.timeout(10000)
      });
      if (!pythonResponse.ok) throw new Error("Python AI analysis API error");
      return await pythonResponse.json();
    } catch (pythonError) {
      console.error("Python API error:", pythonError);
      
      // Final fallback - return a basic response
      return {
        query: query,
        ai_response: `I apologize, but I'm having trouble connecting to the AI services right now. Please ensure:\n\n1. The main server is running on port 8000\n2. The Python AI services are running on ports 5000-5001\n3. Your network connection is stable\n\nFor the query: "${query}", I recommend:\n- Consulting with a healthcare professional\n- Checking vital signs if applicable\n- Seeking immediate medical attention for severe symptoms`,
        timestamp: new Date().toISOString(),
        api_used: 'fallback'
      };
    }
  }
}

async function generateAIResponse(
  userMessage: string,
  contextMessages: Message[] = [],
  intent: string = ""
): Promise<string> {
  const maxRetries = 3;
  let attempts = 0;
  const processedMessage = correctMedicalTypos(userMessage);

  let apiData = "";
  if (intent === MEDICAL_INTENTS.SYMPTOM_ANALYSIS) {
    apiData = await fetchClinicalConditions(processedMessage);
  } else if (
    intent === MEDICAL_INTENTS.DRUG_INFO ||
    intent === MEDICAL_INTENTS.PRESCRIPTION_SUGGESTION
  ) {
    const drugMatch = processedMessage.match(
      /(?:drug|medication|medicine|prescribe|prescription|info on|side effects of) ([\w\s]+)/i
    );
    const drug = drugMatch ? drugMatch[1].trim() : "";
    if (drug) {
      apiData = (await fetchDrugInfo(drug)) + "\nAdverse Events:\n" + (await fetchDrugEvents(drug));
    }
  } else if (
    intent === MEDICAL_INTENTS.DISEASE_INFO ||
    intent === MEDICAL_INTENTS.CLINICAL_GUIDELINES
  ) {
    apiData = (await fetchHealthTopic(processedMessage)) + "\nWHO Info:\n" + (await fetchWHO(processedMessage));
  } else if (intent === MEDICAL_INTENTS.RESEARCH_UPDATE) {
    apiData = await fetchPubMed(processedMessage);
  } else if (intent === MEDICAL_INTENTS.LAB_REPORT_ANALYSIS) {
    apiData = "Lab analysis based on provided values.";
  }

  while (attempts < maxRetries) {
    try {
      const intentContext = intent ? `User's query intent: ${intent}. ` : "";
      let response = await fetch(OPENROUTER_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": typeof window !== "undefined" ? window.location.origin : "",
          "X-Title": "DoctorAIAssistant",
        },
        body: JSON.stringify({
          model: "deepseek/deepseek-chat-v3-0324:free",
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT + intentContext + apiData,
            },
            ...contextMessages.slice(-6).map((msg) => ({
              role: msg.sender === "user" ? "user" : "assistant",
              content: msg.text,
            })),
            { role: "user", content: processedMessage },
          ],
          max_tokens: 800,
          temperature: 0.6,
        }),
      });

      if (!response.ok) {
        console.warn("OpenRouter failed, falling back to Gemini");
        response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: SYSTEM_PROMPT + intentContext + apiData + processedMessage },
                ],
              },
            ],
          }),
        });
        if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);
        const data = await response.json();
        return data.candidates[0].content.parts[0].text || "I couldn't process that request.";
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || "I couldn't process that request.";
    } catch (error) {
      attempts++;
      if (attempts === maxRetries) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempts));
    }
  }
  return "I couldn't process that request. Please try again.";
}

async function classifyMedicalIntent(text: string): Promise<string> {
  const lowerText = text.toLowerCase();
  const researchKeywords = ["research", "update", "innovation", "latest", "new", "study", "pubmed", "who"];
  if (researchKeywords.some((keyword) => lowerText.includes(keyword))) {
    return MEDICAL_INTENTS.RESEARCH_UPDATE;
  }

  const symptomKeywords = Object.values(SYMPTOM_KEYWORDS).flat();
  if (
    symptomKeywords.some((keyword) => lowerText.includes(keyword)) ||
    lowerText.includes("symptom") ||
    lowerText.includes("analyze symptom")
  ) {
    return MEDICAL_INTENTS.SYMPTOM_ANALYSIS;
  }

  const prescriptionKeywords = ["prescribe", "prescription", "treatment", "recommend", "suggest medication", "therapy"];
  if (prescriptionKeywords.some((keyword) => lowerText.includes(keyword))) {
    return MEDICAL_INTENTS.PRESCRIPTION_SUGGESTION;
  }

  const labKeywords = ["lab", "test", "report", "analyze report", "blood test", "results"];
  if (labKeywords.some((keyword) => lowerText.includes(keyword))) {
    return MEDICAL_INTENTS.LAB_REPORT_ANALYSIS;
  }

  const diseaseKeywords = ["disease", "condition", "info on", "about"];
  if (diseaseKeywords.some((keyword) => lowerText.includes(keyword))) {
    return MEDICAL_INTENTS.DISEASE_INFO;
  }

  const drugKeywords = ["drug", "medication", "medicine", "side effect", "interaction", "dosage"];
  if (drugKeywords.some((keyword) => lowerText.includes(keyword))) {
    return MEDICAL_INTENTS.DRUG_INFO;
  }

  const guidelineKeywords = ["guideline", "protocol", "standard", "best practice"];
  if (guidelineKeywords.some((keyword) => lowerText.includes(keyword))) {
    return MEDICAL_INTENTS.CLINICAL_GUIDELINES;
  }

  try {
    await tf.ready();
    const model = await use.loadQnA();
    const questions = [
      "Analyze symptoms?",
      "Suggest prescription?",
      "Analyze lab report?",
      "Disease information?",
      "Research update?",
      "Drug information?",
      "Clinical guidelines?",
      "General medical?",
      "Not medical related?",
    ];
    const responses = [
      "Symptom description and diagnosis suggestions",
      "Treatment and medication recommendations",
      "Lab/test report analysis",
      "Disease details and info",
      "Latest research and innovations",
      "Drug details, interactions, side effects",
      "Clinical protocols and guidelines",
      "General health facts",
      "Other topics",
    ];
    const input = { queries: [text], responses };
    const embeddings = await model.embed(input);
    const scores = await embeddings["outputs"].array();
    const maxScoreIndex = scores[0].indexOf(Math.max(...scores[0]));

    switch (maxScoreIndex) {
      case 0: return MEDICAL_INTENTS.SYMPTOM_ANALYSIS;
      case 1: return MEDICAL_INTENTS.PRESCRIPTION_SUGGESTION;
      case 2: return MEDICAL_INTENTS.LAB_REPORT_ANALYSIS;
      case 3: return MEDICAL_INTENTS.DISEASE_INFO;
      case 4: return MEDICAL_INTENTS.RESEARCH_UPDATE;
      case 5: return MEDICAL_INTENTS.DRUG_INFO;
      case 6: return MEDICAL_INTENTS.CLINICAL_GUIDELINES;
      case 7: return MEDICAL_INTENTS.GENERAL_MEDICAL;
      default: return MEDICAL_INTENTS.UNRELATED;
    }
  } catch (error) {
    console.error("Intent classification error:", error);
    return MEDICAL_INTENTS.GENERAL_MEDICAL;
  }
}

// UI Components
const Button: React.FC<ButtonProps> = ({
  variant = "default",
  size = "default",
  className = "",
  onClick,
  children,
  disabled = false,
  icon,
  "aria-label": ariaLabel,
}) => {
  const baseClasses = "flex items-center justify-center rounded font-medium transition-all focus:outline-none focus:ring-2 focus:ring-teal-500";
  const sizeClasses = {
    default: "px-4 py-2 text-sm",
    sm: "px-3 py-1.5 text-xs",
    icon: "p-2",
  };
  const variantClasses = {
    default: "bg-gray-100 hover:bg-gray-200 text-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100",
    medical: "bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white shadow-md hover:shadow-lg",
    ghost: "bg-transparent hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300",
    outline: "bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200",
    pill: "bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 rounded-full",
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
};

const Tooltip: React.FC<TooltipProps> = ({ content, children }) => {
  return (
    <div className="relative group">
      {children}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-50">
        {content}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-0 border-t-4 border-gray-800 border-l-transparent border-r-transparent"></div>
      </div>
    </div>
  );
};

const Avatar: React.FC<AvatarProps> = ({
  variant = "user",
  className = "",
  children,
  status,
}) => {
  const variantClasses = {
    user: "bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-200",
    medical: "bg-teal-100 text-teal-700 dark:bg-teal-800 dark:text-teal-200",
  };
  const statusClasses = {
    online: "bg-green-500",
    offline: "bg-gray-400",
  };

  return (
    <div
      className={`relative flex items-center justify-center rounded-full h-8 w-8 ${variantClasses[variant]} ${className}`}
      aria-label={variant === "user" ? "User avatar" : "Bot avatar"}
    >
      {children}
      {status && (
        <span
          className={`absolute bottom-0 right-0 block h-2 w-2 rounded-full ring-2 ring-white ${statusClasses[status]}`}
        />
      )}
    </div>
  );
};

const Messages = React.memo(({ messages }: { messages: Message[] }) => {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [formattedMessages, setFormattedMessages] = useState<{[key: string]: string}>({});

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const formatMessages = async () => {
      const newFormattedMessages: {[key: string]: string} = {};
      
      for (const msg of messages) {
        if (!formattedMessages[msg.id] && msg.sender === "bot" && msg.status !== "sending") {
          const rawHtml = await marked(msg.text, { breaks: true, gfm: true });
          newFormattedMessages[msg.id] = DOMPurify.sanitize(rawHtml);
        } else if (formattedMessages[msg.id]) {
          newFormattedMessages[msg.id] = formattedMessages[msg.id];
        }
      }
      
      setFormattedMessages(newFormattedMessages);
    };
    
    formatMessages();
  }, [messages]);

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 min-h-[300px] max-h-[450px]">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex items-start gap-3 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
          role="article"
        >
          <Avatar
            variant={msg.sender === "user" ? "user" : "medical"}
            status={msg.sender === "bot" ? "online" : undefined}
            className="mt-1"
          >
            {msg.sender === "bot" ? <Brain size={16} /> : <User size={16} />}
          </Avatar>
          <div
            className={`group max-w-[80%] rounded-2xl px-4 py-3 shadow-sm transition-all duration-200 hover:shadow-md ${
              msg.sender === "user"
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-br-md"
                : "bg-white dark:bg-gray-700 border border-teal-100 dark:border-teal-800 text-gray-800 dark:text-gray-100 rounded-bl-md"
            } ${msg.status === "sending" ? "opacity-70" : ""} ${
              msg.status === "error" ? "border-red-300 bg-red-50 dark:bg-red-900" : ""
            }`}
          >
            {msg.status === "sending" ? (
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing query...</span>
              </div>
            ) : (
              <>
                <div
                  className="text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{__html: formattedMessages[msg.id] || msg.text }}
                />
                {msg.options && msg.options.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-600">
                    <div className="flex flex-wrap gap-2 mt-2">
                      {msg.options.map((option, i) => (
                        <Button
                          key={i}
                          variant="pill"
                          size="sm"
                          onClick={option.action}
                          icon={option.icon}
                          aria-label={option.text}
                        >
                          {option.text}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs opacity-60">
                    {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  {msg.sender === "bot" && (
                    <Tooltip content="Copy message">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyMessage(msg.text)}
                        icon={<Copy className="h-3 w-3" />}
                        aria-label="Copy message"
                      />
                    </Tooltip>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
});

// Action Handler
const handleAction = async (
  prompt: string,
  intent: string,
  messages: Message[],
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>,
  options: Message["options"] = []
) => {
  const loadingMessage: Message = {
    id: `bot-${Date.now()}`,
    sender: "bot",
    text: "",
    timestamp: new Date(),
    status: "sending",
  };

  setMessages((prev) => [...prev, loadingMessage]);

  try {
    let botResponseText = "";

    // Try Groq-powered AI analysis first for enhanced medical responses
    const context = messages.slice(-2).map(msg => `${msg.sender}: ${msg.text}`).join('\n');
    const aiAnalysis = await getAIMedicalAnalysis(prompt, context);
    
    if (aiAnalysis && aiAnalysis.ai_response) {
      botResponseText = aiAnalysis.ai_response;
    } else {
      // Check if this is a comprehensive analysis request
      if (intent === MEDICAL_INTENTS.SYMPTOM_ANALYSIS && prompt.includes("comprehensive")) {
        // Extract patient data from context or create mock data
        const patientData = extractPatientDataFromContext(messages);
        const pythonAnalysis = await analyzePatientWithPython(patientData);
        
        if (pythonAnalysis) {
          botResponseText = formatComprehensiveAnalysis(pythonAnalysis);
        } else {
          botResponseText = await generateAIResponse(prompt, messages, intent);
        }
      } else if (intent === MEDICAL_INTENTS.LAB_REPORT_ANALYSIS && prompt.includes("advanced")) {
        // Use Python API for advanced lab analysis
        const patientData = extractPatientDataFromContext(messages);
        const pythonAnalysis = await analyzePatientWithPython(patientData);
        
        if (pythonAnalysis) {
          botResponseText = formatLabAnalysis(pythonAnalysis);
        } else {
          botResponseText = await generateAIResponse(prompt, messages, intent);
        }
      } else if (intent === MEDICAL_INTENTS.PRESCRIPTION_SUGGESTION && prompt.includes("ai-powered")) {
        // Use Python API for treatment recommendations
        const patientData = extractPatientDataFromContext(messages);
        const recommendations = await getTreatmentRecommendations(patientData);
        
        if (recommendations) {
          botResponseText = formatTreatmentRecommendations(recommendations);
        } else {
          botResponseText = await generateAIResponse(prompt, messages, intent);
        }
      } else {
        // Use standard AI response
        botResponseText = await generateAIResponse(prompt, messages, intent);
      }
    }

    const cleanedResponse = cleanResponse(botResponseText);

    const botResponse: Message = {
      id: `bot-${Date.now()}`,
      sender: "bot",
      text: cleanedResponse,
      timestamp: new Date(),
      status: "success",
      options,
    };

    setMessages((prev) =>
      prev.map((msg) => (msg.id === loadingMessage.id ? botResponse : msg))
    );
  } catch (error: any) {
    console.error(`Error in handleAction (${intent}):`, error);
    const errorMessage: Message = {
      id: `bot-${Date.now()}`,
      sender: "bot",
      text: error.message.includes("Rate limit exceeded")
        ? "Rate limit exceeded. Please try again in a moment."
        : `I apologize, but I couldn't process the ${intent.replace("_", " ")} request. Please try again.`,
      timestamp: new Date(),
      status: "error",
    };

    setMessages((prev) =>
      prev.map((msg) => (msg.id === loadingMessage.id ? errorMessage : msg))
    );
  }
};

// Helper functions for Python API integration
function extractPatientDataFromContext(messages: Message[]): any {
  // Extract patient information from conversation context
  const patientData: any = {
    patient_id: `PAT_${Date.now()}`,
    age: 50, // Default values
    gender: "unknown",
    symptoms: [],
    vital_signs: {},
    lab_results: {},
    medical_history: [],
    radiology_images: [],
    pathology_reports: []
  };

  // Analyze messages for patient data
  messages.forEach(msg => {
    if (msg.sender === "user") {
      const text = msg.text.toLowerCase();
      
      // Extract age
      const ageMatch = text.match(/(\d+)\s*(years old|year old|yrs|yo)/i);
      if (ageMatch) {
        patientData.age = parseInt(ageMatch[1]);
      }
      
      // Extract gender
      if (text.includes("male") || text.includes("man")) {
        patientData.gender = "male";
      } else if (text.includes("female") || text.includes("woman")) {
        patientData.gender = "female";
      }
      
      // Extract symptoms
      const symptomKeywords = ["fever", "cough", "pain", "headache", "nausea", "fatigue"];
      symptomKeywords.forEach(symptom => {
        if (text.includes(symptom)) {
          patientData.symptoms.push(symptom);
        }
      });
      
      // Extract vital signs
      const bpMatch = text.match(/bp\s*(\d+)\/(\d+)/i);
      if (bpMatch) {
        patientData.vital_signs.blood_pressure_systolic = parseInt(bpMatch[1]);
        patientData.vital_signs.blood_pressure_diastolic = parseInt(bpMatch[2]);
      }
      
      const heartRateMatch = text.match(/heart rate\s*(\d+)/i);
      if (heartRateMatch) {
        patientData.vital_signs.heart_rate = parseInt(heartRateMatch[1]);
      }
    }
  });

  return patientData;
}

function formatComprehensiveAnalysis(analysis: any): string {
  let response = "## 🧬 Comprehensive Medical Analysis\n\n";
  
  response += `### Overall Risk Score: ${(analysis.risk_score * 100).toFixed(1)}%\n\n`;
  
  if (analysis.predicted_diseases && analysis.predicted_diseases.length > 0) {
    response += "### 🔬 Predicted Diseases\n\n";
    analysis.predicted_diseases.forEach((disease: any, index: number) => {
      response += `**${index + 1}. ${disease.disease}**\n`;
      response += `- Probability: ${(disease.probability * 100).toFixed(1)}%\n`;
      response += `- Severity: ${disease.severity}\n\n`;
    });
  }
  
  if (analysis.organ_failure_risk) {
    response += "### 🫁 Organ Failure Risk Assessment\n\n";
    Object.entries(analysis.organ_failure_risk).forEach(([organ, risk]) => {
      const riskPercent = (typeof risk === 'number' ? risk * 100 : 0).toFixed(1);
      response += `- **${organ.charAt(0).toUpperCase() + organ.slice(1)}**: ${riskPercent}%\n`;
    });
    response += "\n";
  }
  
  if (analysis.treatment_recommendations && analysis.treatment_recommendations.length > 0) {
    response += "### 💊 Treatment Recommendations\n\n";
    analysis.treatment_recommendations.forEach((rec: any, index: number) => {
      response += `**${index + 1}. ${rec.disease || rec.target_organ || 'General'}**\n`;
      if (rec.medications && rec.medications.length > 0) {
        response += `- Medications: ${rec.medications.join(", ")}\n`;
      }
      if (rec.monitoring && rec.monitoring.length > 0) {
        response += `- Monitoring: ${rec.monitoring.join(", ")}\n`;
      }
      if (rec.lifestyle && rec.lifestyle.length > 0) {
        response += `- Lifestyle: ${rec.lifestyle.join(", ")}\n`;
      }
      response += `- Evidence Level: ${rec.evidence_level || 'B'}\n\n`;
    });
  }
  
  if (analysis.evidence_summary && analysis.evidence_summary.length > 0) {
    response += "### 📋 Evidence Summary\n\n";
    analysis.evidence_summary.forEach((evidence: string) => {
      response += `- ${evidence}\n`;
    });
    response += "\n";
  }
  
  if (analysis.confidence_scores) {
    response += "### 📊 Confidence Scores\n\n";
    Object.entries(analysis.confidence_scores).forEach(([component, score]) => {
      const scorePercent = (typeof score === 'number' ? score * 100 : 0).toFixed(1);
      response += `- **${component.charAt(0).toUpperCase() + component.slice(1)}**: ${scorePercent}%\n`;
    });
    response += "\n";
  }
  
  response += "---\n\n*This analysis was generated using advanced AI algorithms and should be used as a reference tool. Always exercise professional medical judgment.*";
  
  return response;
}

function formatLabAnalysis(analysis: any): string {
  let response = "## 🧪 Advanced Laboratory Analysis\n\n";
  
  if (analysis.lab_results && analysis.lab_results.abnormal_values) {
    response += "### 🚨 Abnormal Values\n\n";
    analysis.lab_results.abnormal_values.forEach((value: any) => {
      response += `- **${value.test}**: ${value.value} (${value.status})\n`;
      response += `  - Reference: ${value.reference}\n\n`;
    });
  }
  
  if (analysis.lab_results && analysis.lab_results.critical_values.length > 0) {
    response += "### ⚠️ Critical Values\n\n";
    analysis.lab_results.critical_values.forEach((test: string) => {
      response += `- **${test}** requires immediate attention\n`;
    });
    response += "\n";
  }
  
  if (analysis.predicted_diseases && analysis.predicted_diseases.length > 0) {
    response += "### 🔍 Disease Associations\n\n";
    analysis.predicted_diseases.forEach((disease: any) => {
      if (disease.probability > 0.3) {
        response += `- **${disease.disease}**: ${(disease.probability * 100).toFixed(1)}% probability\n`;
      }
    });
    response += "\n";
  }
  
  response += "---\n\n*Consult with healthcare provider for detailed interpretation and treatment decisions.*";
  
  return response;
}

function formatTreatmentRecommendations(recommendations: any): string {
  let response = "## 💊 AI-Powered Treatment Recommendations\n\n";
  
  if (recommendations.recommendations && recommendations.recommendations.length > 0) {
    recommendations.recommendations.forEach((rec: any, index: number) => {
      response += `### ${index + 1}. ${rec.disease || rec.target_organ || 'General Treatment'}\n\n`;
      
      if (rec.medications && rec.medications.length > 0) {
        response += "**Medications:**\n";
        rec.medications.forEach((med: string) => {
          response += `- ${med}\n`;
        });
        response += "\n";
      }
      
      if (rec.monitoring && rec.monitoring.length > 0) {
        response += "**Monitoring:**\n";
        rec.monitoring.forEach((monitor: string) => {
          response += `- ${monitor}\n`;
        });
        response += "\n";
      }
      
      if (rec.lifestyle && rec.lifestyle.length > 0) {
        response += "**Lifestyle Modifications:**\n";
        rec.lifestyle.forEach((lifestyle: string) => {
          response += `- ${lifestyle}\n`;
        });
        response += "\n";
      }
      
      if (rec.procedures && rec.procedures.length > 0) {
        response += "**Procedures:**\n";
        rec.procedures.forEach((procedure: string) => {
          response += `- ${procedure}\n`;
        });
        response += "\n";
      }
      
      response += `**Evidence Level:** ${rec.evidence_level || 'B'}\n\n`;
    });
  }
  
  response += "---\n\n*Treatment recommendations should be reviewed and adapted based on individual patient characteristics and clinical judgment.*";
  
  return response;
}

// Main Chatbot Component
export default function DoctorAIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  // ...
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [chatbotSize, setChatbotSize] = useState({ width: 400, height: 600 });
  const recognitionRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setIsSpeechSupported(!!SpeechRecognition);
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = "en-US";

        recognition.onresult = (event: any) => {
          setInputValue(event.results[0][0].transcript);
          setIsRecording(false);
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsRecording(false);
          setMessages((prev) => [
            ...prev,
            {
              id: `bot-${Date.now()}`,
              sender: "bot",
              text: "Sorry, I couldn't understand your voice input. Please try typing or check your microphone.",
              timestamp: new Date(),
              status: "error",
            },
          ]);
        };

        recognition.onend = () => setIsRecording(false);
        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          sender: "bot",
          text: `👋 **Welcome to DoctorAI** - Your Physician Dashboard Assistant!\n\nI can help with:\n- **Symptom analysis** and diagnostic suggestions\n- **Treatment recommendations** and prescriptions\n- **Lab/test report analysis**\n- **Disease information** and clinical guidelines\n- **Drug details**, interactions, and side effects\n- **Latest research** and innovations\n\nHow can I assist with your clinical query today?`,
          timestamp: new Date(),
          status: "success",
          options: [
            {
              text: "Symptom Analysis",
              action: () => handleAction(
                "Provide evidence-based analysis of symptoms, possible diagnoses, and next steps based on standard medical protocols.",
                MEDICAL_INTENTS.SYMPTOM_ANALYSIS,
                messages,
                setMessages,
                [
                  { text: "Suggest Tests", action: () => handleAction("Suggest relevant lab tests based on symptoms or diagnosis.", MEDICAL_INTENTS.LAB_REPORT_ANALYSIS, messages, setMessages), icon: <ClipboardList size={14} /> },
                  { text: "Treatment Options", action: () => handleAction("Suggest evidence-based medication prescriptions, including dosages, duration, and precautions based on condition.", MEDICAL_INTENTS.PRESCRIPTION_SUGGESTION, messages, setMessages), icon: <Pill size={14} /> },
                ]
              ),
              icon: <Activity size={14} />,
            },
            {
              text: "Prescription Suggestion",
              action: () => handleAction(
                "Suggest evidence-based medication prescriptions, including dosages, duration, and precautions based on condition.",
                MEDICAL_INTENTS.PRESCRIPTION_SUGGESTION,
                messages,
                setMessages,
                [
                  { text: "Check Interactions", action: () => handleAction("Analyze potential drug interactions based on provided medications and FDA data.", MEDICAL_INTENTS.DRUG_INFO, messages, setMessages), icon: <Pill size={14} /> },
                  { text: "Side Effects", action: () => handleAction("Provide detailed drug information including usage, interactions, side effects from FDA data.", MEDICAL_INTENTS.DRUG_INFO, messages, setMessages), icon: <AlertTriangle size={14} /> },
                ]
              ),
              icon: <Pill size={14} />,
            },
            {
              text: "Research Update",
              action: () => handleAction(
                "Provide latest research, innovations, and updates on new diseases or treatments from PubMed and WHO.",
                MEDICAL_INTENTS.RESEARCH_UPDATE,
                messages,
                setMessages,
                [
                  { text: "PubMed Links", action: () => handleAction("Provide links to recent PubMed articles based on query.", MEDICAL_INTENTS.RESEARCH_UPDATE, messages, setMessages), icon: <Activity size={14} /> },
                  { text: "WHO Guidelines", action: () => handleAction("Provide WHO guidelines and health topics based on query.", MEDICAL_INTENTS.CLINICAL_GUIDELINES, messages, setMessages), icon: <Shield size={14} /> },
                ]
              ),
              icon: <Brain size={14} />,
            },
          ],
        },
      ]);
    }
  }, [isOpen, messages]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 100)}px`;
    }
  }, [inputValue]);

  const toggleRecording = useCallback(() => {
    if (!isSpeechSupported || !recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Speech recognition start failed:", err);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: "bot",
            text: "Failed to start voice input. Please check microphone permissions.",
            timestamp: new Date(),
            status: "error",
          },
        ]);
      }
    }
  }, [isRecording, isSpeechSupported]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const intent = await classifyMedicalIntent(inputValue);
      const isMedical = await isMedicalQueryWithTF(inputValue);

      if (!isMedical && intent === MEDICAL_INTENTS.UNRELATED) {
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: "bot",
            text: "I'm designed to assist physicians with medical queries like symptom analysis, prescriptions, lab reports, research, etc. Please ask a clinical question.",
            timestamp: new Date(),
            status: "success",
          },
        ]);
        return;
      }

      await handleAction(inputValue, intent, messages, setMessages, [
        {
          text: "Symptom Analysis",
          action: () => handleAction(
            "Provide evidence-based analysis of symptoms, possible diagnoses, and next steps based on standard medical protocols.",
            MEDICAL_INTENTS.SYMPTOM_ANALYSIS,
            messages,
            setMessages
          ),
          icon: <Activity size={14} />,
        },
        {
          text: "Drug Info",
          action: () => handleAction(
            "Provide detailed drug information including usage, interactions, side effects from FDA data.",
            MEDICAL_INTENTS.DRUG_INFO,
            messages,
            setMessages
          ),
          icon: <Pill size={14} />,
        },
        {
          text: "Research Update",
          action: () => handleAction(
            "Provide latest research, innovations, and updates on new diseases or treatments from PubMed and WHO.",
            MEDICAL_INTENTS.RESEARCH_UPDATE,
            messages,
            setMessages
          ),
          icon: <Brain size={14} />,
        },
      ]);
    } catch (error: any) {
      console.error("Error in handleSendMessage:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: error.message.includes("Rate limit exceeded")
            ? "Rate limit exceeded. Please try again in a moment."
            : "I apologize, but I couldn't process your request. Please try again.",
          timestamp: new Date(),
          status: "error",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: "File size exceeds 5MB. Please upload a smaller file.",
          timestamp: new Date(),
          status: "error",
        },
      ]);
      return;
    }

    if (!["application/pdf", "image/jpeg", "image/png", "text/csv"].includes(file.type)) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: "Unsupported file type. Please upload a PDF, JPEG, PNG, or CSV.",
          timestamp: new Date(),
          status: "error",
        },
      ]);
      return;
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: `📄 Uploaded test report: ${file.name}\nSize: ${(file.size / 1024).toFixed(1)} KB`,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    await handleAction(
      `Analyze the uploaded test report named ${file.name}. Highlight abnormal values, possible implications, and suggestions. Assume common lab values if not extractable.`,
      MEDICAL_INTENTS.LAB_REPORT_ANALYSIS,
      messages,
      setMessages,
      [
        {
          text: "Follow-up Suggestions",
          action: () => handleAction(
            "Suggest follow-up actions or tests based on lab analysis.",
            MEDICAL_INTENTS.LAB_REPORT_ANALYSIS,
            messages,
            setMessages
          ),
          icon: <Calendar size={14} />,
        },
        {
          text: "Related Guidelines",
          action: () => handleAction(
            "Provide clinical guidelines and protocols from reliable sources.",
            MEDICAL_INTENTS.CLINICAL_GUIDELINES,
            messages,
            setMessages
          ),
          icon: <Shield size={14} />,
        },
      ]
    );
  };

  const clearChat = () => {
    setMessages([]);
    setIsOpen(false);
    setTimeout(() => setIsOpen(true), 100);
  };

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
    document.documentElement.classList.toggle("dark");
  };

  const handleResize = (event: any, { size }: { size: { width: number; height: number } }) => {
    setChatbotSize({ width: Math.max(300, size.width), height: Math.max(400, size.height) });
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
    exit: { opacity: 0, y: 50, transition: { duration: 0.3 } },
  };

  return (
    <div className={`fixed bottom-0 right-0 z-50 ${isDarkMode ? "dark" : ""}`}>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 flex items-center justify-center ${
          isOpen
            ? "bg-gradient-to-br from-red-500 to-rose-600 transform rotate-90"
            : "bg-gradient-to-br from-teal-500 to-emerald-600"
        }`}
        aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
        animate={isOpen ? { scale: 1 } : { scale: [1, 1.2, 1], transition: { duration: 2, repeat: Infinity } }}
      >
        {isOpen ? <X className="h-7 w-7 text-white" /> : <MessageCircle className="h-7 w-7 text-white" />}
      </motion.button>

      {isOpen && (
        <Resizable
          width={chatbotSize.width}
          height={chatbotSize.height}
          onResize={handleResize}
          minConstraints={[300, 400]}
          maxConstraints={[800, 800]}
          className="fixed bottom-24 right-6"
        >
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden"
            style={{ width: chatbotSize.width, height: chatbotSize.height }}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-label="DoctorAI Chatbot"
          >
            <div className="bg-gradient-to-r from-teal-600 to-emerald-700 text-white p-4 flex items-center justify-between relative overflow-hidden">
              <div className="flex items-center gap-3 z-10">
                <Avatar variant="medical" status="online">
                  <Brain className="h-6 w-6 text-white" />
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">DoctorAI Assistant</h3>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-teal-100">Evidence-based Medical AI</span>
                    <Tooltip content="Powered by OpenAI GPT-4, FDA, PubMed, WHO data">
                      <Info className="h-3 w-3 text-teal-200" />
                    </Tooltip>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 z-10">
                <Tooltip content={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleDarkMode}
                    icon={isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                    aria-label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  />
                </Tooltip>
                <Tooltip content="Clear chat">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={clearChat}
                    icon={<Trash2 size={18} />}
                    aria-label="Clear chat"
                  />
                </Tooltip>
              </div>
            </div>

            <Messages messages={messages} />

            <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 overflow-x-auto">
              <div className="flex gap-2">
                {medicalQuickSuggestions.map((suggestion, i) => (
                  <Button
                    key={i}
                    variant="pill"
                    size="sm"
                    onClick={() => setInputValue(suggestion)}
                    aria-label={`Quick suggestion: ${suggestion}`}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-end gap-2">
                <textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Ask a medical question..."
                  className="flex-1 border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all resize-none bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  rows={1}
                  aria-label="Chat input"
                />
                <div className="flex gap-2">
                  <Tooltip content={isRecording ? "Stop recording" : "Start voice input"}>
                    <Button
                      variant={isRecording ? "medical" : "ghost"}
                      size="icon"
                      onClick={toggleRecording}
                      disabled={!isSpeechSupported}
                      icon={isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                      aria-label={isRecording ? "Stop recording" : "Start voice input"}
                      className={isRecording ? "animate-pulse" : ""}
                    />
                  </Tooltip>
                  <Tooltip content="Send message">
                    <Button
                      variant="medical"
                      size="icon"
                      onClick={handleSendMessage}
                      disabled={isLoading || !inputValue.trim()}
                      icon={<Send size={18} />}
                      aria-label="Send message"
                    />
                  </Tooltip>
                  <Tooltip content="Upload lab report">
                    <label className="bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg p-2 hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors cursor-pointer">
                      <Upload size={18} />
                      <input
                        type="file"
                        className="hidden"
                        onChange={handleFileUpload}
                        accept=".pdf,.jpg,.jpeg,.png,.csv"
                        aria-label="Upload file"
                      />
                    </label>
                  </Tooltip>
                </div>
              </div>
            </div>
          </motion.div>
        </Resizable>
      )}
    </div>
  );
}