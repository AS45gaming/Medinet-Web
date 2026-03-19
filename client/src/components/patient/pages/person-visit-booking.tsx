import React, { useEffect, useMemo, useState } from 'react';

// Dummy data for doctors
const doctors = [
  { id: 1, name: 'Dr. John Doe', specialty: 'Cardiologist', about: 'Experienced cardiologist with 10 years in practice.', location: '123 Main St, City, State', visitedPlaces: ['Hospital A', 'Clinic B'], rating: 4.8, reviews: 124, image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80' },
  { id: 2, name: 'Dr. Jane Smith', specialty: 'Dermatologist', about: 'Specialist in skin care and treatments.', location: '456 Elm St, City, State', visitedPlaces: ['Clinic C', 'Hospital D'], rating: 4.6, reviews: 89, image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80' },
];

// Dummy data for appointments
const initialHistoryAppointments = [
  { id: 1, doctor: 'Dr. John Doe', date: '2025-08-15', time: '10:00 AM', status: 'Completed' },
  { id: 2, doctor: 'Dr. Jane Smith', date: '2025-07-20', time: '2:00 PM', status: 'Completed' },
];

const initialUpcomingAppointments = [
  { id: 3, doctor: 'Dr. John Doe', date: '2025-09-10', time: '11:00 AM', status: 'Upcoming' },
];

const AppointmentBookingPage: React.FC = () => {
  const [selectedDoctor, setSelectedDoctor] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [patientName, setPatientName] = useState<string>('');
  const [patientEmail, setPatientEmail] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [confirmation, setConfirmation] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'booking' | 'history' | 'upcoming' | 'message'>('booking');
  const [upcomingAppointments, setUpcomingAppointments] = useState(initialUpcomingAppointments);
  const [historyAppointments, setHistoryAppointments] = useState(initialHistoryAppointments);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: ''
  });

  const doctorNameToId = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of doctors) map.set(d.name.toLowerCase(), d.id);
    return map;
  }, []);

  useEffect(() => {
    const onFillField = (event: Event) => {
      const ce = event as CustomEvent<{ id?: unknown; name?: unknown; value?: unknown }>;
      const name =
        (typeof ce?.detail?.id === 'string' ? ce.detail.id : '') ||
        (typeof ce?.detail?.name === 'string' ? ce.detail.name : '');
      const value = typeof ce?.detail?.value === 'string' ? ce.detail.value : '';
      if (!name) return;

      const key = name.trim().toLowerCase();
      console.log('[AnveFormFill] fill-field:', { name: key, value });

      if (key === 'doctor' || key === 'doctorname') {
        const id = doctorNameToId.get(value.trim().toLowerCase());
        if (id) setSelectedDoctor(id);
        return;
      }
      if (key === 'doctorid') {
        const id = Number(value);
        if (!Number.isNaN(id)) setSelectedDoctor(id);
        return;
      }
      if (key === 'date' || key === 'appointmentdate') {
        setSelectedDate(value);
        return;
      }
      if (key === 'time' || key === 'appointmenttime') {
        setSelectedTime(value);
        return;
      }
      if (key === 'patient_name' || key === 'patientname') {
        setPatientName(value);
        return;
      }
      if (key === 'patient_email' || key === 'patientemail' || key === 'email') {
        setPatientEmail(value);
        return;
      }
      if (key === 'paymentmethod') {
        handlePaymentMethodChange(value);
        return;
      }
      if (key === 'cardnumber') {
        handleCardDetailChange('cardNumber', formatCardNumber(value));
        return;
      }
      if (key === 'expirydate') {
        handleCardDetailChange('expiryDate', formatExpiryDate(value));
        return;
      }
      if (key === 'cvv') {
        handleCardDetailChange('cvv', value.replace(/\D/g, '').substring(0, 3));
        return;
      }
      if (key === 'cardholdername' || key === 'name') {
        handleCardDetailChange('cardholderName', value);
        return;
      }

      console.warn('[AnveFormFill] Unknown field name:', key);
    };

    const onSubmitForm = () => {
      console.log('[AnveFormFill] submit-form triggered');
      handleBookAppointment();
    };

    window.addEventListener('anve-fill-field', onFillField as EventListener);
    window.addEventListener('anve-submit-form', onSubmitForm as EventListener);
    return () => {
      window.removeEventListener('anve-fill-field', onFillField as EventListener);
      window.removeEventListener('anve-submit-form', onSubmitForm as EventListener);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorNameToId, selectedDoctor, selectedDate, selectedTime, paymentMethod, cardDetails]);

  const handleBookAppointment = () => {
    if (selectedDoctor && selectedDate && selectedTime && paymentMethod) {
      if (paymentMethod !== 'Cash on Visit' && !cardDetails.cardNumber) {
        setConfirmation('Please complete payment details.');
        return;
      }
      
      const newAppointment = {
        id: upcomingAppointments.length + 1,
        doctor: doctors.find(d => d.id === selectedDoctor)?.name || '',
        date: selectedDate,
        time: selectedTime,
        status: 'Upcoming'
      };
      
      setUpcomingAppointments([...upcomingAppointments, newAppointment]);
      
      setConfirmation(`Appointment booked with Dr. ${doctors.find(d => d.id === selectedDoctor)?.name} on ${selectedDate} at ${selectedTime}. Payment: ${paymentMethod}.`);
      
      // Reset form
      setSelectedDate('');
      setSelectedTime('');
      setPaymentMethod('');
      setCardDetails({
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardholderName: ''
      });
      setShowPaymentDetails(false);
      
      setActiveTab('upcoming');
    } else {
      setConfirmation('Please fill all fields.');
    }
  };

  const handleCancelAppointment = (id: number) => {
    const appointmentToCancel = upcomingAppointments.find(apt => apt.id === id);
    if (appointmentToCancel) {
      // Move to history with cancelled status
      const cancelledAppointment = {
        ...appointmentToCancel,
        status: 'Cancelled'
      };
      
      setHistoryAppointments([...historyAppointments, cancelledAppointment]);
      
      // Remove from upcoming
      const updatedUpcoming = upcomingAppointments.filter(apt => apt.id !== id);
      setUpcomingAppointments(updatedUpcoming);
      
      setConfirmation(`Appointment with ${appointmentToCancel.doctor} has been cancelled.`);
    }
  };

  const handleSendMessage = () => {
    if (selectedDoctor && message) {
      alert(`Message sent to Dr. ${doctors.find(d => d.id === selectedDoctor)?.name}: ${message}`);
      setMessage('');
    }
  };

  const handlePaymentMethodChange = (method: string) => {
    setPaymentMethod(method);
    setShowPaymentDetails(method !== 'Cash on Visit');
  };

  const handleCardDetailChange = (field: string, value: string) => {
    setCardDetails({
      ...cardDetails,
      [field]: value
    });
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\D/g, '').substring(0, 4);
    if (v.length >= 3) {
      return `${v.substring(0, 2)}/${v.substring(2)}`;
    }
    return v;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-indigo-800 mb-2">Medical Appointment System</h1>
          <p className="text-gray-600">Book in-person visits with healthcare professionals</p>
        </header>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap border-b border-gray-200 mb-8">
          <button 
            className={`px-4 py-2 font-medium ${activeTab === 'booking' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-indigo-500'}`}
            onClick={() => setActiveTab('booking')}
          >
            Find Doctors
          </button>
          <button 
            className={`px-4 py-2 font-medium ${activeTab === 'upcoming' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-indigo-500'}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Upcoming Appointments
          </button>
          <button 
            className={`px-4 py-2 font-medium ${activeTab === 'history' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-indigo-500'}`}
            onClick={() => setActiveTab('history')}
          >
            Appointment History
          </button>
          <button 
            className={`px-4 py-2 font-medium ${activeTab === 'message' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-indigo-500'}`}
            onClick={() => setActiveTab('message')}
          >
            Messages
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          {activeTab === 'booking' && (
            <>
              {/* Doctor List */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-800 mb-6">Available Doctors</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {doctors.map(doctor => (
                    <div
                      key={doctor.id}
                      className={`p-6 rounded-lg border-2 transition-all duration-300 cursor-pointer ${selectedDoctor === doctor.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'}`}
                      onClick={() => setSelectedDoctor(doctor.id)}
                    >
                      <div className="flex items-start">
                        <img src={doctor.image} alt={doctor.name} className="w-16 h-16 rounded-full object-cover mr-4" />
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h3 className="text-xl font-bold text-gray-800">{doctor.name}</h3>
                            <span className="flex items-center bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              {doctor.rating} ({doctor.reviews})
                            </span>
                          </div>
                          <p className="text-indigo-600 font-medium">{doctor.specialty}</p>
                          <p className="mt-3 text-gray-600 text-sm">{doctor.about}</p>
                          <div className="mt-4">
                            <p className="text-sm text-gray-600 flex items-center">
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              {doctor.location}
                            </p>
                            <p className="text-sm text-gray-600 mt-2 flex items-start">
                              <svg className="w-4 h-4 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                              </svg>
                              <span>Visits: {doctor.visitedPlaces.join(', ')}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Booking Form */}
              {selectedDoctor && (
                <section className="mb-8 bg-blue-50 p-6 rounded-lg border border-blue-200">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-4">Book Appointment with Dr. {doctors.find(d => d.id === selectedDoctor)?.name}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">Patient Name</label>
                      <input
                        id="patient_name"
                        name="patient_name"
                        type="text"
                        value={patientName}
                        onChange={e => setPatientName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">Patient Email</label>
                      <input
                        id="patient_email"
                        name="patient_email"
                        type="email"
                        value={patientEmail}
                        onChange={e => setPatientEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">Select Date</label>
                      <input
                        type="date"
                        value={selectedDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={e => setSelectedDate(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">Select Time</label>
                      <input
                        id="appointment_time"
                        name="appointment_time"
                        type="time"
                        value={selectedTime}
                        onChange={e => setSelectedTime(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block mb-2 font-medium text-gray-700">Payment Method</label>
                      <select
                        value={paymentMethod}
                        onChange={e => handlePaymentMethodChange(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="">Select Payment Method</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Debit Card">Debit Card</option>
                        <option value="PayPal">PayPal</option>
                        <option value="Cash on Visit">Cash on Visit</option>
                      </select>
                    </div>
                  </div>

                  {/* Payment Details Form */}
                  {showPaymentDetails && (
                    <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
                      <h3 className="text-lg font-medium text-gray-800 mb-4">Payment Details</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <label className="block mb-2 text-sm font-medium text-gray-700">Card Number</label>
                          <input
                            type="text"
                            value={cardDetails.cardNumber}
                            onChange={e => handleCardDetailChange('cardNumber', formatCardNumber(e.target.value))}
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-700">Expiry Date</label>
                          <input
                            type="text"
                            value={cardDetails.expiryDate}
                            onChange={e => handleCardDetailChange('expiryDate', formatExpiryDate(e.target.value))}
                            placeholder="MM/YY"
                            maxLength={5}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-700">CVV</label>
                          <input
                            type="text"
                            value={cardDetails.cvv}
                            onChange={e => handleCardDetailChange('cvv', e.target.value.replace(/\D/g, '').substring(0, 3))}
                            placeholder="123"
                            maxLength={3}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block mb-2 text-sm font-medium text-gray-700">Cardholder Name</label>
                          <input
                            type="text"
                            value={cardDetails.cardholderName}
                            onChange={e => handleCardDetailChange('cardholderName', e.target.value)}
                            placeholder="John Doe"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    id="submit_appointment"
                    onClick={handleBookAppointment}
                    className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-md"
                  >
                    Confirm Booking
                  </button>
                  {confirmation && (
                    <div className={`mt-4 p-3 rounded-lg ${confirmation.includes('Please fill') || confirmation.includes('cancelled') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {confirmation}
                    </div>
                  )}
                </section>
              )}
            </>
          )}

          {activeTab === 'history' && (
            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Appointment History</h2>
              {historyAppointments.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="mt-4 text-gray-600">No appointment history found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {historyAppointments.map(apt => (
                    <div key={apt.id} className="p-4 border border-gray-200 rounded-lg flex items-center justify-between hover:bg-gray-50">
                      <div>
                        <h3 className="font-medium text-gray-800">{apt.doctor}</h3>
                        <p className="text-gray-600">{apt.date} at {apt.time}</p>
                      </div>
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                        apt.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'upcoming' && (
            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Upcoming Appointments</h2>
              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="mt-4 text-gray-600">No upcoming appointments</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingAppointments.map(apt => (
                    <div key={apt.id} className="p-4 border border-gray-200 rounded-lg flex items-center justify-between hover:bg-gray-50">
                      <div>
                        <h3 className="font-medium text-gray-800">{apt.doctor}</h3>
                        <p className="text-gray-600">{apt.date} at {apt.time}</p>
                      </div>
                      <div className="flex items-center">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full mr-3">
                          {apt.status}
                        </span>
                        <button
                          onClick={() => handleCancelAppointment(apt.id)}
                          className="text-red-500 hover:text-red-700 flex items-center bg-red-50 px-3 py-1 rounded-lg transition-colors"
                        >
                          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'message' && (
            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Message a Doctor</h2>
              {!selectedDoctor ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  <p className="mt-4 text-gray-600">Please select a doctor from the Find Doctors tab to send a message</p>
                </div>
              ) : (
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                  <div className="flex items-center mb-6">
                    <img 
                      src={doctors.find(d => d.id === selectedDoctor)?.image} 
                      alt="Doctor" 
                      className="w-12 h-12 rounded-full object-cover mr-4" 
                    />
                    <div>
                      <h3 className="font-medium text-gray-800">{doctors.find(d => d.id === selectedDoctor)?.name}</h3>
                      <p className="text-gray-600">{doctors.find(d => d.id === selectedDoctor)?.specialty}</p>
                    </div>
                  </div>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Type your message here..."
                    className="w-full p-4 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    rows={4}
                  />
                  <button
                    onClick={handleSendMessage}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed"
                    disabled={!message.trim()}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    Send Message
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentBookingPage;



