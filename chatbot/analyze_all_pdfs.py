import os
import sys
from pdf_processor import process_pdf_to_vectors, extract_text_from_pdf, smart_chunking
from vector_store import VectorStore

# Path configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PDF_DIR = os.path.join(BASE_DIR, "data", "pdf_encyclopedia")
VECTOR_STORE_PATH = os.path.join(BASE_DIR, "data", "vector_store")

def analyze_all_pdfs():
    """Main function to analyze all PDFs in the encyclopedia directory"""
    print("🏥 Starting Medical PDF Analysis System...")
    
    if not os.path.exists(PDF_DIR):
        print(f"❌ Error: PDF directory not found at {PDF_DIR}")
        return

    pdf_files = [f for f in os.listdir(PDF_DIR) if f.endswith('.pdf')]
    print(f"📚 Found {len(pdf_files)} PDF files to analyze.")

    # Initialize master vector store
    master_vs = VectorStore()
    
    all_chunks = []
    all_metadata = []

    for pdf_file in pdf_files:
        pdf_path = os.path.join(PDF_DIR, pdf_file)
        print(f"\n📄 Analyzing: {pdf_file}")
        
        try:
            # Step 1: Extract Text
            raw_text, page_metadata = extract_text_from_pdf(pdf_path)
            
            if not raw_text.strip():
                print(f"⚠️ Warning: Could not extract text from {pdf_file}. It might be a scanned image.")
                continue

            # Step 2: Smart Chunking
            chunks, metadata = smart_chunking(raw_text, page_metadata)
            
            # Step 3: Add to collection
            all_chunks.extend(chunks)
            all_metadata.extend(metadata)
            
            print(f"✅ Successfully processed {len(chunks)} chunks from {pdf_file}")

        except Exception as e:
            print(f"❌ Error processing {pdf_file}: {str(e)}")

    if all_chunks:
        print(f"\n🔢 Creating embeddings for a total of {len(all_chunks)} chunks...")
        master_vs.build_index(all_chunks, all_metadata)
        
        print(f"💾 Saving master vector store to {VECTOR_STORE_PATH}...")
        master_vs.save(VECTOR_STORE_PATH)
        
        stats = master_vs.get_stats()
        print("\n🎉 ANALYSIS COMPLETE!")
        print(f"📊 Total Chunks Indexed: {stats['total_chunks']}")
        print(f"📁 Files Processed: {len(stats['sources'])}")
    else:
        print("❌ No data was extracted from the PDFs.")

if __name__ == "__main__":
    analyze_all_pdfs()
