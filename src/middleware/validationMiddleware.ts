import { body, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

/**
 * Validation rules for adding a school
 */
export const validateAddSchool = [
  body('name').notEmpty().withMessage('School name is required').trim(),
  body('address').notEmpty().withMessage('Address is required').trim(),
  body('latitude').isFloat().withMessage('Latitude must be a valid number'),
  body('longitude').isFloat().withMessage('Longitude must be a valid number'),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

/**
 * Validation rules for listing schools
 */
export const validateListSchools = [
  query('latitude').isFloat().withMessage('User latitude is required and must be a number'),
  query('longitude').isFloat().withMessage('User longitude is required and must be a number'),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];
