#!/usr/bin/env python3
"""
MediBrain Perfect Installation Script
Handles installation of all dependencies with proper error handling
"""

import subprocess
import sys
import os
from pathlib import Path

def run_command(command, description, check=True):
    """Run command with proper error handling"""
    print(f"\n🔧 {description}")
    print(f"Running: {command}")
    
    try:
        result = subprocess.run(
            command,
            shell=True,
            check=check,
            capture_output=True,
            text=True
        )
        
        if result.stdout:
            print(f"✅ Success: {result.stdout.strip()}")
        
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Error: {e}")
        if e.stdout:
            print(f"Output: {e.stdout}")
        if e.stderr:
            print(f"Error output: {e.stderr}")
        return False

def check_python_version():
    """Check Python version compatibility"""
    print("🐍 Checking Python version...")
    
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print(f"❌ Python {version.major}.{version.minor} detected. Python 3.8+ required.")
        return False
    
    print(f"✅ Python {version.major}.{version.minor}.{version.micro} - Compatible")
    return True

def setup_virtual_environment():
    """Set up virtual environment if not exists"""
    venv_path = Path("venv")
    
    if not venv_path.exists():
        print("\n📦 Creating virtual environment...")
        if not run_command(f"{sys.executable} -m venv venv", "Creating venv"):
            print("❌ Failed to create virtual environment")
            return False
    else:
        print("✅ Virtual environment already exists")
    
    # Determine activation script
    if os.name == 'nt':  # Windows
        activate_cmd = "venv\\Scripts\\activate"
        pip_cmd = "venv\\Scripts\\pip"
    else:  # Unix/Mac
        activate_cmd = "source venv/bin/activate"
        pip_cmd = "venv/bin/pip"
    
    print(f"✅ Virtual environment ready. Use: {activate_cmd}")
    return pip_cmd

def upgrade_pip(pip_cmd):
    """Upgrade pip to latest version"""
    return run_command(f"{pip_cmd} install --upgrade pip", "Upgrading pip", check=False)

def install_core_dependencies(pip_cmd):
    """Install core dependencies first"""
    core_packages = [
        "setuptools>=65.0",
        "wheel>=0.38.0",
        "numpy>=1.24.3",
        "pandas>=2.0.3"
    ]
    
    for package in core_packages:
        if not run_command(f"{pip_cmd} install {package}", f"Installing {package}"):
            print(f"⚠️ Failed to install {package}, continuing...")

def install_pytorch(pip_cmd):
    """Install PyTorch with proper CUDA support if available"""
    print("\n🔥 Installing PyTorch...")
    
    # Try CPU version first (most compatible)
    pytorch_cmd = f"{pip_cmd} install torch>=2.1.0 torchvision>=0.15.0 --index-url https://download.pytorch.org/whl/cpu"
    
    if run_command(pytorch_cmd, "Installing PyTorch (CPU version)", check=False):
        print("✅ PyTorch installed successfully")
        return True
    else:
        # Fallback to regular pip install
        return run_command(f"{pip_cmd} install torch>=2.1.0", "Installing PyTorch (fallback)")

def install_spacy_models(pip_cmd):
    """Install spaCy models"""
    print("\n📚 Installing spaCy models...")
    
    models = ["en_core_web_sm", "en_core_web_md"]
    
    for model in models:
        if not run_command(f"{pip_cmd} install https://github.com/explosion/spacy-models/releases/download/{model.split('-')[-1]}/{model}-3.7.0.tar.gz", 
                         f"Installing {model}", check=False):
            print(f"⚠️ Could not install {model}, will download on first use")

def install_requirements(pip_cmd, requirements_file="requirements.txt"):
    """Install requirements from file"""
    print(f"\n📋 Installing requirements from {requirements_file}...")
    
    if not os.path.exists(requirements_file):
        print(f"❌ Requirements file {requirements_file} not found")
        return False
    
    # Install in batches to handle memory issues
    with open(requirements_file, 'r') as f:
        requirements = [line.strip() for line in f if line.strip() and not line.startswith('#')]
    
    # Group packages by type for better installation
    batches = [
        # Core ML packages
        [req for req in requirements if any(pkg in req.lower() for pkg in ['torch', 'transformers', 'numpy', 'pandas', 'scikit-learn'])],
        # Memory and storage
        [req for req in requirements if any(pkg in req.lower() for pkg in ['redis', 'faiss', 'pinecone', 'weaviate'])],
        # Knowledge graph
        [req for req in requirements if any(pkg in req.lower() for pkg in ['networkx', 'neo4j', 'langchain'])],
        # Voice and audio
        [req for req in requirements if any(pkg in req.lower() for pkg in ['speech', 'gtts', 'librosa', 'soundfile'])],
        # Other packages
        [req for req in requirements if not any(
            pkg in req.lower() for pkg in ['torch', 'transformers', 'numpy', 'pandas', 'scikit-learn',
                                         'redis', 'faiss', 'pinecone', 'weaviate', 'networkx', 'neo4j', 'langchain',
                                         'speech', 'gtts', 'librosa', 'soundfile']
        )]
    ]
    
    for i, batch in enumerate(batches, 1):
        if batch:
            print(f"\n📦 Installing batch {i}/{len(batches)} ({len(batch)} packages)...")
            for package in batch:
                if not run_command(f"{pip_cmd} install {package}", f"Installing {package}", check=False):
                    print(f"⚠️ Failed to install {package}, continuing...")
    
    return True

def verify_installation():
    """Verify key installations"""
    print("\n🔍 Verifying installation...")
    
    test_imports = [
        ("torch", "PyTorch"),
        ("transformers", "Transformers"),
        ("numpy", "NumPy"),
        ("pandas", "Pandas"),
        ("sklearn", "Scikit-learn"),
        ("redis", "Redis"),
        ("faiss", "FAISS"),
        ("networkx", "NetworkX"),
        ("nltk", "NLTK"),
        ("textblob", "TextBlob"),
        ("fastapi", "FastAPI")
    ]
    
    failed_imports = []
    
    for module, name in test_imports:
        try:
            __import__(module)
            print(f"✅ {name} - OK")
        except ImportError as e:
            print(f"❌ {name} - Failed: {e}")
            failed_imports.append(name)
    
    if failed_imports:
        print(f"\n⚠️ {len(failed_imports)} packages failed to import: {', '.join(failed_imports)}")
        print("Some features may not work properly.")
    else:
        print("\n🎉 All core packages installed successfully!")
    
    return len(failed_imports) == 0

def create_data_directories():
    """Create necessary data directories"""
    print("\n📁 Creating data directories...")
    
    directories = [
        "data",
        "data/patient_profiles",
        "data/conversation_history",
        "data/vector_stores",
        "data/models",
        "logs"
    ]
    
    for directory in directories:
        Path(directory).mkdir(parents=True, exist_ok=True)
        print(f"✅ Created {directory}")

def main():
    """Main installation process"""
    print("🧠 MediBrain Installation Script")
    print("=" * 50)
    
    # Check Python version
    if not check_python_version():
        sys.exit(1)
    
    # Setup virtual environment
    pip_cmd = setup_virtual_environment()
    if not pip_cmd:
        sys.exit(1)
    
    # Upgrade pip
    upgrade_pip(pip_cmd)
    
    # Install core dependencies
    install_core_dependencies(pip_cmd)
    
    # Install PyTorch
    install_pytorch(pip_cmd)
    
    # Install requirements
    if not install_requirements(pip_cmd):
        print("⚠️ Some requirements failed to install")
    
    # Install spaCy models
    install_spacy_models(pip_cmd)
    
    # Create data directories
    create_data_directories()
    
    # Verify installation
    success = verify_installation()
    
    print("\n" + "=" * 50)
    if success:
        print("🎉 MediBrain installation completed successfully!")
        print("\n📝 Next steps:")
        print("1. Activate virtual environment:")
        if os.name == 'nt':
            print("   venv\\Scripts\\activate")
        else:
            print("   source venv/bin/activate")
        print("2. Set up your .env file with API keys")
        print("3. Run: python medibrain_integration.py")
    else:
        print("⚠️ Installation completed with some issues.")
        print("Check the error messages above and install missing packages manually.")
    
    print("\n📚 For troubleshooting, see: docs/TROUBLESHOOTING.md")

if __name__ == "__main__":
    main()
