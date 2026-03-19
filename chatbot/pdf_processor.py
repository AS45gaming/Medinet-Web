import pypdf
import re
from typing import List, Dict, Tuple
import numpy as np
from vector_store import VectorStore

def extract_text_from_pdf(pdf_path: str) -> Tuple[str, List[Dict]]:
    """Extract text and metadata from PDF file"""
    full_text = ""
    metadata = []
    
    try:
        with open(pdf_path, 'rb') as file:
            pdf_reader = pypdf.PdfReader(file)
            
            doc_info = pdf_reader.metadata
            doc_metadata = {
                'title': getattr(doc_info, 'title', 'Unknown'),
                'author': getattr(doc_info, 'author', 'Unknown'),
                'source_file': pdf_path,
                'total_pages': len(pdf_reader.pages)
            }
            
            for page_num in range(len(pdf_reader.pages)):
                page = pdf_reader.pages[page_num]
                page_text = page.extract_text()
                
                if page_text and page_text.strip():
                    page_text = clean_text(page_text)
                    full_text += page_text + "\n"
                    
                    page_metadata = {
                        **doc_metadata,
                        'page_number': page_num + 1,
                        'char_start': len(full_text) - len(page_text) - 1,
                        'char_end': len(full_text)
                    }
                    metadata.append(page_metadata)
                    
    except Exception as e:
        raise Exception(f"Error reading PDF: {str(e)}")
    
    return full_text, metadata

def clean_text(text: str) -> str:
    """Clean and preprocess extracted text while preserving medical symbols"""
    # Remove excessive whitespace
    text = re.sub(r'\s+', ' ', text)
    # Preserve important medical symbols like %, /, +, -, and units
    text = re.sub(r'[^\w\s.,!?;:()\-/%+]', '', text)
    text = re.sub(r' +', ' ', text)
    return text.strip()

def smart_chunking(text: str, page_metadata: List[Dict], 
                  chunk_size: int = 800, 
                  overlap: int = 150) -> Tuple[List[str], List[Dict]]:
    """
    Advanced chunking that respects page boundaries and sentence structure
    with overlapping windows for context preservation.
    """
    
    chunks = []
    chunk_metadata = []
    
    # Split by sentences (approximately)
    sentences = re.split(r'(?<=[.!?])\s+', text)
    
    current_chunk = []
    current_size = 0
    
    for i, sentence in enumerate(sentences):
        sentence_size = len(sentence)
        
        # Determine which page this sentence likely belongs to
        char_pos = text.find(sentence) # This is a bit slow but accurate enough
        sentence_page = page_metadata[0]
        for meta in page_metadata:
            if char_pos >= meta['char_start']:
                sentence_page = meta
            else:
                break
        
        if current_size + sentence_size > chunk_size and current_chunk:
            # Save current chunk
            chunk_text = " ".join(current_chunk)
            chunks.append(chunk_text)
            
            # Use metadata from the first sentence of the chunk
            chunk_metadata.append(sentence_page.copy())
            
            # Start new chunk with overlap
            # We take a few previous sentences for overlap
            overlap_sentences = []
            overlap_size = 0
            for prev_sentence in reversed(current_chunk):
                if overlap_size + len(prev_sentence) < overlap:
                    overlap_sentences.insert(0, prev_sentence)
                    overlap_size += len(prev_sentence)
                else:
                    break
            
            current_chunk = overlap_sentences + [sentence]
            current_size = sum(len(s) for s in current_chunk)
        else:
            current_chunk.append(sentence)
            current_size += sentence_size
            
    if current_chunk:
        chunks.append(" ".join(current_chunk))
        chunk_metadata.append(page_metadata[-1].copy() if page_metadata else {})
        
    print(f"📊 Enhanced Chunking: Processed {len(sentences)} sentences into {len(chunks)} overlapping chunks")
    return chunks, chunk_metadata

def process_pdf_to_vectors(pdf_path: str, save_path: str = None) -> VectorStore:
    """Complete pipeline: PDF -> Text -> Chunks -> Vectors"""
    
    print(f"🚀 Analyzing PDF: {pdf_path}")
    
    raw_text, metadata = extract_text_from_pdf(pdf_path)
    
    if not raw_text or len(raw_text.strip()) == 0:
        print(f"⚠️ Warning: No text content found in {pdf_path}")
        return None
    
    print("✂️ Creating overlapping smart chunks...")
    chunks, chunk_metadata = smart_chunking(raw_text, metadata)
    
    vector_store = VectorStore()
    vector_store.build_index(chunks, chunk_metadata)
    
    if save_path:
        vector_store.save(save_path)
    
    return vector_store

def load_existing_vector_store(filepath: str) -> VectorStore:
    """Load existing vector store from disk"""
    vector_store = VectorStore()
    vector_store.load(filepath)
    return vector_store
