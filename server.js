
// Load environment variables
require('dotenv').config();

// Import required modules
const express = require('express');
const session = require('express-session');

// Create the application
const app = express();

// Connect to MySQL database
require('./config/db');

// Allow the application to receive JSON data
app.use(express.json());

// Configure student login sessions
app.use(session({
    secret: process.env.NODE_ENV === 'test'
    ? 'campus-notes-test-only-secret'
    : process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 2
    }
}));

// Serve frontend files
app.use(express.static('public'));

// Connect student authentication routes
app.use('/api/auth', require('./routes/auth'));
// Connect student notes routes
app.use('/api/notes', require('./routes/notes'));
// Start the server only when this file is run directly
if (require.main === module) {
    const PORT = 3000;

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Campus Notes server running at http://localhost:${PORT}`);
    });
}

// Export the application for automated testing
module.exports = app;
