import { Router } from 'express';
import { addSchool, listSchools } from '../controllers/schoolController.js';
import { validateAddSchool, validateListSchools } from '../middleware/validationMiddleware.js';

const router = Router();

/**
 * @route POST /api/schools/addSchool
 * @desc Add a new school
 * @access Public
 */
router.post('/addSchool', validateAddSchool, addSchool);

/**
 * @route GET /api/schools/listSchools
 * @desc List all schools sorted by distance from user coordinates
 * @access Public
 */
router.get('/listSchools', validateListSchools, listSchools);

export default router;
