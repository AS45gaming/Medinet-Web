import React, { useState, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Info, 
  Loader2,
  Eye,
  Activity,
  Shield,
  AlertCircle,
  X,
  Plus,
  Send
} from 'lucide-react';

interface SkinAnalysisResult {
  success: boolean;
  timestamp: string;
  imageInfo: {
    filename: string;
    size: number;
    mimeType: string;
  };
  analysis: {
    possibleConditions?: string[];
    primaryCondition?: string;
    severity?: string;
    riskLevel?: string;
    cancerWarning?: boolean;
    abcdeFindings?: {
      asymmetry: string;
      border: string;
      color: string;
      diameter: string;
      evolution: string;
    };
    characteristics?: {
      color: string;
      texture: string;
      size: string;
      location: string;
    };
    treatmentRecommendations?: string[];
    whenToSeeDoctor?: string;
    followUpCare?: string;
    rawAnalysis?: string;
    parseError?: boolean;
  };
  medicalDisclaimer: string;
  recommendations: string[];
}

interface SymptomForm {
  symptoms: string;
  duration: string;
  painLevel: string;
  medicalHistory: string;
}

const SkinAnalysisComponent: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<SkinAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [showAdvancedForm, setShowAdvancedForm] = useState(false);
  const [symptomForm, setSymptomForm] = useState<SymptomForm>({
    symptoms: '',
    duration: '',
    painLevel: '',
    medicalHistory: ''
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatbotUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setError('Please select a JPEG or PNG image file.');
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB.');
        return;
      }

      setSelectedImage(file);
      setError('');
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      const input = fileInputRef.current;
      if (input) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        input.files = dataTransfer.files;
        const changeEvent = new Event('change', { bubbles: true });
        input.dispatchEvent(changeEvent);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const analyzeImage = async (quickAnalysis = false) => {
    if (!selectedImage) {
      setError('Please select an image first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('image', selectedImage);

      // Add symptom data if advanced form is enabled
      if (showAdvancedForm) {
        Object.entries(symptomForm).forEach(([key, value]) => {
          if (value.trim()) {
            formData.append(key, value);
          }
        });
      }

      const endpoint = quickAnalysis ? '/api/chat/skin/analyze-skin-quick' : '/api/chat/skin/analyze-skin';
      
      const response = await fetch(`${chatbotUrl}${endpoint}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: SkinAnalysisResult = await response.json();
      
      if (result.success) {
        setAnalysisResult(result);
      } else {
        setError(result.message || 'Analysis failed');
      }
    } catch (err: any) {
      console.error('Skin analysis error:', err);
      setError(err.message || 'Failed to analyze image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetAnalysis = () => {
    setSelectedImage(null);
    setImagePreview('');
    setAnalysisResult(null);
    setError('');
    setSymptomForm({
      symptoms: '',
      duration: '',
      painLevel: '',
      medicalHistory: ''
    });
    setShowAdvancedForm(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getRiskLevelColor = (riskLevel?: string) => {
    switch (riskLevel?.toLowerCase()) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'moderate':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity?.toLowerCase()) {
      case 'severe':
        return 'text-red-600';
      case 'moderate':
        return 'text-orange-600';
      case 'mild':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-6 mb-6">
        <div className="flex items-center">
          <Camera className="w-8 h-8 mr-3" />
          <div>
            <h1 className="text-2xl font-bold">AI Skin Disease Analysis</h1>
            <p className="text-blue-100">Advanced dermatology AI analysis with medical disclaimer</p>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Upload className="w-5 h-5 mr-2" />
          Upload Skin Image
        </h2>

        {/* Drag and Drop Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            selectedImage ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          {imagePreview ? (
            <div className="space-y-4">
              <img
                src={imagePreview}
                alt="Skin analysis preview"
                className="max-w-full max-h-64 mx-auto rounded-lg shadow-md"
              />
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-green-600 font-medium">Image selected for analysis</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Camera className="w-12 h-12 text-gray-400 mx-auto" />
              <div>
                <p className="text-lg font-medium text-gray-700">Drag & drop image here</p>
                <p className="text-sm text-gray-500">or click to browse</p>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Select Image
              </button>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png"
          onChange={handleImageSelect}
          className="hidden"
        />

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2 mt-0.5" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* Advanced Symptom Form */}
        <div className="mt-6">
          <button
            onClick={() => setShowAdvancedForm(!showAdvancedForm)}
            className="flex items-center text-blue-600 hover:text-blue-700 font-medium"
          >
            <Plus className="w-4 h-4 mr-1" />
            {showAdvancedForm ? 'Hide' : 'Add'} Additional Symptoms
          </button>

          {showAdvancedForm && (
            <div className="mt-4 space-y-4 bg-gray-50 p-4 rounded-lg">
              <div>
                <label className="block text-sm font-medium mb-1">Symptoms</label>
                <textarea
                  value={symptomForm.symptoms}
                  onChange={(e) => setSymptomForm({...symptomForm, symptoms: e.target.value})}
                  className="w-full p-2 border rounded-lg"
                  rows={2}
                  placeholder="e.g., itching, pain, redness, swelling..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Duration</label>
                  <input
                    type="text"
                    value={symptomForm.duration}
                    onChange={(e) => setSymptomForm({...symptomForm, duration: e.target.value})}
                    className="w-full p-2 border rounded-lg"
                    placeholder="e.g., 2 weeks, 3 days"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Pain Level (1-10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={symptomForm.painLevel}
                    onChange={(e) => setSymptomForm({...symptomForm, painLevel: e.target.value})}
                    className="w-full p-2 border rounded-lg"
                    placeholder="1-10"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Medical History</label>
                <textarea
                  value={symptomForm.medicalHistory}
                  onChange={(e) => setSymptomForm({...symptomForm, medicalHistory: e.target.value})}
                  className="w-full p-2 border rounded-lg"
                  rows={2}
                  placeholder="Relevant medical conditions, medications, allergies..."
                />
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex space-x-4">
          <button
            onClick={() => analyzeImage(false)}
            disabled={!selectedImage || loading}
            className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Eye className="w-5 h-5 mr-2" />
                Full Analysis
              </>
            )}
          </button>
          
          <button
            onClick={() => analyzeImage(true)}
            disabled={!selectedImage || loading}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Activity className="w-5 h-5 mr-2" />
                Quick
              </>
            )}
          </button>
          
          {selectedImage && (
            <button
              onClick={resetAnalysis}
              disabled={loading}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Analysis Results */}
      {analysisResult && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
              Analysis Results
            </h2>
            <span className="text-sm text-gray-500">
              {new Date(analysisResult.timestamp).toLocaleString()}
            </span>
          </div>

          {/* Medical Disclaimer */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <Info className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" />
              <div>
                <h3 className="font-medium text-yellow-800 mb-1">Medical Disclaimer</h3>
                <p className="text-sm text-yellow-700">{analysisResult.medicalDisclaimer}</p>
              </div>
            </div>
          </div>

          {/* Analysis Content */}
          {analysisResult.analysis.parseError ? (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2">AI Analysis</h3>
              <p className="whitespace-pre-wrap">{analysisResult.analysis.rawAnalysis}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Primary Condition & Risk */}
              {analysisResult.analysis.primaryCondition && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-medium text-blue-800 mb-2">Most Likely Condition</h3>
                    <p className="text-lg font-semibold text-blue-900">{analysisResult.analysis.primaryCondition}</p>
                  </div>
                  
                  <div className={`p-4 rounded-lg border ${getRiskLevelColor(analysisResult.analysis.riskLevel)}`}>
                    <h3 className="font-medium mb-2">Risk Level</h3>
                    <p className="text-lg font-semibold">{analysisResult.analysis.riskLevel?.toUpperCase()}</p>
                  </div>
                </div>
              )}

              {/* Cancer Warning */}
              {analysisResult.analysis.cancerWarning && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <AlertCircle className="w-5 h-5 text-red-600 mr-2 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-red-800 mb-1">⚠️ Cancer Warning Signs Detected</h3>
                      <p className="text-sm text-red-700">
                        The analysis has identified potential warning signs that may indicate skin cancer. 
                        Please seek immediate dermatologist consultation.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ABCDE Findings */}
              {analysisResult.analysis.abcdeFindings && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium mb-3">ABCDE Analysis (Melanoma Detection)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(analysisResult.analysis.abcdeFindings).map(([key, value]) => (
                      <div key={key} className="flex items-start">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
                          {key[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium capitalize">{key}:</p>
                          <p className="text-sm text-gray-600">{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Characteristics */}
              {analysisResult.analysis.characteristics && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium mb-3">Visual Characteristics</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(analysisResult.analysis.characteristics).map(([key, value]) => (
                      <div key={key}>
                        <p className="font-medium capitalize">{key}:</p>
                        <p className="text-sm text-gray-600">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Possible Conditions */}
              {analysisResult.analysis.possibleConditions && (
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h3 className="font-medium text-purple-800 mb-2">Possible Conditions</h3>
                  <ul className="space-y-1">
                    {analysisResult.analysis.possibleConditions.map((condition, index) => (
                      <li key={index} className="flex items-center">
                        <Shield className="w-4 h-4 text-purple-600 mr-2" />
                        {condition}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Treatment Recommendations */}
              {analysisResult.analysis.treatmentRecommendations && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-medium text-green-800 mb-2">Treatment Recommendations</h3>
                  <ul className="space-y-1">
                    {analysisResult.analysis.treatmentRecommendations.map((recommendation, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="w-4 h-4 text-green-600 mr-2 mt-0.5" />
                        {recommendation}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* When to See Doctor */}
              {analysisResult.analysis.whenToSeeDoctor && (
                <div className="bg-orange-50 p-4 rounded-lg">
                  <h3 className="font-medium text-orange-800 mb-2">When to See a Doctor</h3>
                  <p className="text-orange-700">{analysisResult.analysis.whenToSeeDoctor}</p>
                </div>
              )}

              {/* Follow-up Care */}
              {analysisResult.analysis.followUpCare && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-medium text-blue-800 mb-2">Follow-up Care</h3>
                  <p className="text-blue-700">{analysisResult.analysis.followUpCare}</p>
                </div>
              )}
            </div>
          )}

          {/* General Recommendations */}
          {analysisResult.recommendations && (
            <div className="mt-6 bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2">General Recommendations</h3>
              <ul className="space-y-1">
                {analysisResult.recommendations.map((recommendation, index) => (
                  <li key={index} className="flex items-start">
                    <Clock className="w-4 h-4 text-gray-600 mr-2 mt-0.5" />
                    {recommendation}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SkinAnalysisComponent;
