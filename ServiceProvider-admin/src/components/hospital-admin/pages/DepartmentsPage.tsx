import React, { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useServiceAuth } from "../../../pages/ServiceAuthProvider";
import {
  Building2,
  Activity,
  Stethoscope,
  HeartPulse,
  Baby,
  Microscope,
  Radiation,
  Syringe,
  X,
  Plus,
  User,
  Star,
  Clock,
  Video,
  Phone,
  Edit2,
  Trash2,
  Save,
  ImageIcon,
  AlertCircle,
  Users,
  Calendar,
  MapPin,
  Globe,
  ChevronRight,
  Upload,
  Check,
  Eye,
} from "lucide-react";


// ==================== ICON MAPPING ====================
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Building2,
  Activity,
  Stethoscope,
  HeartPulse,
  Baby,
  Microscope,
  Radiation,
  Syringe,
};

// ==================== TYPES ====================
type Doctor = {
  id: string;
  name: string;
  specialty: string;
  department: string;
  experience: number;
  qualification: string;
  rating: number;
  image: string;
  consultationTypes: ("in-person" | "video" | "audio")[];
  fees: {
    "in-person": number;
    video: number;
    audio: number;
  };
  availability: string[];
  workingHours: {
    start: string;
    end: string;
  };
  isAvailable: boolean;
  bio: string;
  languages: string[];
};

type Department = {
  id: string;
  name: string;
  description: string;
  nonDoctorStaff: number;
  doctorsCount: number;
  patients: number;
  head: string;
  status: "Active" | "Inactive";
  color: string;
  Icon: string; // Changed from React.ComponentType to string for persistence
};

// ==================== FORM COMPONENTS ====================
const AddDepartmentModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onAdd: (dept: Omit<Department, "id" | "Icon" | "color" | "status" | "doctorsCount" | "patients">) => void;
}> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    nonDoctorStaff: "",
    head: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Department name is required";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    if (!formData.nonDoctorStaff) {
      newErrors.nonDoctorStaff = "Number of staff is required";
    } else if (parseInt(formData.nonDoctorStaff) <= 0) {
      newErrors.nonDoctorStaff = "Staff count must be greater than 0";
    }

    if (!formData.head.trim()) {
      newErrors.head = "Department head is required";
    } else if (formData.head.trim().length < 5) {
      newErrors.head = "Valid doctor name required (min 5 characters)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    onAdd({
      name: formData.name.trim(),
      description: formData.description.trim(),
      nonDoctorStaff: parseInt(formData.nonDoctorStaff),
      head: formData.head.trim(),
    });

    setFormData({ name: "", description: "", nonDoctorStaff: "", head: "" });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-scale-in">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="h-6 w-6 text-blue-600" />
              Add New Department
            </h3>
            <p className="text-sm text-slate-500 mt-1">Create a new department with staff details</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-500 hover:text-slate-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Department Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              className={`w-full px-4 py-3 rounded-lg border transition ${errors.name
                ? 'border-rose-500 focus:ring-rose-500'
                : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                }`}
              placeholder="e.g., Cardiology, Neurology"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500 flex items-center">
                <AlertCircle className="h-3 w-3 mr-1" /> {errors.name}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                if (errors.description) setErrors({ ...errors, description: '' });
              }}
              rows={4}
              className={`w-full px-4 py-3 rounded-lg border transition ${errors.description
                ? 'border-rose-500 focus:ring-rose-500'
                : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                }`}
              placeholder="Brief description of the department's focus and services"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-500 flex items-center">
                <AlertCircle className="h-3 w-3 mr-1" /> {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Non-Doctor Staff <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={formData.nonDoctorStaff}
                onChange={(e) => {
                  setFormData({ ...formData, nonDoctorStaff: e.target.value });
                  if (errors.nonDoctorStaff) setErrors({ ...errors, nonDoctorStaff: '' });
                }}
                className={`w-full px-4 py-3 rounded-lg border transition ${errors.nonDoctorStaff
                  ? 'border-rose-500 focus:ring-rose-500'
                  : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                placeholder="e.g., 5"
              />
              {errors.nonDoctorStaff && (
                <p className="mt-1 text-xs text-rose-500 flex items-center">
                  <AlertCircle className="h-3 w-3 mr-1" /> {errors.nonDoctorStaff}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Department Head <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.head}
                onChange={(e) => {
                  setFormData({ ...formData, head: e.target.value });
                  if (errors.head) setErrors({ ...errors, head: '' });
                }}
                className={`w-full px-4 py-3 rounded-lg border transition ${errors.head
                  ? 'border-rose-500 focus:ring-rose-500'
                  : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                placeholder="e.g., Dr. Sarah Johnson"
              />
              {errors.head && (
                <p className="mt-1 text-xs text-rose-500 flex items-center">
                  <AlertCircle className="h-3 w-3 mr-1" /> {errors.head}
                </p>
              )}
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
            <p className="text-sm text-blue-800 flex items-start">
              <Info className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
              <span>
                Doctors will be added separately after creating the department.
                The doctor count will update automatically when doctors are assigned.
              </span>
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setFormData({ name: "", description: "", nonDoctorStaff: "", head: "" });
                setErrors({});
                onClose();
              }}
              className="px-6 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 transition font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-90 transition font-medium shadow-lg"
            >
              <Save className="h-4 w-4 inline mr-2" />
              Create Department
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AddDoctorModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onAdd: (doctor: Omit<Doctor, "id">) => void;
  departments: Department[];
  selectedDepartmentId?: string;
}> = ({ isOpen, onClose, onAdd, departments, selectedDepartmentId }) => {
  const [formData, setFormData] = useState<Omit<Doctor, "id">>({
    name: "",
    specialty: "",
    department: selectedDepartmentId || "",
    experience: 0,
    qualification: "",
    rating: 5,
    image: "",
    consultationTypes: [],
    fees: { "in-person": 0, video: 0, audio: 0 },
    availability: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    workingHours: { start: "09:00", end: "17:00" },
    isAvailable: true,
    bio: "",
    languages: ["English"],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const consultationLabels = {
    "in-person": "In-Person",
    video: "Video Call",
    audio: "Audio Call"
  };

  const consultationIcons = {
    "in-person": <Stethoscope className="h-4 w-4" />,
    video: <Video className="h-4 w-4" />,
    audio: <Phone className="h-4 w-4" />
  };

  const consultationColors = {
    "in-person": "bg-blue-100 text-blue-600",
    video: "bg-emerald-100 text-emerald-600",
    audio: "bg-amber-100 text-amber-600"
  };

  const languageOptions = ["English", "Hindi", "Odia", "Bengali", "Tamil", "Spanish", "French", "Mandarin"];
  const availabilityOptions = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Name validation
    if (!formData.name?.trim()) {
      newErrors.name = "Full name is required";
    } else if (formData.name.trim().length < 5) {
      newErrors.name = "Name must be at least 5 characters";
    }

    // Specialty validation
    if (!formData.specialty?.trim()) {
      newErrors.specialty = "Specialty is required";
    } else if (formData.specialty.trim().length < 3) {
      newErrors.specialty = "Specialty must be at least 3 characters";
    }

    // Department validation
    if (!formData.department) {
      newErrors.department = "Please select a department";
    }

    // Experience validation
    if (!formData.experience || formData.experience <= 0) {
      newErrors.experience = "Experience must be greater than 0";
    } else if (formData.experience > 50) {
      newErrors.experience = "Experience cannot exceed 50 years";
    }

    // Qualification validation
    if (!formData.qualification?.trim()) {
      newErrors.qualification = "Qualification is required";
    } else if (formData.qualification.trim().length < 5) {
      newErrors.qualification = "Qualification must be at least 5 characters";
    }

    // Bio validation
    if (!formData.bio?.trim()) {
      newErrors.bio = "Bio is required";
    } else if (formData.bio.trim().length < 20) {
      newErrors.bio = "Bio must be at least 20 characters";
    }

    // Consultation types validation
    if (!formData.consultationTypes || formData.consultationTypes.length === 0) {
      newErrors.consultationTypes = "Select at least one consultation type";
    }

    // Fees validation
    if (formData.consultationTypes.includes("in-person") && formData.fees["in-person"] <= 0) {
      newErrors.feesInPerson = "In-person fee must be greater than 0";
    }
    if (formData.consultationTypes.includes("video") && formData.fees.video <= 0) {
      newErrors.feesVideo = "Video fee must be greater than 0";
    }
    if (formData.consultationTypes.includes("audio") && formData.fees.audio <= 0) {
      newErrors.feesAudio = "Audio fee must be greater than 0";
    }

    // Languages validation
    if (!formData.languages || formData.languages.length === 0) {
      newErrors.languages = "Select at least one language";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toggleArrayItem = (array: string[], item: string) => {
    return array.includes(item)
      ? array.filter((i) => i !== item)
      : [...array, item];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Ensure all required fields have valid data
    const doctorData: Omit<Doctor, "id"> = {
      ...formData,
      name: formData.name.trim(),
      specialty: formData.specialty.trim(),
      qualification: formData.qualification.trim(),
      bio: formData.bio.trim(),
      experience: Number(formData.experience),
      rating: Number(formData.rating),
      fees: {
        "in-person": Number(formData.fees["in-person"]),
        video: Number(formData.fees.video),
        audio: Number(formData.fees.audio),
      },
    };

    onAdd(doctorData);
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setFormData({
      name: "",
      specialty: "",
      department: selectedDepartmentId || "",
      experience: 0,
      qualification: "",
      rating: 5,
      image: "",
      consultationTypes: [],
      fees: { "in-person": 0, video: 0, audio: 0 },
      availability: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      workingHours: { start: "09:00", end: "17:00" },
      isAvailable: true,
      bio: "",
      languages: ["English"],
    });
    setErrors({});
  };

  useEffect(() => {
    if (selectedDepartmentId) {
      setFormData(prev => ({ ...prev, department: selectedDepartmentId }));
    }
  }, [selectedDepartmentId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] my-8 animate-scale-in">
        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <User className="h-6 w-6 text-indigo-600" />
                Add New Doctor
              </h2>
              <p className="text-slate-600 mt-1">
                Fill in the doctor's professional details
              </p>
            </div>
            <button
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-500"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          {/* Basic Information */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  Basic Information
                </h3>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: '' });
                  }}
                  className={`w-full px-4 py-3 rounded-lg border transition ${errors.name
                    ? 'border-rose-500 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                  placeholder="e.g., Dr. Sarah Johnson"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-500 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" /> {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Medical Specialty <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.specialty}
                  onChange={(e) => {
                    setFormData({ ...formData, specialty: e.target.value });
                    if (errors.specialty) setErrors({ ...errors, specialty: '' });
                  }}
                  className={`w-full px-4 py-3 rounded-lg border transition ${errors.specialty
                    ? 'border-rose-500 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                  placeholder="e.g., Cardiology, Neurosurgery"
                />
                {errors.specialty && (
                  <p className="mt-1 text-xs text-rose-500 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" /> {errors.specialty}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Department <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => {
                    setFormData({ ...formData, department: e.target.value });
                    if (errors.department) setErrors({ ...errors, department: '' });
                  }}
                  className={`w-full px-4 py-3 rounded-lg border transition bg-white ${errors.department
                    ? 'border-rose-500 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <p className="mt-1 text-xs text-rose-500 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" /> {errors.department}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Experience (years) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formData.experience || ''}
                    onChange={(e) => {
                      setFormData({ ...formData, experience: parseInt(e.target.value) || 0 });
                      if (errors.experience) setErrors({ ...errors, experience: '' });
                    }}
                    className={`w-full px-4 py-3 rounded-lg border transition ${errors.experience
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                      }`}
                  />
                  {errors.experience && (
                    <p className="mt-1 text-xs text-rose-500 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" /> {errors.experience}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Qualifications <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.qualification}
                    onChange={(e) => {
                      setFormData({ ...formData, qualification: e.target.value });
                      if (errors.qualification) setErrors({ ...errors, qualification: '' });
                    }}
                    className={`w-full px-4 py-3 rounded-lg border transition ${errors.qualification
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                      }`}
                    placeholder="e.g., MD, FRCS"
                  />
                  {errors.qualification && (
                    <p className="mt-1 text-xs text-rose-500 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" /> {errors.qualification}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Professional Details */}
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Star className="h-5 w-5 text-amber-500" />
                  Professional Details
                </h3>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Profile Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="flex-1 px-4 py-3 rounded-l-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="https://example.com/image.jpg"
                  />
                  <button
                    type="button"
                    className="px-4 bg-slate-100 border border-slate-300 rounded-r-lg hover:bg-slate-200 transition"
                  >
                    <Upload className="h-5 w-5 text-slate-600" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Rating (out of 5)
                </label>
                <div className="flex items-center gap-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: star })}
                      className={`p-1 rounded transition ${star <= formData.rating
                        ? "text-amber-400 scale-110"
                        : "text-slate-300 hover:text-amber-300"
                        }`}
                    >
                      <Star className="h-6 w-6 fill-current" />
                    </button>
                  ))}
                  <span className="ml-2 text-lg font-bold text-slate-900">{formData.rating}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Bio <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => {
                    setFormData({ ...formData, bio: e.target.value });
                    if (errors.bio) setErrors({ ...errors, bio: '' });
                  }}
                  rows={3}
                  className={`w-full px-4 py-3 rounded-lg border transition ${errors.bio
                    ? 'border-rose-500 focus:ring-rose-500'
                    : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                  placeholder="Professional background, expertise, and patient care philosophy..."
                />
                {errors.bio && (
                  <p className="mt-1 text-xs text-rose-500 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" /> {errors.bio}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Consultation Types & Fees */}
          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Video className="h-5 w-5 text-purple-600" />
              Consultation Types & Fees
            </h3>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Consultation Types <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(["in-person", "video", "audio"] as const).map((type) => (
                  <label
                    key={type}
                    className={`flex items-center p-3 rounded-lg cursor-pointer transition border-2 ${formData.consultationTypes.includes(type)
                      ? "bg-indigo-50 border-indigo-500"
                      : "border-slate-300 hover:border-indigo-300"
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.consultationTypes.includes(type)}
                      onChange={(e) => {
                        const current = formData.consultationTypes;
                        setFormData({
                          ...formData,
                          consultationTypes: e.target.checked
                            ? [...current, type]
                            : current.filter(t => t !== type)
                        });
                        if (errors.consultationTypes) setErrors({ ...errors, consultationTypes: '' });
                      }}
                      className="hidden"
                    />
                    <div className={`mr-2 p-1.5 rounded ${consultationColors[type]}`}>
                      {consultationIcons[type]}
                    </div>
                    <span className="text-sm font-medium">{consultationLabels[type]}</span>
                  </label>
                ))}
              </div>
              {errors.consultationTypes && (
                <p className="mt-2 text-xs text-rose-500 flex items-center">
                  <AlertCircle className="h-3 w-3 mr-1" /> {errors.consultationTypes}
                </p>
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {Object.entries(formData.fees).map(([type, fee]) => (
                <div key={type}>
                  <label className="block text-sm font-medium text-slate-700 mb-1 capitalize">
                    {type} Fee ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={fee}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        fees: {
                          ...formData.fees,
                          [type]: parseFloat(e.target.value) || 0
                        }
                      });
                      const errorKey = `fees${type.charAt(0).toUpperCase() + type.slice(1)}`;
                      if (errors[errorKey]) setErrors({ ...errors, [errorKey]: '' });
                    }}
                    className={`w-full px-4 py-3 rounded-lg border transition ${errors[`fees${type.charAt(0).toUpperCase() + type.slice(1)}`]
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                      }`}
                    placeholder={`e.g., ${type === "in-person" ? 250 : type === "video" ? 180 : 120}`}
                    disabled={!formData.consultationTypes.includes(type as any)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Availability & Languages */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="border-b border-slate-200 pb-3 mb-3">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-emerald-600" />
                  Availability
                </h3>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Working Days
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {availabilityOptions.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          availability: toggleArrayItem(formData.availability, day),
                        })
                      }
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg border transition text-sm ${formData.availability.includes(day)
                        ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                        : "border-slate-300 text-slate-700 hover:bg-slate-50"
                        }`}
                    >
                      {formData.availability.includes(day) && (
                        <Check className="h-3 w-3" />
                      )}
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Working Hours
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={formData.workingHours.start}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          workingHours: {
                            ...formData.workingHours,
                            start: e.target.value,
                          },
                        })
                      }
                      className="px-4 py-3 rounded-l-lg border border-r-0 border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition flex-1"
                    />
                    <span className="px-4 py-3 border-y border-slate-300 bg-slate-50 text-slate-500 font-medium">
                      to
                    </span>
                    <input
                      type="time"
                      value={formData.workingHours.end}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          workingHours: {
                            ...formData.workingHours,
                            end: e.target.value,
                          },
                        })
                      }
                      className="px-4 py-3 rounded-r-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition flex-1"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isAvailable"
                    className="h-4 w-4 text-indigo-600 rounded focus:ring-indigo-500"
                    checked={formData.isAvailable}
                    onChange={(e) =>
                      setFormData({ ...formData, isAvailable: e.target.checked })
                    }
                  />
                  <label htmlFor="isAvailable" className="text-sm text-slate-700 font-medium">
                    Doctor is currently available for appointments
                  </label>
                </div>
              </div>
            </div>

            <div>
              <div className="border-b border-slate-200 pb-3 mb-3">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-purple-600" />
                  Languages
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {languageOptions.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      const current = formData.languages;
                      setFormData({
                        ...formData,
                        languages: current.includes(lang)
                          ? current.filter(l => l !== lang)
                          : [...current, lang]
                      });
                      if (errors.languages) setErrors({ ...errors, languages: '' });
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${formData.languages.includes(lang)
                      ? "bg-indigo-100 text-indigo-800 border border-indigo-300"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              {errors.languages && (
                <p className="mt-2 text-xs text-rose-500 flex items-center">
                  <AlertCircle className="h-3 w-3 mr-1" /> {errors.languages}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="px-6 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 transition font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:opacity-90 transition font-medium shadow-lg"
            >
              <Save className="h-4 w-4 inline mr-2" />
              Add Doctor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==================== DOCTOR CARD COMPONENT ====================
const DoctorCard: React.FC<{
  doctor: Doctor;
  onClick: () => void;
  department?: Department;
}> = ({ doctor, onClick, department }) => {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 overflow-hidden border-2 border-white shadow-md">
            {doctor.image ? (
              <img
                src={doctor.image}
                alt={doctor.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  // Fallback if image fails to load
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement!.innerHTML = `
                    <div class="h-full w-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xl font-bold">
                      ${doctor.name.charAt(0)}
                    </div>
                  `;
                }}
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xl font-bold">
                {doctor.name.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg">{doctor.name}</h3>
            <p className="text-slate-600 text-sm">{doctor.specialty}</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {department && (
                <span className={`text-xs px-2.5 py-1 ${department.color} rounded-full font-medium`}>
                  {department.name}
                </span>
              )}
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                <span className="text-xs font-medium text-slate-900">
                  {doctor.rating.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className={`px-3 py-1.5 rounded-full text-xs font-medium ${doctor.isAvailable
          ? 'bg-emerald-100 text-emerald-700'
          : 'bg-rose-100 text-rose-700'
          }`}>
          {doctor.isAvailable ? 'Available' : 'Busy'}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <Clock className="h-4 w-4" />
          <span>{doctor.experience} years exp</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <Users className="h-4 w-4" />
          <span>{doctor.qualification}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {doctor.consultationTypes.map((type) => (
          <span
            key={type}
            className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium capitalize"
          >
            {type}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-100">
        <div>
          <p className="text-xs text-slate-500">Fees from</p>
          <p className="font-bold text-slate-900">
            ${Math.min(...Object.values(doctor.fees).filter(fee => fee > 0))}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Languages:</span>
          <div className="flex -space-x-1">
            {doctor.languages.slice(0, 3).map((lang, i) => (
              <div
                key={i}
                className="h-6 w-6 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold flex items-center justify-center border-2 border-white"
                title={lang}
              >
                {lang.charAt(0)}
              </div>
            ))}
            {doctor.languages.length > 3 && (
              <div className="h-6 w-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center border-2 border-white"
                title={`+${doctor.languages.length - 3} more`}>
                +{doctor.languages.length - 3}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== DOCTOR DETAILS MODAL ====================
const DoctorDetailsModal: React.FC<{
  doctor: Doctor | null;
  department: Department | undefined;
  onClose: () => void;
}> = ({ doctor, department, onClose }) => {
  if (!doctor) return null;

  const consultationLabels = {
    "in-person": "In-Person",
    video: "Video Call",
    audio: "Audio Call"
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-4xl my-8 max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-t-2xl flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <User className="h-6 w-6" />
              Doctor Profile
            </h2>
            <p className="text-blue-100 mt-1">Complete professional details</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Profile Header */}
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="h-32 w-32 rounded-2xl bg-gradient-to-r from-blue-100 to-indigo-100 overflow-hidden flex-shrink-0 border-4 border-white shadow-xl">
              {doctor.image ? (
                <img
                  src={doctor.image}
                  alt={doctor.name}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML = `
                      <div class="h-full w-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-4xl font-bold">
                        ${doctor.name.charAt(0)}
                      </div>
                    `;
                  }}
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-4xl font-bold">
                  {doctor.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-3xl font-bold text-slate-900">
                    {doctor.name}
                  </h3>
                  <p className="text-xl text-blue-600 font-medium mt-1">
                    {doctor.specialty}
                  </p>

                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    {department && (
                      <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full">
                        {(() => {
                          const DeptIcon = ICON_MAP[department.Icon as string] || Building2;
                          return <DeptIcon className="h-4 w-4 text-slate-600" />;
                        })()}
                        <span className="font-medium text-slate-900">
                          {department.name}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-1 px-4 py-2 bg-amber-100 rounded-full">
                      <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                      <span className="font-bold text-slate-900">
                        {doctor.rating.toFixed(1)}
                      </span>
                    </div>

                    <div className={`px-4 py-2 rounded-full font-medium text-sm ${doctor.isAvailable
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                      }`}>
                      {doctor.isAvailable ? '✓ Available Now' : 'Currently Busy'}
                    </div>
                  </div>
                </div>

                <div className="mt-4 md:mt-0 flex gap-3 flex-wrap">
                  <button className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:opacity-90 transition font-medium shadow-lg">
                    Book Appointment
                  </button>
                  <button className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium flex items-center gap-2">
                    <Edit2 className="h-4 w-4" /> Edit
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Bio */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-6 border border-slate-200">
                <h4 className="font-bold text-slate-900 text-lg mb-3 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-slate-600" />
                  About Doctor
                </h4>
                <p className="text-slate-700 leading-relaxed text-sm">
                  {doctor.bio}
                </p>
              </div>

              {/* Consultation Fees */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-slate-200">
                <h4 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                  <Video className="h-5 w-5 text-blue-600" />
                  Consultation Fees
                </h4>
                <div className="grid md:grid-cols-3 gap-4">
                  {Object.entries(doctor.fees).map(([type, fee]) => fee > 0 && (
                    <div
                      key={type}
                      className="bg-white rounded-lg p-5 text-center border border-slate-200 hover:shadow-md transition"
                    >
                      <div className="flex justify-center mb-3">
                        {type === "in-person" && (
                          <MapPin className="h-8 w-8 text-blue-600" />
                        )}
                        {type === "video" && (
                          <Video className="h-8 w-8 text-indigo-600" />
                        )}
                        {type === "audio" && (
                          <Phone className="h-8 w-8 text-purple-600" />
                        )}
                      </div>
                      <p className="capitalize font-medium text-slate-900 text-base">
                        {consultationLabels[type as keyof typeof consultationLabels]}
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-2">
                        ${fee}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Availability Schedule */}
              <div className="border border-slate-200 rounded-xl p-6">
                <h4 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-emerald-600" />
                  Availability Schedule
                </h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-slate-500" />
                      <span className="font-medium text-slate-900">Available Days</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {doctor.availability.map((day) => (
                        <span
                          key={day}
                          className="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium"
                        >
                          {day.slice(0, 3)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-slate-500" />
                      <span className="font-medium text-slate-900">Working Hours</span>
                    </div>
                    <div className="px-5 py-2.5 bg-slate-100 rounded-lg font-medium text-lg">
                      {doctor.workingHours.start} - {doctor.workingHours.end}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Department Info */}
              {department && (
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-6 border border-slate-200">
                  <h4 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-slate-600" />
                    Department Information
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const DeptIcon = ICON_MAP[department.Icon as string] || Building2;
                        return <DeptIcon className="h-6 w-6 text-slate-600" />;
                      })()}
                      <div>
                        <p className="text-sm text-slate-500">Department</p>
                        <p className="font-bold text-slate-900 text-lg">
                          {department.name}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white rounded-lg p-4 text-center border border-slate-200">
                        <p className="text-sm text-slate-500">Total Doctors</p>
                        <p className="text-3xl font-bold text-blue-600 mt-1">
                          {department.doctorsCount}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-4 text-center border border-slate-200">
                        <p className="text-sm text-slate-500">Staff Members</p>
                        <p className="text-3xl font-bold text-amber-600 mt-1">
                          {department.nonDoctorStaff}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200">
                      <p className="text-sm text-slate-500">Department Head</p>
                      <p className="font-bold text-slate-900 text-lg">
                        {department.head}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Languages */}
              <div className="border border-slate-200 rounded-xl p-6">
                <h4 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-purple-600" />
                  Languages Spoken
                </h4>
                <div className="flex flex-wrap gap-2">
                  {doctor.languages.map((lang) => (
                    <span
                      key={lang}
                      className="px-4 py-2 bg-purple-50 text-purple-700 rounded-lg font-medium text-sm"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              {/* Professional Information */}
              <div className="border border-slate-200 rounded-xl p-6">
                <h4 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-slate-600" />
                  Professional Information
                </h4>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <Star className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Experience</p>
                      <p className="font-bold text-slate-900 text-lg">
                        {doctor.experience} years
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                      <Award className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Qualification</p>
                      <p className="font-bold text-slate-900 text-lg">
                        {doctor.qualification}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Users className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Consultation Types</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {doctor.consultationTypes.map((type) => (
                          <span key={type} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
const DepartmentsPage: React.FC = () => {
  const { adminId } = useParams<{ adminId: string }>();
  const { provider } = useServiceAuth();
  const navigate = useNavigate();

  // State Management
  const [viewMode, setViewMode] = useState<"departments" | "doctors">("departments");
  const [isAddDeptModalOpen, setIsAddDeptModalOpen] = useState(false);
  const [isAddDoctorModalOpen, setIsAddDoctorModalOpen] = useState(false);
  const [isDoctorDetailsModalOpen, setIsDoctorDetailsModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDeptForDoctor, setSelectedDeptForDoctor] = useState<string | undefined>(undefined);
  const [isSyncing, setIsSyncing] = useState(false);

  const API_URL = "http://localhost:4000/api/hospitaldoctors";

  // Load data from localStorage on initial render
  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem('departments');
    return saved ? JSON.parse(saved) : [];
  });

  const [doctors, setDoctors] = useState<Doctor[]>([]);

  // Fetch doctors from API
  useEffect(() => {
    const fetchDoctors = async () => {
      if (!provider?.organizationName) return;

      try {
        setIsSyncing(true);
        const response = await axios.get(`${API_URL}/hospital/${encodeURIComponent(provider.organizationName)}`);
        if (response.data?.success && response.data?.doctors) {
          // Map backend fields to frontend if necessary
          const mappedDoctors = response.data.doctors.map((doc: any) => ({
            ...doc,
            id: doc.id || doc._id // Ensure we have a string ID
          }));
          setDoctors(mappedDoctors);

          // Update department doctor counts based on fetched doctors
          setDepartments(prev => prev.map(dept => {
            const count = mappedDoctors.filter((doc: any) => doc.department === dept.id || doc.department === dept.name).length;
            return { ...dept, doctorsCount: count };
          }));
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      } finally {
        setIsSyncing(false);
      }
    };

    fetchDoctors();
  }, [provider?.organizationName]);

  // Save departments to localStorage whenever data changes (keeping departments local for now as requested)
  useEffect(() => {
    localStorage.setItem('departments', JSON.stringify(departments));
  }, [departments]);

  // Handlers
  const handleAddDepartment = (deptData: Omit<Department, "id" | "Icon" | "color" | "status" | "doctorsCount" | "patients">) => {
    const newDept: Department = {
      ...deptData,
      id: `dept_${Date.now()}`,
      Icon: "HeartPulse", // Default icon name as string
      color: "bg-blue-500/20 text-blue-400", // Default color
      status: "Active",
      doctorsCount: 0,
      patients: 0,
    };
    setDepartments([...departments, newDept]);
  };

  const handleAddDoctor = async (doctorData: Omit<Doctor, "id">) => {
    if (!provider?.organizationName) {
      alert("Provider information missing. Please log in again.");
      return;
    }

    try {
      setIsSyncing(true);

      // Prepare data for backend
      const backendData = {
        ...doctorData,
        image: doctorData.image || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + encodeURIComponent(doctorData.name),
        hospital: provider.organizationName, // Required by backend model
        // Ensure numeric fields are correctly typed
        experience: doctorData.experience.toString(), // Backend expects String for experience based on Model
        rating: Number(doctorData.rating),
        fees: doctorData.fees,
        isAvailable: doctorData.isAvailable ?? true
      };

      const response = await axios.post(API_URL, backendData);

      if (response.data?.success) {
        const savedDoctor = response.data.data;
        const newDoctor: Doctor = {
          ...savedDoctor,
          id: savedDoctor._id, // Use MongoDB ID
        };

        setDoctors(prev => [...prev, newDoctor]);

        // Update department doctor count locally
        setDepartments(prev => prev.map(dept =>
          dept.id === doctorData.department
            ? { ...dept, doctorsCount: (dept.doctorsCount || 0) + 1 }
            : dept
        ));

        alert("Doctor added successfully!");
      } else {
        throw new Error(response.data?.message || "Failed to add doctor");
      }
    } catch (error) {
      console.error("Error adding doctor:", error);
      alert("Error adding doctor to database. Please check console.");
    } finally {
      setIsSyncing(false);
    }
  };

  const getDoctorsByDept = (deptId: string) => {
    return doctors.filter(doc => doc.department === deptId);
  };

  const getDepartmentById = (deptId: string) => {
    return departments.find(dept => dept.id === deptId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 sm:p-6">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="mb-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-sm transition text-white"
              >
                ← Back
              </button>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                  Hospital Management Dashboard
                </h1>
                <p className="text-blue-100 mt-1">
                  Manage departments, doctors, and staff efficiently
                  {isSyncing && <span className="ml-3 inline-flex items-center text-xs bg-white/20 px-2 py-0.5 rounded animate-pulse">Syncing...</span>}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-blue-100">
                Welcome,{" "}
                <span className="font-semibold text-emerald-300">
                  {provider?.email || "Admin"}
                </span>
              </p>
              <p className="text-sm text-blue-200 mt-1">
                {viewMode === "departments"
                  ? `${departments.length} Departments`
                  : `${doctors.length} Doctors`}
              </p>
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex gap-4 mt-6 bg-white/10 backdrop-blur-sm rounded-xl p-1 inline-flex">
            <button
              onClick={() => setViewMode("departments")}
              className={`px-6 py-3 rounded-xl font-medium transition flex items-center gap-2 ${viewMode === "departments"
                ? "bg-white text-blue-600 shadow-lg"
                : "text-white/90 hover:text-white hover:bg-white/5"
                }`}
            >
              <Building2 className="h-5 w-5" />
              Departments
            </button>
            <button
              onClick={() => setViewMode("doctors")}
              className={`px-6 py-3 rounded-xl font-medium transition flex items-center gap-2 ${viewMode === "doctors"
                ? "bg-white text-blue-600 shadow-lg"
                : "text-white/90 hover:text-white hover:bg-white/5"
                }`}
            >
              <Stethoscope className="h-5 w-5" />
              Doctors
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 p-5 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm">
          <div className="text-slate-700 mb-3 sm:mb-0">
            {viewMode === "departments" ? (
              <p className="font-medium">Manage hospital departments and their resources</p>
            ) : (
              <p className="font-medium">Browse and manage doctor profiles</p>
            )}
          </div>
          <div className="flex gap-3 flex-wrap">
            {viewMode === "departments" ? (
              <button
                onClick={() => setIsAddDeptModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:opacity-90 transition font-medium shadow-lg hover:shadow-xl"
              >
                <Plus className="h-5 w-5" />
                Add Department
              </button>
            ) : (
              <button
                onClick={() => setIsAddDoctorModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:opacity-90 transition font-medium shadow-lg hover:shadow-xl"
              >
                <User className="h-5 w-5" />
                Add Doctor
              </button>
            )}
            <button
              onClick={() => navigate(`/Pharamacy-admin`)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90 transition font-medium shadow-lg hover:shadow-xl"
            >
              <Calendar className="h-5 w-5" />
              View Appointments
            </button>
          </div>
        </div>

        {/* Content */}
        {viewMode === "departments" ? (
          /* Departments Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept) => {
              const deptDoctors = getDoctorsByDept(dept.id);
              return (
                <div
                  key={dept.id}
                  className="group bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200 p-6 hover:shadow-2xl hover:border-blue-200 transition-all duration-300"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`h-14 w-14 rounded-xl flex items-center justify-center ${dept.color} shadow-lg group-hover:scale-110 transition-transform`}
                    >
                      {(() => {
                        const DeptIcon = ICON_MAP[dept.Icon as string] || Building2;
                        return <DeptIcon className="h-7 w-7" />;
                      })()}
                    </div>
                    <span className="px-3 py-1.5 text-xs font-semibold bg-gradient-to-r from-emerald-100 to-emerald-200 text-emerald-700 rounded-full shadow-sm">
                      {dept.status}
                    </span>
                  </div>

                  {/* Info */}
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {dept.name}
                  </h3>
                  <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                    {dept.description}
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3.5 rounded-xl border border-blue-100">
                      <p className="text-xs text-slate-500 mb-1 font-medium">Doctors</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {dept.doctorsCount}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-3.5 rounded-xl border border-amber-100">
                      <p className="text-xs text-slate-500 mb-1 font-medium">Staff</p>
                      <p className="text-2xl font-bold text-amber-600">
                        {dept.nonDoctorStaff}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-3.5 rounded-xl border border-emerald-100">
                      <p className="text-xs text-slate-500 mb-1 font-medium">Patients</p>
                      <p className="text-2xl font-bold text-emerald-600">
                        {dept.patients}
                      </p>
                    </div>
                  </div>

                  {/* Doctors Preview */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-sm font-semibold text-slate-800">Medical Staff</h4>
                      <span className="text-xs text-slate-500">({deptDoctors.length})</span>
                    </div>
                    <div className="flex -space-x-2">
                      {deptDoctors.slice(0, 5).map((doc, i) => (
                        <div
                          key={i}
                          className="h-8 w-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold flex items-center justify-center border-2 border-white"
                          title={doc.name}
                        >
                          {doc.name.charAt(0)}
                        </div>
                      ))}
                      {deptDoctors.length > 5 && (
                        <div className="h-8 w-8 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center border-2 border-white"
                          title={`+${deptDoctors.length - 5} more`}>
                          +{deptDoctors.length - 5}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div>
                      <p className="text-xs text-slate-500">Department Head</p>
                      <p className="font-medium text-slate-900 text-sm">{dept.head}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedDeptForDoctor(dept.id);
                        setIsAddDoctorModalOpen(true);
                      }}
                      className="px-3.5 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 rounded-lg hover:from-blue-100 hover:to-indigo-100 transition font-medium text-xs flex items-center gap-1"
                    >
                      <Plus className="h-3 w-3" /> Add Doctor
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 pt-4 border-t border-slate-100 flex gap-2">
                    <button
                      onClick={() => {
                        setViewMode("doctors");
                      }}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90 transition font-medium text-sm"
                    >
                      View All Doctors
                    </button>
                    <button className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition font-medium text-sm">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button className="px-3 py-2 bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200 transition font-medium text-sm">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Doctors Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                department={getDepartmentById(doctor.department)}
                onClick={() => {
                  setSelectedDoctor(doctor);
                  setIsDoctorDetailsModalOpen(true);
                }}
              />
            ))}
          </div>
        )}

        {/* Modals */}
        <AddDepartmentModal
          isOpen={isAddDeptModalOpen}
          onClose={() => setIsAddDeptModalOpen(false)}
          onAdd={handleAddDepartment}
        />

        <AddDoctorModal
          isOpen={isAddDoctorModalOpen}
          onClose={() => {
            setIsAddDoctorModalOpen(false);
            setSelectedDeptForDoctor(undefined);
          }}
          onAdd={handleAddDoctor}
          departments={departments}
          selectedDepartmentId={selectedDeptForDoctor}
        />

        <DoctorDetailsModal
          doctor={selectedDoctor}
          department={selectedDoctor ? getDepartmentById(selectedDoctor.department) : undefined}
          onClose={() => {
            setIsDoctorDetailsModalOpen(false);
            setSelectedDoctor(null);
          }}
        />
      </div>
    </div>
  );
};

// Helper Components
const Info: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 16.875h3.375m0 0h3.375m-3.375 0V13.5m0 3.375v-3.375M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21.75h4.501M12 6.75h.007M12 9.75h.007M12 12.75h.007M12 15.75h.007M12 18.75h.007" />
  </svg>
);

const Award: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 7.728c.997.282 1.976.583 2.938.896v1.516M18.75 7.728v.75c0 2.108-.966 3.99-2.48 5.228m-6.75-3a7.5 7.5 0 10-15 0 7.5 7.5 0 0015 0z" />
  </svg>
);

export default DepartmentsPage;