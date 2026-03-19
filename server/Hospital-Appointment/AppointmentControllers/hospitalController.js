import  Hospital  from '../AppointmentModels/Hospital.js';

export const getHospitals = async (req, res) => {
  try {
    const { 
      search, 
      state, 
      department, 
      type, 
      emergency,
      page = 1, 
      limit = 10 
    } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialty: { $regex: search, $options: 'i' } },
        { 'departments': { $regex: search, $options: 'i' } }
      ];
    }

    if (state && state !== 'All States') query.state = state;
    if (type && type !== 'All Types') query.type = type;
    if (emergency) query.emergency = emergency === 'true';
    if (department && department !== 'All Departments') {
      query.departments = department;
    }

    const skip = (page - 1) * limit;

    const hospitals = await Hospital.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ rating: -1, name: 1 });

    const total = await Hospital.countDocuments(query);

    res.json({
      success: true,
      data: hospitals,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get hospitals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching hospitals'
    });
  }
};

export const getHospitalBySlug = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({ slug: req.params.slug });

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: 'Hospital not found'
      });
    }

    res.json({
      success: true,
      data: hospital
    });

  } catch (error) {
    console.error('Get hospital error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching hospital'
    });
  }
};