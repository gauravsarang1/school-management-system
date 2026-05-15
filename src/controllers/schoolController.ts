import { Request, Response } from 'express';
import pool from '../config/db.js';
import { calculateDistance } from '../utils/distanceCalculator.js';

/**
 * Controller for School-related operations
 */
export const addSchool = async (req: Request, res: Response) => {
  const { name, address, latitude, longitude } = req.body;

  try {
    const [result]: any = await pool.execute(
      'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
      [name, address, latitude, longitude]
    );

    return res.status(201).json({
      success: true,
      message: 'School added successfully',
      data: {
        id: result.insertId,
        name,
        address,
        latitude,
        longitude
      }
    });
  } catch (error) {
    console.error('Error adding school:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while adding school'
    });
  }
};

export const listSchools = async (req: Request, res: Response) => {
  const userLat = parseFloat(req.query.latitude as string);
  const userLon = parseFloat(req.query.longitude as string);

  try {
    const [rows]: any = await pool.execute('SELECT * FROM schools');
    
    // Type casting schools
    const schools = rows.map((school: any) => ({
      ...school,
      distance: calculateDistance(userLat, userLon, school.latitude, school.longitude)
    }));

    // Sort by distance (nearest first)
    schools.sort((a: any, b: any) => a.distance - b.distance);

    return res.status(200).json({
      success: true,
      data: schools
    });
  } catch (error) {
    console.error('Error fetching schools:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while fetching schools'
    });
  }
};
