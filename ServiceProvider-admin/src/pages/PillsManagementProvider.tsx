import React, { useState } from 'react';
import { Pill, Plus, Trash2, Send, User, AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface MedicationEntry {
    id: string;
    medicineName: string;
    dosage: string;
    frequency: number;
}

const PillsManagementProvider = () => {
    const [patientId, setPatientId] = useState('');
    const [patientName, setPatientName] = useState('');
    const [doctorName, setDoctorName] = useState('');

    const [medications, setMedications] = useState<MedicationEntry[]>([
        { id: '1', medicineName: '', dosage: '', frequency: 1 }
    ]);
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const addMedicationField = () => {
        const newMedication: MedicationEntry = {
            id: Date.now().toString(),
            medicineName: '',
            dosage: '',
            frequency: 1
        };
        setMedications([...medications, newMedication]);
    };

    const removeMedicationField = (id: string) => {
        if (medications.length > 1) {
            setMedications(medications.filter(med => med.id !== id));
        }
    };

    const updateMedication = (id: string, field: keyof MedicationEntry, value: string | number) => {
        setMedications(medications.map(med =>
            med.id === id ? { ...med, [field]: value } : med
        ));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSuccessMessage('');
        setErrorMessage('');

        // Validation
        if (!patientId || !patientName) {
            setErrorMessage('Please enter patient ID and name');
            return;
        }

        if (!doctorName) {
            setErrorMessage('Please enter doctor/provider name');
            return;
        }

        const validMedications = medications.filter(
            med => med.medicineName && med.dosage && med.frequency > 0
        );

        if (validMedications.length === 0) {
            setErrorMessage('Please add at least one complete medication entry');
            return;
        }

        setLoading(true);

        try {
            // Send to backend API
            const response = await fetch('http://localhost:4000/api/pills', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    patientId,
                    patientName,
                    doctorName,
                    medications: validMedications.map(({ id, ...med }) => med),
                    createdBy: localStorage.getItem('providerId') || 'provider123'
                }),
            });

            if (response.ok) {
                const data = await response.json();

                setSuccessMessage(`Successfully prescribed ${validMedications.length} medication(s) for ${patientName}`);

                // Reset form
                setPatientId('');
                setPatientName('');
                setDoctorName('');
                setMedications([{ id: '1', medicineName: '', dosage: '', frequency: 1 }]);

                // Clear success message after 5 seconds
                setTimeout(() => setSuccessMessage(''), 5000);
            } else {
                const error = await response.json();
                setErrorMessage(error.message || 'Failed to save medications');
            }
        } catch (error) {
            console.error('Error saving medications:', error);
            setErrorMessage('An error occurred while saving medications');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
            {/* Header */}
            <header className="bg-white shadow-md border-b border-gray-100">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center space-x-4">
                        <div className="bg-gradient-to-r from-indigo-500 to-blue-600 p-3 rounded-xl">
                            <Pill className="h-8 w-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                                Prescribe Medications
                            </h1>
                            <p className="text-gray-600">Service Provider - Pills Management</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Success Message */}
                {successMessage && (
                    <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-start space-x-3 animate-fade-in">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <p className="text-green-800 font-medium">{successMessage}</p>
                    </div>
                )}

                {/* Error Message */}
                {errorMessage && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3 animate-fade-in">
                        <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                        <p className="text-red-800 font-medium">{errorMessage}</p>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    {/* Patient & Doctor Information */}
                    <div className="bg-gradient-to-r from-indigo-500 to-blue-600 p-6">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                            <User className="h-5 w-5 mr-2" />
                            Patient & Doctor Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-white text-sm font-medium mb-2">
                                    Patient ID *
                                </label>
                                <input
                                    type="text"
                                    value={patientId}
                                    onChange={(e) => setPatientId(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-white border-opacity-20 bg-white bg-opacity-10 backdrop-blur-sm text-white placeholder-white placeholder-opacity-60 focus:outline-none focus:border-white focus:bg-opacity-20 transition-all"
                                    placeholder="Enter patient ID"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-white text-sm font-medium mb-2">
                                    Patient Name *
                                </label>
                                <input
                                    type="text"
                                    value={patientName}
                                    onChange={(e) => setPatientName(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-white border-opacity-20 bg-white bg-opacity-10 backdrop-blur-sm text-white placeholder-white placeholder-opacity-60 focus:outline-none focus:border-white focus:bg-opacity-20 transition-all"
                                    placeholder="Enter patient name"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-white text-sm font-medium mb-2">
                                    Doctor/Provider Name *
                                </label>
                                <input
                                    type="text"
                                    value={doctorName}
                                    onChange={(e) => setDoctorName(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-white border-opacity-20 bg-white bg-opacity-10 backdrop-blur-sm text-white placeholder-white placeholder-opacity-60 focus:outline-none focus:border-white focus:bg-opacity-20 transition-all"
                                    placeholder="Enter doctor name"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Medications Section */}
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                <Pill className="h-5 w-5 mr-2 text-indigo-600" />
                                Medications
                            </h2>
                            <button
                                type="button"
                                onClick={addMedicationField}
                                className="flex items-center space-x-2 bg-indigo-500 text-white px-4 py-2 rounded-xl font-semibold hover:bg-indigo-600 transition-colors"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Add Medicine</span>
                            </button>
                        </div>

                        {/* Medication Entries */}
                        <div className="space-y-4">
                            {medications.map((medication, index) => (
                                <div
                                    key={medication.id}
                                    className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200 hover:border-indigo-300 transition-colors"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-gray-700">Medicine #{index + 1}</h3>
                                        {medications.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeMedicationField(medication.id)}
                                                className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {/* Medicine Name */}
                                        <div className="md:col-span-1">
                                            <label className="block text-gray-700 text-sm font-medium mb-2">
                                                Medicine Name *
                                            </label>
                                            <input
                                                type="text"
                                                value={medication.medicineName}
                                                onChange={(e) => updateMedication(medication.id, 'medicineName', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-indigo-500 focus:outline-none transition-colors"
                                                placeholder="e.g., Paracetamol"
                                                required
                                            />
                                        </div>

                                        {/* Dosage */}
                                        <div className="md:col-span-1">
                                            <label className="block text-gray-700 text-sm font-medium mb-2">
                                                Dosage *
                                            </label>
                                            <input
                                                type="text"
                                                value={medication.dosage}
                                                onChange={(e) => updateMedication(medication.id, 'dosage', e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-indigo-500 focus:outline-none transition-colors"
                                                placeholder="e.g., 500mg"
                                                required
                                            />
                                        </div>

                                        {/* Frequency */}
                                        <div className="md:col-span-1">
                                            <label className="block text-gray-700 text-sm font-medium mb-2 flex items-center">
                                                <Clock className="h-4 w-4 mr-1" />
                                                Times per Day *
                                            </label>
                                            <select
                                                value={medication.frequency}
                                                onChange={(e) => updateMedication(medication.id, 'frequency', parseInt(e.target.value))}
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-indigo-500 focus:outline-none transition-colors bg-white"
                                                required
                                            >
                                                <option value={1}>Once daily</option>
                                                <option value={2}>Twice daily</option>
                                                <option value={3}>Three times daily</option>
                                                <option value={4}>Four times daily</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Information Box */}
                        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
                            <div className="flex items-start space-x-3">
                                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                <div className="text-sm text-blue-800">
                                    <p className="font-medium mb-1">Important Notes:</p>
                                    <ul className="list-disc list-inside space-y-1 opacity-90">
                                        <li>All fields marked with * are required</li>
                                        <li>Medications will be sent to the patient in real-time</li>
                                        <li>Double-check dosage and frequency before submitting</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="mt-6">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-indigo-500 to-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:from-indigo-600 hover:to-blue-700 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2 shadow-lg"
                            >
                                {loading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        <span>Prescribing...</span>
                                    </>
                                ) : (
                                    <>
                                        <Send className="h-5 w-5" />
                                        <span>Prescribe Medications</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>

                {/* Quick Stats */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
                        <div className="flex items-center space-x-3">
                            <div className="bg-indigo-100 p-2 rounded-lg">
                                <Pill className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Medications Added</p>
                                <p className="text-2xl font-bold text-indigo-600">{medications.length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
                        <div className="flex items-center space-x-3">
                            <div className="bg-blue-100 p-2 rounded-lg">
                                <Clock className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Daily Doses</p>
                                <p className="text-2xl font-bold text-blue-600">
                                    {medications.reduce((sum, med) => sum + med.frequency, 0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
                        <div className="flex items-center space-x-3">
                            <div className="bg-green-100 p-2 rounded-lg">
                                <User className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Patient</p>
                                <p className="text-lg font-bold text-green-600">
                                    {patientName || '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PillsManagementProvider;
