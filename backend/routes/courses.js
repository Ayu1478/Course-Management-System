const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const [courses] = await db.query(
      'SELECT * FROM courses ORDER BY created_at DESC'
    );

    res.json({ 
      success: true, 
      courses 
    });
  } catch (error) {
    console.error('Fetch courses error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching courses' 
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [courses] = await db.query(
      'SELECT * FROM courses WHERE id = ?',
      [id]
    );

    if (courses.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
    }

    res.json({ 
      success: true, 
      course: courses[0] 
    });
  } catch (error) {
    console.error('Fetch course error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});


router.post('/', async (req, res) => {
  try {
    const { name, description, duration, fees, userId } = req.body;

    // Validation
    if (!name || !description || !duration || !fees) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    // Insert course
    const [result] = await db.query(
      'INSERT INTO courses (name, description, duration, fees, created_by) VALUES (?, ?, ?, ?, ?)',
      [name, description, duration, fees, userId || 1]
    );

    // Get the newly created course
    const [newCourse] = await db.query(
      'SELECT * FROM courses WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({ 
      success: true, 
      message: 'Course added successfully',
      course: newCourse[0]
    });
  } catch (error) {
    console.error('Add course error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while adding course' 
    });
  }
});


router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, duration, fees } = req.body;

    // Validation
    if (!name || !description || !duration || !fees) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    // Check if course exists
    const [existingCourse] = await db.query(
      'SELECT * FROM courses WHERE id = ?',
      [id]
    );

    if (existingCourse.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
    }

    // Update course
    await db.query(
      'UPDATE courses SET name = ?, description = ?, duration = ?, fees = ? WHERE id = ?',
      [name, description, duration, fees, id]
    );

    // Get updated course
    const [updatedCourse] = await db.query(
      'SELECT * FROM courses WHERE id = ?',
      [id]
    );

    res.json({ 
      success: true, 
      message: 'Course updated successfully',
      course: updatedCourse[0]
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while updating course' 
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if course exists
    const [existingCourse] = await db.query(
      'SELECT * FROM courses WHERE id = ?',
      [id]
    );

    if (existingCourse.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
    }

    // Delete course
    await db.query('DELETE FROM courses WHERE id = ?', [id]);

    res.json({ 
      success: true, 
      message: 'Course deleted successfully' 
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while deleting course' 
    });
  }
});

module.exports = router;