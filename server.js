const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve static files
app.use(express.static('public'));
app.use(express.static('pages'));
app.use(express.json());


// Additional static serving for CSS and JS - FIXED TYPO
app.use('/css', express.static(path.join(__dirname, 'public/css')));
app.use('/js', express.static(path.join(__dirname, 'public/js'))); // Fixed 'publsic' to 'public'

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/login.html'));
});

app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/login.html'));
});

app.get('/admin/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/register.html'));
});

app.get('/admin/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/dashboard.html'));
});

app.get('/admin/trainers', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/trainers.html'));
});

app.get('/admin/classes', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/classes.html'));
});

app.get('/admin/equipment', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/equipment.html'));
});

app.get('/admin/payments', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/payments.html'));
});

app.get('/admin/profile', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/profile.html'));
});

// API Routes

// Admin registration
app.post('/api/admin/register', (req, res) => {
  const { username, email, password } = req.body;
  
  console.log('Registration attempt:', { username, email });
  
  // Check if admin already exists
  const checkAdminQuery = 'SELECT * FROM admin LIMIT 1';
  db.query(checkAdminQuery, (err, results) => {
    if (err) {
      console.error('Database error (check admin):', err);
      return res.status(500).json({ success: false, message: 'Database connection error' });
    }
    
    if (results.length > 0) {
      return res.status(400).json({ success: false, message: 'Admin already registered' });
    }
    
    // Insert new admin
    const insertQuery = 'INSERT INTO admin (username, email, password) VALUES (?, ?, ?)';
    db.query(insertQuery, [username, email, password], (err, result) => {
      if (err) {
        console.error('Database error (insert admin):', err);
        return res.status(500).json({ success: false, message: 'Error registering admin: ' + err.message });
      }
      res.json({ success: true, message: 'Admin registered successfully' });
    });
  });
});

// Admin login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  const query = 'SELECT * FROM admin WHERE username = ? AND password = ?';
  db.query(query, [username, password], (err, results) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const admin = results[0];
    res.json({ 
      success: true, 
      message: 'Login successful',
      admin: { id: admin.id, username: admin.username, email: admin.email }
    });
  });
});

// Members CRUD operations
app.get('/api/members', (req, res) => {
  const query = 'SELECT * FROM members ORDER BY created_at DESC';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching members:', err);
      return res.status(500).json({ success: false, message: 'Error fetching members' });
    }
    res.json({ success: true, members: results });
  });
});

app.post('/api/members', (req, res) => {
  const { name, email, phone, membership_type, join_date, status } = req.body;
  
  const query = 'INSERT INTO members (name, email, phone, membership_type, join_date, status) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(query, [name, email, phone, membership_type, join_date, status], (err, result) => {
    if (err) {
      console.error('Error adding member:', err);
      return res.status(500).json({ success: false, message: 'Error adding member' });
    }
    res.json({ success: true, message: 'Member added successfully', id: result.insertId });
  });
});

app.put('/api/members/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, phone, membership_type, join_date, status } = req.body;
  
  const query = 'UPDATE members SET name = ?, email = ?, phone = ?, membership_type = ?, join_date = ?, status = ? WHERE id = ?';
  db.query(query, [name, email, phone, membership_type, join_date, status, id], (err, result) => {
    if (err) {
      console.error('Error updating member:', err);
      return res.status(500).json({ success: false, message: 'Error updating member' });
    }
    res.json({ success: true, message: 'Member updated successfully' });
  });
});

app.delete('/api/members/:id', (req, res) => {
  const { id } = req.params;
  
  const query = 'DELETE FROM members WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting member:', err);
      return res.status(500).json({ success: false, message: 'Error deleting member' });
    }
    res.json({ success: true, message: 'Member deleted successfully' });
  });
});

// Trainers CRUD operations
app.get('/api/trainers', (req, res) => {
  const query = 'SELECT * FROM trainers ORDER BY created_at DESC';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching trainers:', err);
      return res.status(500).json({ success: false, message: 'Error fetching trainers' });
    }
    res.json({ success: true, trainers: results });
  });
});

app.post('/api/trainers', (req, res) => {
  const { name, email, phone, specialization, experience, status } = req.body;
  
  const query = 'INSERT INTO trainers (name, email, phone, specialization, experience, status) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(query, [name, email, phone, specialization, experience, status], (err, result) => {
    if (err) {
      console.error('Error adding trainer:', err);
      return res.status(500).json({ success: false, message: 'Error adding trainer' });
    }
    res.json({ success: true, message: 'Trainer added successfully', id: result.insertId });
  });
});

app.put('/api/trainers/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, phone, specialization, experience, status } = req.body;
  
  const query = 'UPDATE trainers SET name = ?, email = ?, phone = ?, specialization = ?, experience = ?, status = ? WHERE id = ?';
  db.query(query, [name, email, phone, specialization, experience, status, id], (err, result) => {
    if (err) {
      console.error('Error updating trainer:', err);
      return res.status(500).json({ success: false, message: 'Error updating trainer' });
    }
    res.json({ success: true, message: 'Trainer updated successfully' });
  });
});

app.delete('/api/trainers/:id', (req, res) => {
  const { id } = req.params;
  
  const query = 'DELETE FROM trainers WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting trainer:', err);
      return res.status(500).json({ success: false, message: 'Error deleting trainer' });
    }
    res.json({ success: true, message: 'Trainer deleted successfully' });
  });
});

// Classes CRUD operations
app.get('/api/classes', (req, res) => {
  const query = `
    SELECT c.*, t.name as trainer_name 
    FROM classes c 
    LEFT JOIN trainers t ON c.trainer_id = t.id 
    ORDER BY c.schedule DESC
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching classes:', err);
      return res.status(500).json({ success: false, message: 'Error fetching classes' });
    }
    res.json({ success: true, classes: results });
  });
});

app.post('/api/classes', (req, res) => {
    const { name, trainer_id, schedule, duration, capacity, status } = req.body;
  
  const query = 'INSERT INTO classes (name, trainer_id, schedule, duration, capacity, status) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(query, [name, trainer_id, schedule, duration, capacity, status], (err, result) => {
    if (err) {
      console.error('Error adding class:', err);
      return res.status(500).json({ success: false, message: 'Error adding class' });
    }
    res.json({ success: true, message: 'Class added successfully', id: result.insertId });
  });
});

app.put('/api/classes/:id', (req, res) => {
  const { id } = req.params;
  const { name, trainer_id, schedule, duration, capacity, status } = req.body;
  
  const query = 'UPDATE classes SET name = ?, trainer_id = ?, schedule = ?, duration = ?, capacity = ?, status = ? WHERE id = ?';
  db.query(query, [name, trainer_id, schedule, duration, capacity, status, id], (err, result) => {
    if (err) {
      console.error('Error updating class:', err);
      return res.status(500).json({ success: false, message: 'Error updating class' });
    }
    res.json({ success: true, message: 'Class updated successfully' });
  });
});

app.delete('/api/classes/:id', (req, res) => {
  const { id } = req.params;
  
  const query = 'DELETE FROM classes WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting class:', err);
      return res.status(500).json({ success: false, message: 'Error deleting class' });
    }
    res.json({ success: true, message: 'Class deleted successfully' });
  });
});

// Equipment CRUD operations
app.get('/api/equipment', (req, res) => {
  const query = 'SELECT * FROM equipment ORDER BY created_at DESC';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching equipment:', err);
      return res.status(500).json({ success: false, message: 'Error fetching equipment' });
    }
    res.json({ success: true, equipment: results });
  });
});
// Add new equipment
// Add new equipment
app.post('/api/equipment', (req, res) => {
  const { name, category, purchase_date, last_maintenance, status } = req.body;

  if (!name || !category) {
    return res.status(400).json({ success: false, message: 'Name and category are required' });
  }

  const query = `
    INSERT INTO equipment (name, category, purchase_date, last_maintenance, status, created_at)
    VALUES (?, ?, ?, ?, ?, NOW())
  `;

  db.query(query, [name, category, purchase_date, last_maintenance, status], (err, result) => {
    if (err) {
      console.error('Error adding equipment:', err);
      return res.status(500).json({ success: false, message: 'Error adding equipment' });
    }
    res.json({ success: true, message: 'Equipment added successfully', id: result.insertId });
  });
});

// Fix this in server.js - equipment POST route


app.put('/api/equipment/:id', (req, res) => {
  const { id } = req.params;
  const { name, category, purchase_date, last_maintenance, status } = req.body;
  
  const query = 'UPDATE equipment SET name = ?, category = ?, purchase_date = ?, last_maintenance = ?, status = ? WHERE id = ?';
  db.query(query, [name, category, purchase_date, last_maintenance, status, id], (err, result) => {
    if (err) {
      console.error('Error updating equipment:', err);
      return res.status(500).json({ success: false, message: 'Error updating equipment' });
    }
res.json({ success: true, message: 'Equipment updated successfully' });
  });
});

app.delete('/api/equipment/:id', (req, res) => {
  const { id } = req.params;
  
  const query = 'DELETE FROM equipment WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting equipment:', err);
      return res.status(500).json({ success: false, message: 'Error deleting equipment' });
    }
    res.json({ success: true, message: 'Equipment deleted successfully' });
  });
});

// Payments CRUD operations
app.get('/api/payments', (req, res) => {
  const query = `
    SELECT p.*, m.name as member_name 
    FROM payments p 
    LEFT JOIN members m ON p.member_id = m.id 
    ORDER BY p.created_at DESC
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching payments:', err);
      return res.status(500).json({ success: false, message: 'Error fetching payments' });
    }
    res.json({ success: true, payments: results });
  });
});

app.post('/api/payments', (req, res) => {
  const { member_id, amount, payment_date, due_date, status } = req.body;
  
  const query = 'INSERT INTO payments (member_id, amount, payment_date, due_date, status) VALUES (?, ?, ?, ?, ?)';
  db.query(query, [member_id, amount, payment_date, due_date, status], (err, result) => {
    if (err) {
      console.error('Error adding payment:', err);
      return res.status(500).json({ success: false, message: 'Error adding payment' });
    }
    res.json({ success: true, message: 'Payment added successfully', id: result.insertId });
  });
});

app.put('/api/payments/:id', (req, res) => {
  const { id } = req.params;
  const { member_id, amount, payment_date, due_date, status } = req.body;
  
  const query = 'UPDATE payments SET member_id = ?, amount = ?, payment_date = ?, due_date = ?, status = ? WHERE id = ?';
  db.query(query, [member_id, amount, payment_date, due_date, status, id], (err, result) => {
    if (err) {
      console.error('Error updating payment:', err);
      return res.status(500).json({ success: false, message: 'Error updating payment' });
    }
    res.json({ success: true, message: 'Payment updated successfully' });
  });
});

app.delete('/api/payments/:id', (req, res) => {
  const { id } = req.params;
  
  const query = 'DELETE FROM payments WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting payment:', err);
      return res.status(500).json({ success: false, message: 'Error deleting payment' });
    }
    res.json({ success: true, message: 'Payment deleted successfully' });
  });
});

// Send payment reminders (DISABLED / NO-OP)
app.post('/api/payments/send-reminders', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Payment reminders are currently disabled.'
  });
});

// Database test endpoint
app.get('/api/test-db', (req, res) => {
  db.query('SELECT 1 as test', (err, results) => {
    if (err) {
      console.error('Database test failed:', err);
      return res.status(500).json({ success: false, message: 'Database connection failed: ' + err.message });
    }
    res.json({ success: true, message: 'Database connected successfully', data: results });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});