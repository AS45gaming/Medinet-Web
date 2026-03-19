import HospitalDoctor from '../AppointmentModels/Doctor.js';

const Doctor = HospitalDoctor;

export const getAllDoctors = async (req, res) => {
  try {
    const { specialization, department, hospital, city, state, gender, available } = req.query;

    console.log('🔍 Fetching doctors with filters:', { specialization, department, hospital, city, state, gender, available });

    // Build query object - don't filter by isAvailable by default
    const query = {};

    // Only filter by availability if explicitly requested
    if (available === 'true') {
      query.isAvailable = true;
    }

    // Fix: Check if specialization is a valid string before creating regex
    if (specialization && specialization !== 'undefined' && specialization !== 'all' && typeof specialization === 'string' && specialization.trim() !== '') {
      query.$or = [
        { specialty: new RegExp(specialization.trim(), 'i') },
        { department: new RegExp(specialization.trim(), 'i') }
      ];
    }

    // Fix: Check if department is a valid string before creating regex
    if (department && department !== 'undefined' && department !== 'all' && typeof department === 'string' && department.trim() !== '') {
      if (query.$or) {
        query.$or.push({ department: new RegExp(department.trim(), 'i') });
        query.$or.push({ specialty: new RegExp(department.trim(), 'i') });
      } else {
        query.$or = [
          { department: new RegExp(department.trim(), 'i') },
          { specialty: new RegExp(department.trim(), 'i') }
        ];
      }
    }

    // Fix: Check if hospital is a valid string before creating regex
    if (hospital && hospital !== 'undefined' && hospital !== 'all' && typeof hospital === 'string' && hospital.trim() !== '') {
      query.hospital = { $regex: hospital.trim(), $options: 'i' };
    }

    // Fix: Check if city is a valid string before creating regex
    if (city && city !== 'undefined' && city !== 'all' && typeof city === 'string' && city.trim() !== '') {
      query.$or = query.$or || [];
      query.$or.push({ city: new RegExp(city.trim(), 'i') });
    }

    // Fix: Check if state is a valid string before creating regex
    if (state && state !== 'undefined' && state !== 'all' && typeof state === 'string' && state.trim() !== '') {
      query.$or = query.$or || [];
      query.$or.push({ state: new RegExp(state.trim(), 'i') });
    }

    // Fix: Check if gender is a valid string before creating regex
    if (gender && gender !== 'undefined' && gender !== 'all' && typeof gender === 'string' && gender.trim() !== '') {
      query.gender = new RegExp(gender.trim(), 'i');
    }

    console.log('📊 MongoDB Query:', JSON.stringify(query));

    const doctors = await Doctor.find(query);

    console.log(`✅ Found ${doctors.length} doctors`);
    console.log('📋 Doctor data sample:', doctors.length > 0 ? doctors[0] : 'No doctors found');

    const responseData = doctors.map(doctor => ({
      id: doctor._id.toString(),
      name: doctor.name,
      firstName: doctor.name?.split(' ')[0] || doctor.firstName || '',
      lastName: doctor.name?.split(' ').slice(1).join(' ') || doctor.lastName || '',
      specialization: doctor.specialty || doctor.specialization || doctor.department || 'General',
      specialty: doctor.specialty || doctor.specialization || doctor.department || 'General',
      department: doctor.department || doctor.specialty || 'General',
      hospital: doctor.hospital || 'Not specified',
      city: doctor.city || '',
      state: doctor.state || '',
      consultationFee: (doctor.fees && doctor.fees['in-person']) ? doctor.fees['in-person'] : (doctor.consultationFee || doctor.fees || 500),
      fees: doctor.fees || { 'in-person': doctor.consultationFee || 500 },
      yearsOfExperience: doctor.experience || doctor.yearsOfExperience || '5',
      experience: doctor.experience || `${doctor.yearsOfExperience || 5} years`,
      rating: doctor.rating || 4.5,
      reviewCount: doctor.reviewCount || 0,
      qualifications: doctor.qualification ? [doctor.qualification] : (doctor.qualifications || []),
      qualification: doctor.qualification || '',
      image: doctor.image || '/placeholder-doctor.png',
      about: doctor.bio || doctor.about || '',
      bio: doctor.bio || '',
      languages: doctor.languages || ['English'],
      consultationTypes: doctor.consultationTypes || ['in-person'],
      availability: doctor.availability || 'Available Today',
      availabilityType: doctor.availabilityType || 'both',
      workingHours: doctor.workingHours || {},
      gender: doctor.gender || '',
      address: doctor.address || '',
      isAvailable: doctor.isAvailable !== false
    }));

    console.log('📤 Response data count:', responseData.length);

    res.json({
      success: true,
      count: doctors.length,
      data: responseData
    });

  } catch (error) {
    console.error('❌ Fetch doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching doctors',
      error: error.message
    });
  }
};

export const getDoctorsByHospitalAndDepartment = async (req, res) => {
  try {
    const { hospitalId, department } = req.query;

    const doctors = await Doctor.find({
      hospital: new RegExp(hospitalId, 'i'),
      department: new RegExp(department, 'i'),
      isAvailable: true
    });

    res.json({
      success: true,
      data: doctors
    });

  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching doctors'
    });
  }
};

export const createDoctor = async (req, res) => {
  try {
    const doctorData = req.body;
    const doctor = new Doctor(doctorData);
    await doctor.save();

    res.status(201).json({
      success: true,
      message: 'Doctor created successfully',
      data: doctor
    });

  } catch (error) {
    console.error('Create doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating doctor',
      error: error.message
    });
  }
};

export const getDoctorsByHospitalName = async (req, res) => {
  try {
    const { hospitalName } = req.query;

    const doctors = await Doctor.find({
      hospital: { $regex: hospitalName, $options: 'i' },
      isAvailable: true
    });

    res.json({
      success: true,
      data: doctors
    });

  } catch (error) {
    console.error('Get doctors by hospital name error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching doctors'
    });
  }
};

export const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    res.json({
      success: true,
      data: doctor
    });

  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching doctor'
    });
  }
};

export const getAllSpecializations = async (req, res) => {
  try {
    const specializations = await Doctor.distinct('specialty');
    const departments = await Doctor.distinct('department');
    const combined = [...new Set([...specializations, ...departments])];

    res.json({
      success: true,
      data: combined
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDoctorsByHospitalId = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { department, available } = req.query;

    console.log(`🏥 Fetching doctors for hospital: ${hospitalId}, department: ${department || 'all'}`);

    // Build query object
    const query = {
      hospital: { $regex: hospitalId, $options: 'i' }
    };

    // Filter by department if provided
    if (department && department !== 'undefined' && department !== 'all' && typeof department === 'string' && department.trim() !== '') {
      query.department = { $regex: department.trim(), $options: 'i' };
    }

    // Only filter by availability if explicitly requested
    if (available === 'true') {
      query.isAvailable = true;
    }

    const doctors = await Doctor.find(query);

    const responseData = doctors.map(doctor => ({
      id: doctor._id.toString(),
      name: doctor.name,
      firstName: doctor.name?.split(' ')[0] || doctor.firstName || '',
      lastName: doctor.name?.split(' ').slice(1).join(' ') || doctor.lastName || '',
      specialization: doctor.specialty || doctor.specialization || doctor.department || 'General',
      specialty: doctor.specialty || doctor.specialization || doctor.department || 'General',
      department: doctor.department || doctor.specialty || 'General',
      hospital: doctor.hospital || 'Not specified',
      city: doctor.city || '',
      state: doctor.state || '',
      consultationFee: (doctor.fees && doctor.fees['in-person']) ? doctor.fees['in-person'] : (doctor.consultationFee || doctor.fees || 500),
      fees: doctor.fees || { 'in-person': doctor.consultationFee || 500 },
      yearsOfExperience: doctor.experience || doctor.yearsOfExperience || '5',
      experience: doctor.experience || `${doctor.yearsOfExperience || 5} years`,
      rating: doctor.rating || 4.5,
      reviewCount: doctor.reviewCount || 0,
      qualifications: doctor.qualification ? [doctor.qualification] : (doctor.qualifications || []),
      qualification: doctor.qualification || '',
      image: doctor.image || '/placeholder-doctor.png',
      about: doctor.bio || doctor.about || '',
      bio: doctor.bio || '',
      languages: doctor.languages || ['English'],
      consultationTypes: doctor.consultationTypes || ['in-person'],
      availability: doctor.availability || 'Available Today',
      availabilityType: doctor.availabilityType || 'both',
      workingHours: doctor.workingHours || {},
      gender: doctor.gender || '',
      address: doctor.address || '',
      isAvailable: doctor.isAvailable !== false
    }));

    console.log(`✅ Found ${responseData.length} doctors for hospital: ${hospitalId}`);

    res.json({
      success: true,
      doctors: responseData,
      count: responseData.length
    });

  } catch (error) {
    console.error('❌ Get doctors by hospital ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching doctors for hospital',
      error: error.message
    });
  }
};

export const getAllHospitals = async (req, res) => {
  try {
    const hospitals = await Doctor.distinct('hospital');
    res.json({
      success: true,
      data: hospitals
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};