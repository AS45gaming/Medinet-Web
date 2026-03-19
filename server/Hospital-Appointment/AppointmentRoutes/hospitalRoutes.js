import express from 'express';
import {
  getHospitals,
  getHospitalBySlug
} from '../AppointmentControllers/hospitalController.js';

const router = express.Router();

router.get('/', getHospitals);
router.get('/:slug', getHospitalBySlug);

export default router;