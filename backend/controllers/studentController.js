const { pool } = require('../config/db');

function parseStudentId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function validateStudentFields(body) {
  const { name, email, age, course } = body || {};

  if (
    typeof name !== 'string' || !name.trim() ||
    typeof email !== 'string' || !email.trim() ||
    age === undefined || age === null || age === '' ||
    typeof course !== 'string' || !course.trim()
  ) {
    return { error: 'All fields (name, email, age, course) are required.' };
  }

  const trimmedEmail = email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    return { error: 'Please provide a valid email address.' };
  }

  const parsedAge = Number(age);
  if (!Number.isInteger(parsedAge) || parsedAge <= 0) {
    return { error: 'Age must be a positive integer.' };
  }

  return {
    data: {
      name: name.trim(),
      email: trimmedEmail,
      age: parsedAge,
      course: course.trim(),
    },
  };
}

// POST - Create a new student
async function createStudent(req, res) {
  const { error, data } = validateStudentFields(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const { name, email, age, course } = data;

  try {
    const [result] = await pool.query(
      'INSERT INTO students (name, email, age, course) VALUES (?, ?, ?, ?)',
      [name, email, age, course]
    );

    return res.status(201).json({
      message: 'Student created successfully.',
      data: {
        id: result.insertId,
        name,
        email,
        age,
        course,
      },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'A student with this email already exists.',
      });
    }

    console.error('Error creating student:', err.message || err.code || err);
    return res.status(500).json({ message: 'Failed to create student.' });
  }
}

// GET - Retrieve all students
async function getAllStudents(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM students ORDER BY id ASC');

    return res.status(200).json({
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    console.error('Error retrieving students:', err.message || err.code || err);
    return res.status(500).json({ message: 'Failed to retrieve students.' });
  }
}

// PUT - Update a student by ID
async function updateStudent(req, res) {
  const id = parseStudentId(req.params.id);
  if (!id) {
    return res.status(400).json({
      message: 'Invalid student ID. ID must be a positive integer.',
    });
  }

  const { error, data } = validateStudentFields(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const { name, email, age, course } = data;

  try {
    const [existing] = await pool.query(
      'SELECT id FROM students WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    await pool.query(
      'UPDATE students SET name = ?, email = ?, age = ?, course = ? WHERE id = ?',
      [name, email, age, course, id]
    );

    return res.status(200).json({
      message: 'Student updated successfully.',
      data: {
        id,
        name,
        email,
        age,
        course,
      },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'A student with this email already exists.',
      });
    }

    console.error('Error updating student:', err.message || err.code || err);
    return res.status(500).json({ message: 'Failed to update student.' });
  }
}

// DELETE - Delete a student by ID
async function deleteStudent(req, res) {
  const id = parseStudentId(req.params.id);
  if (!id) {
    return res.status(400).json({
      message: 'Invalid student ID. ID must be a positive integer.',
    });
  }

  try {
    const [existing] = await pool.query(
      'SELECT id FROM students WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    await pool.query('DELETE FROM students WHERE id = ?', [id]);

    return res.status(200).json({
      message: 'Student deleted successfully.',
      deletedId: id,
    });
  } catch (err) {
    console.error('Error deleting student:', err.message || err.code || err);
    return res.status(500).json({ message: 'Failed to delete student.' });
  }
}

module.exports = {
  createStudent,
  getAllStudents,
  updateStudent,
  deleteStudent,
};
