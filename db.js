const mysql = require('mysql2');

// Database connection configuration
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'YOUR PASSWORD',
  database: 'YOUR DB'
});

// Connect to database
db.connect((err) => {
  if (err) {
    console.error('Database connection failed: ', err);
    return;
  }
  console.log('Connected to MySQL database');
});

module.exports = db;
