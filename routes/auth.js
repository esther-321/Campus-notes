
// Import required modules
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../config/db');

// Import validation functions
const {
    hasRegistrationFields,
    isPasswordLongEnough,
    normalizeEmail
} = require('../utils/validation');

const router = express.Router();

// STUDENT REGISTRATION
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        // Check that all required fields are provided
        if (!hasRegistrationFields({ fullName, email, password })) {
            return res.status(400).json({
                message: 'Please fill in all fields.'
            });
        }

        // Check password length
        if (!isPasswordLongEnough(password)) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters.'
            });
        }

        // Normalize email address
        const cleanEmail = normalizeEmail(email);

        const [existingStudents] = await db.promise().execute(
            'SELECT student_id FROM students WHERE email = ?',
            [cleanEmail]
        );

        if (existingStudents.length > 0) {
            return res.status(409).json({
                message: 'This email is already registered.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.promise().execute(
            'INSERT INTO students (full_name, email, password) VALUES (?, ?, ?)',
            [fullName.trim(), cleanEmail, hashedPassword]
        );

        req.session.student = {
            id: result.insertId,
            fullName: fullName.trim(),
            email: cleanEmail
        };

        res.status(201).json({
            message: 'Registration successful!',
            student: req.session.student
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            message: 'Registration failed.'
        });
    }
});

// STUDENT LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check that email and password are provided
        if (!email || !password) {
            return res.status(400).json({
                message: 'Please enter email and password.'
            });
        }

        // Normalize email address
        const cleanEmail = normalizeEmail(email);

        const [students] = await db.promise().execute(
            'SELECT student_id, full_name, email, password FROM students WHERE email = ?',
            [cleanEmail]
        );

        if (students.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const student = students[0];

        const passwordMatches = await bcrypt.compare(
            password,
            student.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        req.session.student = {
            id: student.student_id,
            fullName: student.full_name,
            email: student.email
        };

        res.json({
            message: 'Login successful!',
            student: req.session.student
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            message: 'Login failed.'
        });
    }
});

// CHECK LOGIN SESSION
router.get('/me', (req, res) => {
    if (!req.session.student) {
        return res.status(401).json({
            message: 'You are not logged in.'
        });
    }

    res.json({
        student: req.session.student
    });
});

// STUDENT LOGOUT
router.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: 'Logout failed.'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            message: 'Logout successful!'
        });
    });
});

module.exports = router;
