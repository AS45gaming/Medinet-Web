import React, { useState, useRef, useCallback } from "react";
import { chatAPI } from "../services/chatbotapi.ts";
import {
    Microscope, Upload, FileText, AlertTriangle, CheckCircle2,
    X, Loader2, ChevronDown, ChevronUp, Activity, Dna,
    ShieldAlert, Shield, TriangleAlert, Info, ClipboardList,
    Stethoscope, SendHorizonal, FlaskConical
} from "lucide-react";
import ReactMarkdown from "react-markdown";

// ─── Types ───────────────────────────────────────────────────────────────────

interface PathologyAnalysis {
    success: boolean;
    verdict: string;
    verdict_label: string;
    cancer_probability: number;
    urgency: string;
    urgency_badge: string;
    detected_cancer_type: {
        name: string | null;
        subtypes: string[];
        staging: Record<string, string> | null;
        pathology_markers: string[];
    };
    evidence: {
        cancer_indicators_found: string[];
        precancerous_indicators: string[];
        benign_indicators: string[];
        indeterminate_phrases: string[];
    };
    tnm_staging: {
        raw: string;
        T: string;
        N: string;
        M: string;
    } | null;
    margin_status: { status: string; meaning: string } | null;
    gleason_info: { score: string; raw: string } | null;
    report_sections_found: string[];
    risk_assessment: {
        confidence?: string;
        recommendation?: string;
        urgency?: string;
    };
    ai_interpretation: string;
    model_info: {
        name: string;
        accuracy: number;
        disclaimer: string;
    };
    medical_disclaimer: string;
    filename?: string;
    extraction_method?: string;
    error?: string;
}

type InputMode = "file" | "text";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getVerdictConfig(verdict: string): {
    color: string;
    bg: string;
    border: string;
    icon: React.ReactNode;
    label: string;
    ring: string;
} {
    switch (verdict) {
        case "CANCER_DETECTED":
            return {
                color: "text-red-300",
                bg: "bg-red-950/60",
                border: "border-red-500/50",
                ring: "ring-red-500/30",
                icon: <AlertTriangle className="w-5 h-5 text-red-400" />,
                label: "Cancer Detected",
            };
        case "HIGHLY_SUSPICIOUS":
            return {
                color: "text-orange-300",
                bg: "bg-orange-950/60",
                border: "border-orange-500/50",
                ring: "ring-orange-500/30",
                icon: <ShieldAlert className="w-5 h-5 text-orange-400" />,
                label: "Highly Suspicious",
            };
        case "PRECANCEROUS_LESION":
            return {
                color: "text-yellow-300",
                bg: "bg-yellow-950/60",
                border: "border-yellow-500/50",
                ring: "ring-yellow-500/30",
                icon: <TriangleAlert className="w-5 h-5 text-yellow-400" />,
                label: "Precancerous Lesion",
            };
        case "LIKELY_BENIGN":
            return {
                color: "text-emerald-300",
                bg: "bg-emerald-950/60",
                border: "border-emerald-500/50",
                ring: "ring-emerald-500/30",
                icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
                label: "Likely Benign",
            };
        default:
            return {
                color: "text-blue-300",
                bg: "bg-blue-950/60",
                border: "border-blue-500/40",
                ring: "ring-blue-500/20",
                icon: <Info className="w-5 h-5 text-blue-400" />,
                label: "Indeterminate",
            };
    }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ProbabilityBar({ value }: { value: number }) {
    const color =
        value >= 70 ? "from-red-600 to-red-400" :
            value >= 45 ? "from-orange-500 to-orange-300" :
                value >= 20 ? "from-yellow-500 to-yellow-300" :
                    "from-emerald-500 to-emerald-400";
    return (
        <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-mono text-gray-400">Cancer Probability Score</span>
                <span className="text-sm font-bold text-white font-mono">{value}<span className="text-gray-400">/100</span></span>
            </div>
            <div className="h-3 bg-gray-800 rounded-full overflow-hidden ring-1 ring-gray-700">
                <div
                    className={`h-full bg-gradient-to-r ${color} rounded-full transition-all duration-700`}
                    style={{ width: `${Math.max(2, value)}%` }}
                />
            </div>
        </div>
    );
}

function EvidenceSection({ title, items, color }: { title: string; items: string[]; color: string }) {
    if (!items.length) return null;
    return (
        <div className="mt-3">
            <div className={`text-xs font-mono font-semibold ${color} mb-1.5 uppercase tracking-wider`}>{title}</div>
            <div className="flex flex-wrap gap-1.5">
                {items.map((item, i) => (
                    <span
                        key={i}
                        className={`px-2 py-0.5 rounded-full text-xs border ${color.includes("red") ? "border-red-500/30 bg-red-900/20 text-red-300" : color.includes("emerald") ? "border-emerald-500/30 bg-emerald-900/20 text-emerald-300" : color.includes("yellow") ? "border-yellow-500/30 bg-yellow-900/20 text-yellow-300" : "border-gray-600 bg-gray-800/50 text-gray-400"}`}
                    >
                        {item}
                    </span>
                ))}
            </div>
        </div>
    );
}

function ResultCard({ analysis }: { analysis: PathologyAnalysis }) {
    const [showDetails, setShowDetails] = useState(false);
    const cfg = getVerdictConfig(analysis.verdict);

    return (
        <div className={`rounded-xl border ${cfg.border} ${cfg.bg} ring-1 ${cfg.ring} overflow-hidden`}>
            {/* Header */}
            <div className={`flex items-center gap-3 p-4 border-b ${cfg.border}`}>
                <div className="p-2 bg-black/30 rounded-lg">
                    {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-bold text-sm ${cfg.color}`}>{analysis.verdict_label}</span>
                        <span className="text-xs px-2 py-0.5 bg-black/30 rounded-full text-gray-400 font-mono border border-gray-700">
                            {analysis.urgency_badge}
                        </span>
                    </div>
                    {analysis.detected_cancer_type?.name && (
                        <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                            <Dna className="w-3 h-3" />
                            {analysis.detected_cancer_type.name}
                        </div>
                    )}
                </div>
            </div>

            {/* Probability Bar */}
            <div className="px-4 pt-4 pb-2">
                <ProbabilityBar value={analysis.cancer_probability} />
            </div>

            {/* AI Interpretation */}
            <div className="px-4 py-3">
                <div className="text-xs font-mono text-cyan-400 mb-2 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    AI INTERPRETATION
                </div>
                <div className="text-sm text-gray-200 leading-relaxed max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                    <ReactMarkdown>{analysis.ai_interpretation}</ReactMarkdown>
                </div>
            </div>

            {/* Details Toggle */}
            <button
                onClick={() => setShowDetails(v => !v)}
                className="w-full flex items-center justify-center gap-1. py-2.5 text-xs text-gray-400 hover:text-gray-300 border-t border-gray-700/50 transition-colors gap-1"
            >
                {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showDetails ? "Hide" : "Show"} detailed findings
            </button>

            {showDetails && (
                <div className="px-4 pb-4 space-y-4 border-t border-gray-700/50 pt-3">
                    {/* Evidence */}
                    <div>
                        <div className="text-xs font-mono text-gray-400 uppercase mb-2 tracking-wider">Key Evidence</div>
                        <EvidenceSection
                            title="Cancer Indicators Found"
                            items={analysis.evidence.cancer_indicators_found}
                            color="text-red-400"
                        />
                        <EvidenceSection
                            title="Precancerous Indicators"
                            items={analysis.evidence.precancerous_indicators}
                            color="text-yellow-400"
                        />
                        <EvidenceSection
                            title="Benign Indicators"
                            items={analysis.evidence.benign_indicators}
                            color="text-emerald-400"
                        />
                        {analysis.evidence.indeterminate_phrases.length > 0 && (
                            <EvidenceSection
                                title="Indeterminate Phrases"
                                items={analysis.evidence.indeterminate_phrases}
                                color="text-gray-400"
                            />
                        )}
                    </div>

                    {/* TNM Staging */}
                    {analysis.tnm_staging && (
                        <div className="p-3 bg-black/30 rounded-lg border border-gray-700">
                            <div className="text-xs font-mono text-cyan-400 mb-2 font-semibold">TNM STAGING: {analysis.tnm_staging.raw}</div>
                            <div className="space-y-1 text-xs text-gray-300">
                                <div><span className="text-cyan-400 font-mono">T —</span> {analysis.tnm_staging.T}</div>
                                <div><span className="text-blue-400 font-mono">N —</span> {analysis.tnm_staging.N}</div>
                                <div><span className="text-purple-400 font-mono">M —</span> {analysis.tnm_staging.M}</div>
                            </div>
                        </div>
                    )}

                    {/* Margin Status */}
                    {analysis.margin_status && (
                        <div className="p-3 bg-black/30 rounded-lg border border-gray-700">
                            <div className="text-xs font-mono text-yellow-400 mb-1 font-semibold">MARGIN STATUS</div>
                            <div className="text-xs text-gray-300">
                                <span className="text-white">{analysis.margin_status.status}</span> — {analysis.margin_status.meaning}
                            </div>
                        </div>
                    )}

                    {/* Gleason Score */}
                    {analysis.gleason_info && (
                        <div className="p-3 bg-black/30 rounded-lg border border-gray-700">
                            <div className="text-xs font-mono text-purple-400 mb-1 font-semibold">GLEASON SCORE</div>
                            <div className="text-xs text-gray-300">Score: <span className="text-white font-semibold">{analysis.gleason_info.score}</span></div>
                        </div>
                    )}

                    {/* Cancer type details */}
                    {analysis.detected_cancer_type?.pathology_markers?.length > 0 && (
                        <div>
                            <div className="text-xs font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Relevant Pathology Markers</div>
                            <div className="flex flex-wrap gap-1.5">
                                {analysis.detected_cancer_type.pathology_markers.map((m, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-blue-900/20 border border-blue-500/30 text-blue-300 rounded text-xs font-mono">
                                        {m}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Sections found */}
                    {analysis.report_sections_found?.length > 0 && (
                        <div>
                            <div className="text-xs font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Report Sections Detected</div>
                            <div className="flex flex-wrap gap-1.5">
                                {analysis.report_sections_found.map((s, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-gray-800 border border-gray-700 text-gray-300 rounded text-xs">
                                        {s}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Risk Recommendation */}
                    {analysis.risk_assessment?.recommendation && (
                        <div className="p-3 bg-black/20 rounded-lg border border-gray-800">
                            <div className="text-xs font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Recommended Action</div>
                            <div className="text-xs text-gray-200">{analysis.risk_assessment.recommendation}</div>
                        </div>
                    )}

                    {/* Extraction info */}
                    {analysis.filename && (
                        <div className="text-xs text-gray-600 flex items-center gap-1.5">
                            <FileText className="w-3 h-3" />
                            <span>{analysis.filename}</span>
                            {analysis.extraction_method && <span>· {analysis.extraction_method}</span>}
                        </div>
                    )}
                </div>
            )}

            {/* Disclaimer */}
            <div className="px-4 pb-4">
                <div className="p-2 bg-black/20 border border-gray-700/50 rounded text-xs text-gray-500 leading-relaxed">
                    ⚠️ {analysis.medical_disclaimer}
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface PathologyReportComponentProps {
    /**
     * Called when the user closes/dismisses the pathology panel.
     */
    onClose?: () => void;
    /**
     * Called when analysis result is ready, so parent can add a message to the chat.
     */
    onResult?: (analysis: PathologyAnalysis) => void;
    userId?: string;
}

const PathologyReportComponent: React.FC<PathologyReportComponentProps> = ({
    onClose,
    onResult,
    userId,
}) => {
    const [mode, setMode] = useState<InputMode>("file");
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [reportText, setReportText] = useState("");
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState<PathologyAnalysis | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const ALLOWED_TYPES = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/tiff",
        "image/bmp",
    ];
    const MAX_SIZE_MB = 20;

    const validateFile = (file: File): string | null => {
        if (!ALLOWED_TYPES.includes(file.type) &&
            !file.name.toLowerCase().match(/\.(pdf|jpg|jpeg|png|tiff|tif|bmp)$/)) {
            return "Unsupported file type. Please upload a PDF or image (JPG, PNG, TIFF).";
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            return `File exceeds ${MAX_SIZE_MB}MB limit.`;
        }
        return null;
    };

    const handleFileChange = (file: File) => {
        const err = validateFile(file);
        if (err) { setError(err); return; }
        setSelectedFile(file);
        setError(null);
        setResult(null);
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFileChange(file);
    }, []);

    const handleAnalyze = async () => {
        setError(null);
        setResult(null);
        setAnalyzing(true);

        try {
            let response;
            if (mode === "file") {
                if (!selectedFile) { setError("Please select a file."); setAnalyzing(false); return; }
                response = await chatAPI.pathologyAnalyzeFile(selectedFile, userId);
            } else {
                if (!reportText.trim()) { setError("Please paste your pathology report text."); setAnalyzing(false); return; }
                response = await chatAPI.pathologyAnalyzeText(reportText, userId);
            }

            if (response.success && response.data) {
                setResult(response.data as PathologyAnalysis);
                onResult?.(response.data as PathologyAnalysis);
            } else {
                setError(response.data?.error || response.message || "Analysis failed. Please try again.");
            }
        } catch (err: any) {
            setError(err.message || "Unexpected error during analysis.");
        } finally {
            setAnalyzing(false);
        }
    };

    const handleReset = () => {
        setResult(null);
        setError(null);
        setSelectedFile(null);
        setReportText("");
    };

    return (
        <div className="flex flex-col h-full bg-gray-950 text-white rounded-xl overflow-hidden border border-gray-800">
            {/* ── Header ── */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-900/40 to-gray-900 border-b border-gray-800">
                <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-purple-500/15 rounded-lg border border-purple-500/30">
                        <Microscope className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-purple-300 font-mono">PATHOLOGY TUMOR DETECTION AI</div>
                        <div className="text-xs text-gray-500">Upload report → Instant cancer analysis</div>
                    </div>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* ── Mode Toggle ── */}
                {!result && (
                    <div className="flex rounded-lg overflow-hidden border border-gray-700 bg-gray-900">
                        {(["file", "text"] as InputMode[]).map((m) => (
                            <button
                                key={m}
                                onClick={() => { setMode(m); setError(null); }}
                                className={`flex-1 py-2 text-xs font-mono font-semibold transition-colors flex items-center justify-center gap-1.5 ${mode === m
                                        ? "bg-purple-700/60 text-purple-200"
                                        : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                                    }`}
                            >
                                {m === "file" ? <Upload className="w-3.5 h-3.5" /> : <ClipboardList className="w-3.5 h-3.5" />}
                                {m === "file" ? "Upload File (PDF/Image)" : "Paste Report Text"}
                            </button>
                        ))}
                    </div>
                )}

                {/* ── Input Area ── */}
                {!result && (
                    <>
                        {mode === "file" ? (
                            <div
                                className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${isDragging ? "border-purple-400 bg-purple-900/20" :
                                        selectedFile ? "border-cyan-500/50 bg-cyan-900/10" :
                                            "border-gray-700 hover:border-gray-600 bg-gray-900/50"
                                    }`}
                                onClick={() => fileInputRef.current?.click()}
                                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.tiff,.tif,.bmp"
                                    className="hidden"
                                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileChange(f); }}
                                />
                                {selectedFile ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <FileText className="w-8 h-8 text-cyan-400" />
                                        <div className="text-sm text-cyan-300 font-semibold">{selectedFile.name}</div>
                                        <div className="text-xs text-gray-500">{(selectedFile.size / 1024).toFixed(1)} KB · Ready for analysis</div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setError(null); }}
                                            className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1 mt-1"
                                        >
                                            <X className="w-3 h-3" /> Remove
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-3">
                                        <Upload className="w-8 h-8 text-gray-500" />
                                        <div className="text-sm text-gray-400">Drop your pathology report here</div>
                                        <div className="text-xs text-gray-600">PDF, JPG, PNG, TIFF · Max 20MB</div>
                                        <div className="px-3 py-1.5 bg-purple-700/30 border border-purple-600/40 rounded-lg text-xs text-purple-300 font-mono">
                                            Click to browse
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="text-xs text-gray-400 font-mono">Paste pathology report text below:</div>
                                <textarea
                                    value={reportText}
                                    onChange={(e) => setReportText(e.target.value)}
                                    placeholder={`Example:\nDiagnosis: Invasive Ductal Carcinoma (IDC)\nGrade: 3 (High grade)\nER: Positive, PR: Positive, HER2: Negative\npT2 N1 M0...`}
                                    rows={8}
                                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:border-purple-500/50 transition-colors font-mono leading-relaxed"
                                />
                                <div className="text-xs text-gray-600 flex items-center gap-1">
                                    <FlaskConical className="w-3 h-3" />
                                    {reportText.length} characters
                                </div>
                            </div>
                        )}

                        {/* Error */}
                        {error && (
                            <div className="flex items-start gap-2 p-3 bg-red-950/50 border border-red-500/30 rounded-lg">
                                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                                <span className="text-xs text-red-300">{error}</span>
                            </div>
                        )}

                        {/* Analyze Button */}
                        <button
                            onClick={handleAnalyze}
                            disabled={analyzing || (mode === "file" ? !selectedFile : !reportText.trim())}
                            className="w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white shadow-lg shadow-purple-900/30"
                        >
                            {analyzing ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Analyzing Report… This may take 10-20 seconds</span>
                                </>
                            ) : (
                                <>
                                    <Microscope className="w-4 h-4" />
                                    <span>Analyze for Cancer / Tumor Detection</span>
                                </>
                            )}
                        </button>

                        {/* Info note */}
                        <div className="flex items-start gap-2 p-3 bg-gray-900 border border-gray-800 rounded-lg">
                            <Info className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                            <div className="text-xs text-gray-500 leading-relaxed">
                                This AI analyzes pathology report text for cancer indicators using trained medical knowledge. It supports breast, lung, colon, prostate, cervical, lymphoma, melanoma, and leukemia reports. Always confirm results with your doctor.
                            </div>
                        </div>
                    </>
                )}

                {/* ── Loading Indicator ── */}
                {analyzing && (
                    <div className="flex flex-col items-center justify-center py-8 gap-4">
                        <div className="relative">
                            <div className="w-16 h-16 rounded-full border-2 border-purple-500/30 flex items-center justify-center">
                                <Microscope className="w-7 h-7 text-purple-400 animate-pulse" />
                            </div>
                            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-500 animate-spin" />
                        </div>
                        <div className="text-center space-y-1">
                            <div className="text-sm text-purple-300 font-mono font-semibold">ANALYZING PATHOLOGY REPORT</div>
                            <div className="text-xs text-gray-500">Scanning for cancer indicators · Matching patterns · Generating interpretation</div>
                        </div>
                    </div>
                )}

                {/* ── Results ── */}
                {result && !analyzing && (
                    <div className="space-y-3">
                        <ResultCard analysis={result} />
                        <div className="flex gap-2">
                            <button
                                onClick={handleReset}
                                className="flex-1 py-2.5 text-sm font-semibold rounded-xl border border-gray-700 text-gray-300 hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                            >
                                <Stethoscope className="w-4 h-4" /> Analyze Another Report
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PathologyReportComponent;
