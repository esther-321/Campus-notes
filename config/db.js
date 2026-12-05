
// Import MySQL
const mysql = require('mysql2');

// During automated tests, do not create a real database connection
if (process.env.NODE_ENV === 'test') {
    const db = {
        promise() {
            return {
                async execute() {
                    throw new Error('Database access is disabled during automated tests.');
                }
            };
        }
    };

    module.exports = db;

} else {
    // Create the real database connection
    const db = mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: 'root',
        password: process.env.DB_PASSWORD,
        database: 'campus_notes',
        allowPublicKeyRetrieval: true
    });

    // Connect to MySQL
    db.connect((err) => {
        if (err) {
            console.error('Database connection failed:', err.message);
            return;
        }

        console.log('Connected to Campus Notes database successfully!');
    });

    // Export the real database connection
    module.exports = db;
}
