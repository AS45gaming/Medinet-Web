import faiss
import numpy as np
import json
import os
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Any
import pickle

class VectorStore:
    def __init__(self, model_name='all-mpnet-base-v2'):
        print(f"🧬 Loading embedding model: {model_name}...")
        self.embedding_model = SentenceTransformer(model_name)
        self.index = None
        self.chunks = []
        self.metadata = []
        self.dimension = 768  # all-mpnet-base-v2 has 768 dimensions
        
    def create_embeddings(self, texts: List[str]) -> np.ndarray:
        """Create embeddings for text chunks"""
        print(f"🔢 Creating embeddings for {len(texts)} chunks...")
        embeddings = self.embedding_model.encode(texts, show_progress_bar=True)
        return embeddings
    
    def build_index(self, chunks: List[str], metadata: List[Dict] = None):
        """Build FAISS index from text chunks"""
        if not chunks:
            raise ValueError("No chunks provided")
            
        self.chunks = chunks
        self.metadata = metadata if metadata else [{}] * len(chunks)
        
        # Create embeddings
        embeddings = self.create_embeddings(chunks)
        
        # Create FAISS index
        self.index = faiss.IndexFlatL2(self.dimension)
        self.index.add(embeddings.astype('float32'))
        
        print(f"✅ Vector store created with {len(chunks)} chunks")
        return self.index
    
    def add_data(self, chunks: List[str], metadata: List[Dict]):
        """Add more data to the existing vector store"""
        if not chunks:
            return
            
        new_embeddings = self.create_embeddings(chunks)
        
        if self.index is None:
            self.index = faiss.IndexFlatL2(self.dimension)
            
        self.index.add(new_embeddings.astype('float32'))
        self.chunks.extend(chunks)
        self.metadata.extend(metadata)
        print(f"➕ Added {len(chunks)} chunks. Total now: {len(self.chunks)}")

    def search(self, query: str, k: int = 5) -> List[Dict[str, Any]]:
        """Search for similar chunks - increased k for better context"""
        if self.index is None or len(self.chunks) == 0:
            return []
        
        # Create query embedding
        query_embedding = self.embedding_model.encode([query])
        
        # Search in vector store
        distances, indices = self.index.search(query_embedding.astype('float32'), k)
        
        # Prepare results
        results = []
        for i, (distance, idx) in enumerate(zip(distances[0], indices[0])):
            if idx < len(self.chunks) and idx != -1:
                results.append({
                    'chunk_id': int(idx),
                    'content': self.chunks[idx],
                    'metadata': self.metadata[idx],
                    'similarity_score': float(1 / (1 + distance)),
                    'distance': float(distance)
                })
        
        return results
    
    def save(self, filepath: str):
        """Save vector store to disk"""
        if self.index is None:
            raise ValueError("No index to save")
        
        os.makedirs(os.path.dirname(filepath) if os.path.dirname(filepath) else '.', exist_ok=True)
        
        # Save FAISS index
        faiss.write_index(self.index, f"{filepath}.index")
        
        # Save chunks and metadata
        with open(f"{filepath}.data", 'wb') as f:
            pickle.dump({
                'chunks': self.chunks,
                'metadata': self.metadata,
                'dimension': self.dimension
            }, f)
        
        print(f"💾 Vector store saved to {filepath}")
    
    def load(self, filepath: str):
        """Load vector store from disk"""
        if not os.path.exists(f"{filepath}.index"):
            print(f"⚠️ Vector store not found at {filepath}")
            return self

        # Load FAISS index
        self.index = faiss.read_index(f"{filepath}.index")
        
        # Load chunks and metadata
        with open(f"{filepath}.data", 'rb') as f:
            data = pickle.load(f)
            self.chunks = data['chunks']
            self.metadata = data['metadata']
            self.dimension = data['dimension']
        
        print(f"📂 Vector store loaded with {len(self.chunks)} chunks")
        return self
    
    def get_stats(self) -> Dict[str, Any]:
        """Get statistics about the vector store"""
        try:
            index_size = self.index.ntotal if self.index is not None else 0
        except:
            index_size = 0
            
        # Count sources
        sources = {}
        for meta in self.metadata:
            source = meta.get('source_file', 'unknown')
            sources[source] = sources.get(source, 0) + 1
        
        return {
            'total_chunks': len(self.chunks),
            'index_size': index_size,
            'dimension': self.dimension,
            'has_index': self.index is not None,
            'sources': sources
        }
