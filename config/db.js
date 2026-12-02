
const mysql = require('mysql2');

// Create connection to MySQL database
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'campus_notes'
});

// Test the database connection
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.message);
        return;
    }

    console.log('Connected to Campus Notes database successfully!');
});

// Make the connection available to other files
module.exports = db;
