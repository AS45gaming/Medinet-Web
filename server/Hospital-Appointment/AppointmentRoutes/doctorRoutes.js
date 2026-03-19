import express from 'express';
import {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  getDoctorsByHospitalName,
  getDoctorsByHospitalAndDepartment,
  getAllSpecializations,
  getAllHospitals,
  getDoctorsByHospitalId
} from '../AppointmentControllers/doctorController.js';
import HospitalDoctor from '../AppointmentModels/Doctor.js';

const router = express.Router();


// GET all doctors with filtering
router.get('/', getAllDoctors);

// GET all specializations from database
router.get('/specializations/all', getAllSpecializations);

// GET all hospitals from database
router.get('/hospitals/all', getAllHospitals);

// GET doctors by hospital name
router.get('/by-hospital', getDoctorsByHospitalName);

// GET doctors by hospital ID - NEW ENDPOINT
router.get('/hospital/:hospitalId', getDoctorsByHospitalId);

// GET single doctor by ID
router.get('/:id', getDoctorById);

// POST create new doctor
router.post('/', createDoctor);

export default router;