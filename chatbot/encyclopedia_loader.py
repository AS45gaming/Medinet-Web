import json
import os
from typing import Dict, Any

def load_single_pdf_encyclopedia(pdf_path: str) -> Dict[str, Any]:
    """Load a single PDF file as encyclopedia"""
    try:
        if not os.path.exists(pdf_path):
            print(f"❌ PDF file not found: {pdf_path}")
            return {}
        
        print(f"📚 Processing single PDF encyclopedia: {os.path.basename(pdf_path)}")
        
        # Check if this is a hospital PDF or dermatology PDF
        filename = os.path.basename(pdf_path).lower()
        is_hospital_pdf = any(keyword in filename for keyword in ['hospital', 'clinic', 'healthcare'])
        is_dermatology_pdf = any(keyword in filename for keyword in ['dermatology', 'skin', 'dermat'])
        
        if is_dermatology_pdf:
            print(f"🔬 Detected dermatology PDF: {os.path.basename(pdf_path)}")
            from train_chatbot_data import process_dermatology_pdf
            
            base_metadata = {
                'source_file': pdf_path,
                'encyclopedia_file': os.path.basename(pdf_path)
            }
            
            chunks, metadata = process_dermatology_pdf(pdf_path, base_metadata)
            
            return {
                'chunks': chunks,
                'metadata': metadata,
                'pdf_sources': [os.path.basename(pdf_path)],
                'total_chunks': len(chunks),
                'type': 'dermatology'
            }
        elif is_hospital_pdf:
            print(f"🏥 Detected hospital PDF: {os.path.basename(pdf_path)}")
            from pdf_processor import extract_text_from_pdf
            from hospital_processor import enhance_hospital_metadata
            
            raw_text, pdf_metadata = extract_text_from_pdf(pdf_path)
            base_metadata = {
                'source_file': pdf_path,
                'encyclopedia_file': os.path.basename(pdf_path)
            }
            
            chunks, metadata = enhance_hospital_metadata(raw_text, base_metadata)
            
            return {
                'chunks': chunks,
                'metadata': metadata,
                'pdf_sources': [os.path.basename(pdf_path)],
                'total_chunks': len(chunks),
                'type': 'hospital'
            }
        else:
            # Process as regular PDF
            from pdf_processor import process_pdf_to_vectors
            vector_store = process_pdf_to_vectors(pdf_path, save_path=None)
        
        # Update metadata to indicate encyclopedia source
        for meta in vector_store.metadata:
            meta['source'] = 'encyclopedia'
            meta['encyclopedia_file'] = os.path.basename(pdf_path)
        
        return {
            'chunks': vector_store.chunks,
            'metadata': vector_store.metadata,
            'pdf_sources': [os.path.basename(pdf_path)],
            'total_chunks': len(vector_store.chunks)
        }
        
    except Exception as e:
        print(f"❌ Error processing PDF encyclopedia: {e}")
        import traceback
        traceback.print_exc()
        return {}

def load_pdf_encyclopedia(folder_path: str) -> Dict[str, Any]:
    """Load multiple PDF files as encyclopedia and process them into vectors"""
    try:
        if not os.path.exists(folder_path):
            print(f"❌ PDF encyclopedia folder not found: {folder_path}")
            return {}
        
        # Check if it's actually a PDF file, not a folder
        if folder_path.endswith('.pdf') and os.path.isfile(folder_path):
            return load_single_pdf_encyclopedia(folder_path)
        
        pdf_files = [f for f in os.listdir(folder_path) if f.endswith('.pdf')]
        print(f"📚 Found {len(pdf_files)} PDF files in encyclopedia: {pdf_files}")
        
        if not pdf_files:
            print("❌ No PDF files found in encyclopedia folder")
            return {}
        
        # Process all PDFs
        all_chunks = []
        all_metadata = []
        
        for pdf_file in pdf_files:
            pdf_path = os.path.join(folder_path, pdf_file)
            print(f"📄 Processing encyclopedia PDF: {pdf_file}")
            
            try:
                # Check PDF type
                is_hospital_pdf = any(keyword in pdf_file.lower() for keyword in ['hospital', 'clinic', 'healthcare'])
                is_mental_health_pdf = any(keyword in pdf_file.lower() for keyword in ['mental', 'health', 'psychology', 'psychiatry'])
                is_dermatology_pdf = any(keyword in pdf_file.lower() for keyword in ['dermatology', 'skin', 'dermat'])
                
                if is_dermatology_pdf:
                    print(f"🔬 Processing as dermatology data: {pdf_file}")
                    from train_chatbot_data import process_dermatology_pdf
                    
                    base_metadata = {
                        'source_file': pdf_path,
                        'encyclopedia_file': pdf_file
                    }
                    
                    chunks, metadata = process_dermatology_pdf(pdf_path, base_metadata)
                    all_chunks.extend(chunks)
                    all_metadata.extend(metadata)
                    
                    print(f"✅ Added {len(chunks)} dermatology chunks from {pdf_file}")
                    
                elif is_hospital_pdf:
                    print(f"🏥 Processing as hospital data: {pdf_file}")
                    from pdf_processor import extract_text_from_pdf
                    from hospital_processor import enhance_hospital_metadata
                    
                    raw_text, pdf_metadata = extract_text_from_pdf(pdf_path)
                    base_metadata = {
                        'source_file': pdf_path,
                        'encyclopedia_file': pdf_file
                    }
                    
                    chunks, metadata = enhance_hospital_metadata(raw_text, base_metadata)
                    all_chunks.extend(chunks)
                    all_metadata.extend(metadata)
                    
                    print(f"✅ Added {len(chunks)} hospital entries from {pdf_file}")
                    
                elif is_mental_health_pdf:
                    print(f"🧠 Processing as mental health/medical data: {pdf_file}")
                    from pdf_processor import extract_text_from_pdf
                    from medical_data_processor import enhance_medical_metadata
                    
                    raw_text, pdf_metadata = extract_text_from_pdf(pdf_path)
                    base_metadata = {
                        'source_file': pdf_path,
                        'encyclopedia_file': pdf_file
                    }
                    
                    chunks, metadata = enhance_medical_metadata(raw_text, base_metadata)
                    
                    # If no structured data was extracted, fall back to regular processing
                    if not chunks:
                        print(f"⚠️ No structured medical data found, using regular processing")
                        from pdf_processor import process_pdf_to_vectors
                        vector_store = process_pdf_to_vectors(pdf_path, save_path=None)
                        chunks = vector_store.chunks
                        metadata = vector_store.metadata
                        
                        for meta in metadata:
                            meta['source'] = 'encyclopedia'
                            meta['encyclopedia_file'] = pdf_file
                    
                    all_chunks.extend(chunks)
                    all_metadata.extend(metadata)
                    
                    print(f"✅ Added {len(chunks)} medical entries from {pdf_file}")
                    
                else:
                    # Process as regular medical PDF
                    from pdf_processor import process_pdf_to_vectors
                    vector_store = process_pdf_to_vectors(pdf_path, save_path=None)
                    all_chunks.extend(vector_store.chunks)
                    
                    # Update metadata
                    for meta in vector_store.metadata:
                        meta['source'] = 'encyclopedia'
                        meta['encyclopedia_file'] = pdf_file
                    all_metadata.extend(vector_store.metadata)
                    
                    print(f"✅ Added {len(vector_store.chunks)} chunks from {pdf_file}")
                
            except Exception as e:
                print(f"❌ Error processing {pdf_file}: {e}")
                import traceback
                traceback.print_exc()
                continue
        
        print(f"📊 Total encyclopedia chunks: {len(all_chunks)}")
        
        return {
            'chunks': all_chunks,
            'metadata': all_metadata,
            'pdf_sources': pdf_files,
            'total_chunks': len(all_chunks)
        }
        
    except Exception as e:
        print(f"❌ Error loading PDF encyclopedia: {e}")
        import traceback
        traceback.print_exc()
        return {}

def load_json_encyclopedia(file_path: str) -> Dict[str, Any]:
    """Load traditional JSON encyclopedia"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        print(f"✅ Loaded JSON encyclopedia")
        return data
    except Exception as e:
        print(f"❌ Error loading JSON encyclopedia: {e}")
        return {}

def load_encyclopedia_data(file_path: str) -> Dict[str, Any]:
    """Load encyclopedia from either JSON file or PDF folder"""
    if file_path.endswith('.json'):
        # Load from JSON file (traditional approach)
        return load_json_encyclopedia(file_path)
    elif os.path.isdir(file_path):
        # Load from PDF folder (your approach)
        return load_pdf_encyclopedia(file_path)
    elif file_path.endswith('.pdf') and os.path.isfile(file_path):
        # Load single PDF file
        return load_single_pdf_encyclopedia(file_path)
    else:
        print(f"❌ Unknown encyclopedia path: {file_path}")
        return {}

def get_encyclopedia_stats(data: Dict) -> Dict[str, int]:
    """Get statistics about encyclopedia data"""
    stats = {}
    if 'diseases' in data:
        stats['diseases'] = len(data['diseases'])
    if 'medications' in data:
        stats['medications'] = len(data['medications'])
    if 'symptoms' in data:
        stats['symptoms'] = len(data['symptoms'])
    return stats