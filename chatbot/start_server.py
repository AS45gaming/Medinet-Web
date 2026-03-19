#!/usr/bin/env python3
"""
MediBot - Advanced Medical AI Assistant
Main startup script for the complete medical AI system
"""

import uvicorn
import os
from app import app

def main():
    """Start the complete MediBot service"""
    
    print("🏥 MediBot - Advanced Medical AI Assistant")
    print("=" * 60)
    
    # Configuration
    port = int(os.getenv("PORT", 5001))
    host = "0.0.0.0"
    
    print(f"🌐 Server: http://{host}:{port}")
    print(f"📊 Health Check: http://localhost:{port}/health")
    print(f"🧪 Debug Info: http://localhost:{port}/debug")
    
    print("\n🤖 AI Services Available:")
    print("=" * 30)
    print("✅ Core Medical Services:")
    print("   💬 Medical Chat: POST /chat")
    print("   🎤 Voice Support: POST /voice/transcribe")
    print("   🌍 Translation: POST /translate")
    print("   📄 PDF Processing: POST /upload/pdf")
    
    print("\n✅ MedAI Pro Services:")
    print("   📋 Prescription Analysis: POST /api/medai/prescription/analyze")
    print("   🧪 Lab Results Analysis: POST /api/medai/lab/analyze")
    print("   🎯 Risk Assessment: POST /api/medai/risk/assess")
    
    print("\n✅ AI Reminder Services:")
    print("   📅 Smart Reminders: POST /api/reminder/create")
    print("   💊 Medicine Analysis: POST /api/reminder/medicine/analyze")
    print("   📊 Patient Insights: GET /api/reminder/patient/{{id}}/insights")
    
    print("\n✅ Specialized Medical Systems:")
    print("   🩺 Symptom Triage: POST /api/symptom/triage")
    print("   💊 Medicine Search: POST /api/medicine/search")
    print("   🫀 Chronic Disease Support: POST /api/chronic/support")
    print("   🚨 Emergency Detection: POST /api/emergency/detect")
    print("   📋 OCR Prescription Analysis: POST /api/ocr/prescription")
    
    print("\n🔒 Safety & Compliance:")
    print("   • Medical disclaimers included")
    print("   • Emergency detection enabled")
    print("   • Evidence-based recommendations")
    
    print("\n🚀 Starting MediBot Services...")
    print("=" * 60)
    
    # Start the server
    uvicorn.run("app:app", host=host, port=port, reload=True)

if __name__ == "__main__":
    main()
