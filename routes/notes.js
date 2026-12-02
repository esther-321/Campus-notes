
// Import Express and the database connection
const express = require('express');
const db = require('../config/db');

// Create the router
const router = express.Router();

// Check whether a student is logged in
function requireLogin(req, res, next) {
    if (!req.session.student) {
        return res.status(401).json({
            message: 'Please log in first.'
        });
    }

    next();
}

// Protect all notes routes
router.use(requireLogin);


// ======================================
// 1. GET ALL NOTES FOR LOGGED-IN STUDENT
// ======================================

router.get('/', async (req, res) => {
    try {
        const studentId = req.session.student.id;

        const [notes] = await db.promise().execute(
            `SELECT note_id, course, topic, content,
                    created_at, updated_at
             FROM notes
             WHERE student_id = ?
             ORDER BY updated_at DESC`,
            [studentId]
        );

        res.json(notes);

    } catch (error) {
        console.error('Get notes error:', error.message);

        res.status(500).json({
            message: 'Could not retrieve notes.'
        });
    }
});


// ======================================
// 2. CREATE A NEW NOTE
// ======================================

router.post('/', async (req, res) => {
    try {
        const studentId = req.session.student.id;

        const { course, topic, content } = req.body;

        if (!course || !topic || !content) {
            return res.status(400).json({
                message: 'Please complete all note fields.'
            });
        }

        const [result] = await db.promise().execute(
            `INSERT INTO notes
             (student_id, course, topic, content)
             VALUES (?, ?, ?, ?)`,
            [
                studentId,
                course.trim(),
                topic.trim(),
                content.trim()
            ]
        );

        res.status(201).json({
            message: 'Note saved successfully!',
            noteId: result.insertId
        });

    } catch (error) {
        console.error('Create note error:', error.message);

        res.status(500).json({
            message: 'Could not save note.'
        });
    }
});


// ======================================
// 3. UPDATE AN EXISTING NOTE
// ======================================

router.put('/:id', async (req, res) => {
    try {
        const studentId = req.session.student.id;
        const noteId = req.params.id;

        const { course, topic, content } = req.body;

        if (!course || !topic || !content) {
            return res.status(400).json({
                message: 'Please complete all note fields.'
            });
        }

        const [result] = await db.promise().execute(
            `UPDATE notes
             SET course = ?, topic = ?, content = ?
             WHERE note_id = ? AND student_id = ?`,
            [
                course.trim(),
                topic.trim(),
                content.trim(),
                noteId,
                studentId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Note not found.'
            });
        }

        res.json({
            message: 'Note updated successfully!'
        });

    } catch (error) {
        console.error('Update note error:', error.message);

        res.status(500).json({
            message: 'Could not update note.'
        });
    }
});


// ======================================
// 4. DELETE AN EXISTING NOTE
// ======================================

router.delete('/:id', async (req, res) => {
    try {
        const studentId = req.session.student.id;
        const noteId = req.params.id;

        const [result] = await db.promise().execute(
            `DELETE FROM notes
             WHERE note_id = ? AND student_id = ?`,
            [noteId, studentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Note not found.'
            });
        }

        res.json({
            message: 'Note deleted successfully!'
        });

    } catch (error) {
        console.error('Delete note error:', error.message);

        res.status(500).json({
            message: 'Could not delete note.'
        });
    }
});


// Make the routes available to server.js
module.exports = router;
