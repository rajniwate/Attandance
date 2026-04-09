const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const User = require('./models/User');
const Attendance = require('./models/Attendance');
const { auth, isAdmin } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

app.use(cors());
app.use(express.json());

// Replace with your actual connected string or local URI
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/attendx', {
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// =======================
// AUTH ROUTES
// =======================

// Register (Admin only)
app.post('/api/auth/register', auth, isAdmin, async (req, res) => {
  try {
    const { employeeId, name, email, password, role } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ error: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ employeeId, name, email, password: hashedPassword, role });
    await user.save();
    res.status(201).json({ message: 'User created successfully', user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    // can also login by employeeId, checking if string includes @
    const query = email.includes('@') ? { email } : { employeeId: email };

    const user = await User.findOne(query);
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const payload = { userId: user._id, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

    res.json({ token, user: { id: user._id, name: user.name, role: user.role, email: user.email, employeeId: user.employeeId, isFirstLogin: user.isFirstLogin } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user profile
app.get('/api/auth/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Change password (First Login)
app.post('/api/auth/change-password', auth, async (req, res) => {
  try {
    const { newPassword } = req.body;
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.isFirstLogin = false;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// ATTENDANCE ROUTES
// =======================

app.post('/api/attendance/check-in', auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    let att = await Attendance.findOne({ employee_id: req.user.userId, date: today });

    if (att) {
      if (att.check_in) return res.status(400).json({ error: 'Already checked in today' });
    }

    // Logic for Late: After 10 AM
    const now = new Date();
    const hours = now.getHours();
    const status = hours >= 10 ? 'Late' : 'Present';

    att = new Attendance({
      employee_id: req.user.userId,
      date: today,
      check_in: now,
      status
    });

    await att.save();
    res.json({ message: 'Checked in successfully', attendance: att });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/attendance/check-out', auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    let att = await Attendance.findOne({ employee_id: req.user.userId, date: today });

    if (!att || !att.check_in) return res.status(400).json({ error: 'Have not checked in today' });
    if (att.check_out) return res.status(400).json({ error: 'Already checked out today' });

    const now = new Date();
    att.check_out = now;

    // Calculate working hours
    const diffMs = now - new Date(att.check_in);
    att.working_hours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));

    await att.save();
    res.json({ message: 'Checked out successfully', attendance: att });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/attendance/today', auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const att = await Attendance.findOne({ employee_id: req.user.userId, date: today });
    res.json(att || { status: 'Absent' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin endpoint: overall reports
app.get('/api/attendance/report', auth, isAdmin, async (req, res) => {
  try {
    const { date } = req.query; // YYYY-MM-DD
    const queryDate = date || new Date().toISOString().split('T')[0];
    const reports = await Attendance.find({ date: queryDate }).populate('employee_id', 'name email employeeId');
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// SYSTEM INIT
// =======================

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  // Create default admin if not exists
  const adminExists = await User.findOne({ role: 'Admin' });
  if (!adminExists) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);
    await User.create({
      employeeId: 'ADM001',
      name: 'System Admin',
      email: 'admin@attendx.com',
      password: hash,
      role: 'Admin'
    });
    console.log('Default Admin Created (admin@attendx.com / admin123)');
  }
});
